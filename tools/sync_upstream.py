#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""长期跟进上游 MaaPetit 的同步工具。

用法（在仓库根目录执行）：

    python tools/sync_upstream.py sync          # 拉上游 → 预改名 → 合并 → 重新套用我方改动
    python tools/sync_upstream.py delta         # 重新生成 tools/fork-delta/（我方相对上游的增量）
    python tools/sync_upstream.py bump --version 0.3.0-beta.8 --client 2.7.1-nekomaapetit.39
    python tools/sync_upstream.py check         # tsc + cargo check
    python tools/sync_upstream.py release --version 0.3.0-beta.8   # 打 tag 并推送（触发 Release 工作流）

同步原理（保留我方全部改动的关键）：
  1. `upstream-renamed` 分支 = 上游 main 的整棵树改名成我方命名（NekoMaaPetit / neko）；
  2. `git merge -X theirs upstream-renamed`，再自动清理加/删类冲突；
  3. 重新套用 `tools/fork-delta/`：`deleted.txt` 里是我方删掉的文件，`fork.patch` 是我方相对上游
     的全部修改与新增（不含删除）。补丁用 `git apply --3way` 应用，与上游冲突时会停下来列出文件。
  4. 冲突解决完、提交之后执行 `delta` 刷新基线，下一次同步重复即可。

注意：`fork.patch` 的基线是 `upstream-renamed` 分支。若上游改了同一个文件的同一段，
`git apply --3way` 会留下冲突标记，需要人工合并后 `git add` + `git commit`。
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from rebrand_upstream import rebrand_tree  # noqa: E402

DELTA_DIR = ROOT / "tools" / "fork-delta"
BRANCH = "neko"
UPSTREAM_BRANCH = "upstream-renamed"
WORKTREE = ROOT.parent / "_sync_upstream"


def run(cmd, cwd=None, check=True, env=None, shell=False):
    r = subprocess.run(cmd, cwd=str(cwd or ROOT), capture_output=True, text=True,
                       encoding="utf-8", errors="replace", env=env, shell=shell)
    if check and r.returncode != 0:
        sys.stderr.write("命令失败: %s\n%s\n%s\n" % (cmd if isinstance(cmd, str) else " ".join(cmd), r.stdout, r.stderr))
        raise SystemExit(1)
    return r


def git(*args, check=True):
    return run(["git", "-c", "core.quotepath=false", *args], check=check)


def ensure_clean():
    out = git("status", "--porcelain").stdout.strip()
    if out:
        sys.stderr.write("工作树不干净，先提交或暂存：\n" + out + "\n")
        raise SystemExit(1)


def cmd_delta(args):
    base = args.base
    deleted = git("diff", "--name-only", "--diff-filter=D", base, "HEAD").stdout.splitlines()
    deleted = sorted(p for p in deleted if p.strip() and not p.startswith("tools/"))
    patch = git("diff", "--binary", "--no-renames", "--diff-filter=AMTCR", base, "HEAD", "--",
                ".", ":!tools").stdout
    DELTA_DIR.mkdir(parents=True, exist_ok=True)
    (DELTA_DIR / "deleted.txt").write_text("\n".join(deleted) + "\n", encoding="utf-8", newline="")
    (DELTA_DIR / "fork.patch").write_text(patch, encoding="utf-8", newline="")
    print("delta: deleted=%d patch_bytes=%d (base=%s)" % (len(deleted), len(patch.encode("utf-8")), base))


def resolve_merge_conflicts():
    """按我方规则清理 merge 冲突：加/删类删除，改/改类取 theirs。"""
    out = git("status", "--porcelain").stdout
    unmerged = []
    for line in out.splitlines():
        if len(line) < 4:
            continue
        code, path = line[:2], line[3:]
        if "U" in code or code in ("DD", "DU", "UD", "AA"):
            unmerged.append((code, path))
    handled = 0
    for code, path in unmerged:
        if code in ("DD", "DU", "UD", "AU"):
            git("rm", "-f", "--ignore-unmatch", "--", path, check=False)
        else:  # UA / AA / UU：取上游（改名后）的版本
            git("checkout", "--theirs", "--", path, check=False)
            git("add", "--", path, check=False)
        handled += 1
    left = git("diff", "--name-only", "--diff-filter=U").stdout.strip()
    if left:
        sys.stderr.write("仍有未解决冲突：\n" + left + "\n")
        raise SystemExit(1)
    return handled


def apply_fork_delta():
    deleted_file = DELTA_DIR / "deleted.txt"
    patch_file = DELTA_DIR / "fork.patch"
    removed = 0
    if deleted_file.exists():
        for line in deleted_file.read_text(encoding="utf-8").splitlines():
            path = line.strip()
            if not path:
                continue
            if (ROOT / path).exists():
                git("rm", "-f", "--ignore-unmatch", "--", path, check=False)
                removed += 1
    applied = False
    if patch_file.exists() and patch_file.stat().st_size > 0:
        # core.autocrlf=true 时 git apply 会把 LF 写成 CRLF，工作区行尾就和 .gitattributes 不一致，
        # 依赖 LF 解析 Rust 源码的前端测试会失败，所以这里关掉自动转换
        r = git("-c", "core.autocrlf=false", "apply", "--3way", "--whitespace=nowarn", str(patch_file), check=False)
        if r.returncode != 0:
            unmerged = git("diff", "--name-only", "--diff-filter=U").stdout.strip()
            sys.stderr.write("fork delta 应用失败，冲突文件：\n" + (unmerged or r.stderr) + "\n")
            return False, removed
        applied = True
    return applied, removed


def normalize_lf():
    """把 .gitattributes 要求 eol=lf、但工作区仍是 CRLF 的文件改回 LF。"""
    fixed = 0
    for line in git("ls-files", "--eol").stdout.splitlines():
        if "w/crlf" not in line or "eol=lf" not in line or "\t" not in line:
            continue
        path = line.split("\t", 1)[1]
        p = ROOT / path
        if not p.is_file():
            continue
        data = p.read_bytes()
        if b"\r\n" in data:
            p.write_bytes(data.replace(b"\r\n", b"\n"))
            fixed += 1
    return fixed


def build_renamed_branch(upstream_sha):
    """在独立 worktree 里给上游树改名，避免工作区里残留的同名目录把改名套娃。"""
    if WORKTREE.exists():
        git("worktree", "remove", "--force", str(WORKTREE), check=False)
        shutil.rmtree(WORKTREE, ignore_errors=True)
    git("worktree", "prune", check=False)
    git("worktree", "add", "--force", "-B", UPSTREAM_BRANCH, str(WORKTREE), "upstream/main")
    files, occ, renamed = rebrand_tree(str(WORKTREE))
    run(["git", "-C", str(WORKTREE), "add", "-A"])
    if run(["git", "-C", str(WORKTREE), "status", "--porcelain"]).stdout.strip():
        run(["git", "-C", str(WORKTREE), "commit", "-q", "-m",
             "pre-merge: rename upstream tree to our naming (NekoMaaPetit / neko) [%s]" % upstream_sha[:8]])
        print("renamed: files=%d occ=%d paths=%d" % (files, occ, renamed))
    else:
        print("上游树已经是改名状态，跳过改名提交")


def drop_worktree():
    if WORKTREE.exists():
        git("worktree", "remove", "--force", str(WORKTREE), check=False)
        shutil.rmtree(WORKTREE, ignore_errors=True)


def cmd_sync(args):
    ensure_clean()
    if not args.no_fetch:
        # 不用 --tags：本分支与上游共用 vX.Y.Z 版本号，标签名会撞（v0.3.0-beta.6 等）
        git("fetch", "upstream", "--no-tags")
    upstream_sha = git("rev-parse", "upstream/main").stdout.strip()

    # 1. 预改名分支（独立 worktree）
    build_renamed_branch(upstream_sha)

    # 2. 合并进我们的分支
    git("checkout", BRANCH)
    r = git("merge", "--no-ff", "--no-commit", "-X", "theirs", UPSTREAM_BRANCH, check=False)
    handled = resolve_merge_conflicts()
    print("merge conflicts auto-resolved: %d" % handled)
    git("commit", "-q", "-m", "merge upstream MaaPetit main (%s) with pre-renamed tree; keep our removals" % upstream_sha[:8])
    drop_worktree()

    # 3. 重新套用我方改动
    applied, removed = apply_fork_delta()
    if not applied:
        sys.stderr.write("请手工解决冲突后： git add -A && git commit，然后运行 python tools/sync_upstream.py delta\n")
        raise SystemExit(1)
    print("line endings normalised: %d" % normalize_lf())
    git("add", "-A")
    if git("status", "--porcelain").stdout.strip():
        git("commit", "-q", "-m", "re-apply fork delta (single update channel, no integrity/telemetry, legacy import, MXU attribution)")
    print("fork delta re-applied: removed=%d" % removed)
    print("下一步：解决可能的类型/编译问题 → bump 版本 → check → release")


def bump_text(path, pattern, replacement, count=1):
    p = ROOT / path
    t = p.read_text(encoding="utf-8")
    new, n = re.subn(pattern, replacement, t, count=count)
    if n == 0:
        sys.stderr.write("未找到替换目标: %s %s\n" % (path, pattern))
        raise SystemExit(1)
    p.write_text(new, encoding="utf-8", newline="")
    return n


def cmd_bump(args):
    version = args.version
    client = args.client
    iface = json.loads((ROOT / "interface.json").read_text(encoding="utf-8"))
    old = iface.get("version", "")
    bump_text("interface.json", r'("version"\s*:\s*)"[^"]*"', r'\1"%s"' % version)
    if client:
        pkg = json.loads((ROOT / "client/package.json").read_text(encoding="utf-8"))
        old_client = pkg.get("version", "")
        bump_text("client/package.json", r'("version"\s*:\s*)"[^"]*"', r'\1"%s"' % client)
        cargo = (ROOT / "client/src-tauri/Cargo.toml").read_text(encoding="utf-8")
        m = re.search(r'^version\s*=\s*"([^"]+)"', cargo, re.M)
        if not m:
            sys.stderr.write("Cargo.toml 里找不到 workspace version\n")
            raise SystemExit(1)
        old_ws = m.group(1)
        bump_text("client/src-tauri/Cargo.toml", r'(?m)^version\s*=\s*"[^"]+"', 'version = "%s"' % client)
        lock = ROOT / "client/src-tauri/Cargo.lock"
        lt = lock.read_text(encoding="utf-8")
        n = lt.count(old_ws)
        lock.write_text(lt.replace(old_ws, client), encoding="utf-8", newline="")
        print("Cargo.lock replaced %d occurrences of %s" % (n, old_ws))
    print("interface %s -> %s; client %s" % (old, version, client or "(未改)"))
    print("记得补 CHANGELOG.md 与 README.md 的「本分支更新日志」段落")


def cargo_env():
    env = os.environ.copy()
    env.setdefault("RUSTUP_HOME", r"C:\Users\Neko\.rustup")
    env.setdefault("CARGO_HOME", r"C:\Users\Neko\.cargo")
    env["PATH"] = r"C:\Users\Neko\.cargo\bin;" + env.get("PATH", "")
    proxy = env.get("HTTPS_PROXY") or "http://127.0.0.1:7890"
    env["HTTPS_PROXY"] = proxy
    env["HTTP_PROXY"] = env.get("HTTP_PROXY") or proxy
    env["CARGO_HTTP_PROXY"] = proxy
    return env


def cmd_check(args):
    ok = True
    r = run("pnpm exec tsc --noEmit", cwd=ROOT / "client", check=False, shell=True)
    print("tsc exit=%d" % r.returncode)
    if r.returncode != 0:
        print(r.stdout[-4000:])
        print(r.stderr[-2000:])
        ok = False
    if not args.skip_cargo:
        r = run(["cargo", "check", "--locked", "-p", "neko"], cwd=ROOT / "client" / "src-tauri",
                check=False, env=cargo_env())
        print("cargo check exit=%d" % r.returncode)
        if r.returncode != 0:
            print((r.stdout + r.stderr)[-6000:])
            ok = False
    raise SystemExit(0 if ok else 1)


def cmd_release(args):
    ensure_clean()
    version = args.version
    iface = json.loads((ROOT / "interface.json").read_text(encoding="utf-8"))
    if iface.get("version") != version:
        sys.stderr.write("interface.json version=%s 与 --version %s 不一致\n" % (iface.get("version"), version))
        raise SystemExit(1)
    tag = "v" + version
    if git("tag", "-l", tag).stdout.strip():
        sys.stderr.write("tag %s 已存在\n" % tag)
        raise SystemExit(1)
    git("tag", tag)
    git("push", "origin", "HEAD:main")
    git("push", "origin", tag)
    print("released %s (tag pushed; Release 工作流会自动构建)" % tag)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)

    p = sub.add_parser("delta")
    p.add_argument("--base", default=UPSTREAM_BRANCH)
    p.set_defaults(func=cmd_delta)

    p = sub.add_parser("sync")
    p.add_argument("--no-fetch", action="store_true")
    p.set_defaults(func=cmd_sync)

    p = sub.add_parser("bump")
    p.add_argument("--version", required=True)
    p.add_argument("--client", default="")
    p.set_defaults(func=cmd_bump)

    p = sub.add_parser("check")
    p.add_argument("--skip-cargo", action="store_true")
    p.set_defaults(func=cmd_check)

    p = sub.add_parser("release")
    p.add_argument("--version", required=True)
    p.set_defaults(func=cmd_release)

    args = ap.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
