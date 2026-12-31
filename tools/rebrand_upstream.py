# -*- coding: utf-8 -*-
"""把上游 MaaPetit 的树改名成我们分支的命名（合并前适配用）。

用法：
    python tools/rebrand_upstream.py <tree-root>

映射 = 我方改名的合成结果：MaaPetit→NekoMaaPetit、MXU→NEKO、mxu→neko、architect9331→neko520nya。
跳过二进制文件（含 NUL）与非 UTF-8 文件；跳过 40 位以上的 base64/哈希串内部，避免改到摘要。
"""
import os
import sys

REPLACEMENTS = [
    ("MaaPetit", "NekoMaaPetit"),
    ("maapetit", "nekomaapetit"),
    ("MAAPETIT", "NEKOMAAPETIT"),
    ("MXU", "NEKO"),
    ("Mxu", "Neko"),
    ("mxu", "neko"),
    ("architect9331", "neko520nya"),
]

B64 = set("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+=")
SKIP_DIRS = {".git", "node_modules", "target", ".venv", "dist", "__pycache__", ".build", "artifacts"}


def in_hash_like(text, start, end):
    left = start
    while left > 0 and text[left - 1] in B64:
        left -= 1
    right = end
    while right < len(text) and text[right] in B64:
        right += 1
    return (right - left) >= 40


def repl_text(text):
    count = 0
    for old, new in REPLACEMENTS:
        out = []
        pos = 0
        while True:
            i = text.find(old, pos)
            if i < 0:
                out.append(text[pos:])
                break
            if in_hash_like(text, i, i + len(old)):
                out.append(text[pos:i + len(old)])
            else:
                out.append(text[pos:i])
                out.append(new)
                count += 1
            pos = i + len(old)
        text = "".join(out)
    return text, count


def rebrand_tree(root):
    changed_files = 0
    changed_occ = 0
    for base, dirs, files in os.walk(root):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        for fn in files:
            p = os.path.join(base, fn)
            try:
                raw = open(p, "rb").read()
            except OSError:
                continue
            if b"\x00" in raw:
                continue
            try:
                text = raw.decode("utf-8")
            except UnicodeDecodeError:
                continue
            new_text, n = repl_text(text)
            if n and new_text != text:
                with open(p, "w", encoding="utf-8", newline="") as f:
                    f.write(new_text)
                changed_files += 1
                changed_occ += n

    renamed = 0
    for base, dirs, files in os.walk(root, topdown=False):
        if os.path.basename(base) in SKIP_DIRS:
            continue
        for name in files + dirs:
            new_name = name
            for old, new in REPLACEMENTS:
                new_name = new_name.replace(old, new)
            if new_name != name:
                src = os.path.join(base, name)
                dst = os.path.join(base, new_name)
                if os.path.exists(dst):
                    print("SKIP rename (exists):", dst)
                    continue
                os.rename(src, dst)
                renamed += 1
    return changed_files, changed_occ, renamed


def main():
    if len(sys.argv) < 2:
        raise SystemExit("usage: python tools/rebrand_upstream.py <tree-root>")
    root = sys.argv[1]
    files, occ, renamed = rebrand_tree(root)
    print("changed_files=%d changed_occ=%d renamed=%d" % (files, occ, renamed))


if __name__ == "__main__":
    main()
