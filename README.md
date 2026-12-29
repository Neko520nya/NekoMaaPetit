<div align="center">

<img src="resource/icon.png" alt="NekoMaaPetit" width="220" height="220" />

# NekoMaaPetit

**简体中文** · [English](README.en.md)

一款《星布谷地》（Petit Planet）游戏小助手

[![版本](https://img.shields.io/github/v/release/neko520nya/NekoMaaPetit?include_prereleases&label=release&color=2f7d57)](https://github.com/neko520nya/NekoMaaPetit/releases)
[![Stars](https://img.shields.io/github/stars/neko520nya/NekoMaaPetit?color=d6a24a)](https://github.com/neko520nya/NekoMaaPetit/stargazers)
[![下载量](https://img.shields.io/github/downloads/neko520nya/NekoMaaPetit/total?color=4a9f76)](https://github.com/neko520nya/NekoMaaPetit/releases)
[![平台](https://img.shields.io/badge/platform-Windows%2010%2F11%20x64-237483)](https://github.com/neko520nya/NekoMaaPetit/releases)
[![QQ用户群](https://img.shields.io/badge/QQ用户群-1131051992%20%7C%201139251633%20%7C%201129074063%20%7C%201140330401%20%7C%20633120135-4c8bf5)](#交流与反馈)
[![许可](https://img.shields.io/badge/license-AGPL--3.0--only-54665e)](LICENSE)

基于图像识别与 MaaFramework 构建，覆盖《星布谷地》日常领奖、3D 自动寻路、多场景自动钓鱼、常驻探索辅助，以及农作物、花朵杂交、料理食谱、友邻、生物与星海六合一离线手册与规划工作台。

Powered by [MaaFramework](https://github.com/MaaXYZ/MaaFramework) & [NEKO](https://github.com/MistEO/NEKO)

[官网](https://neko520nya.com) · [下载每日随机构建](https://github.com/neko520nya/NekoMaaPetit/releases/download/nightly/NekoMaaPetit-nightly-win-x86_64.zip) · [文档中心](docs/zh-cn/README.md) · [使用手册](docs/zh-cn/manual/README.md) · [更新日志](CHANGELOG.md) · [开发文档](docs/zh-cn/develop/README.md)

</div>

> [!IMPORTANT]
> **这是非官方分支（fork），不是 MaaPetit 官方版本。** 由 Neko520nya 基于上游源码维护，全部改动开源可查。
>
> 相对上游的改动：
>
> - 移除客户端与安装包的完整性校验（integrity manifest / 签名校验）代码、界面与构建步骤；
> - 移除默认开启且不可关闭的强制自动更新（不再自动检查、自动下载、自动安装或自动重启），改为手动检查 / 下载 / 安装；
> - 更新源指向本分支仓库，下载统一走每日随机构建；
> - 移除遥测端点配置（Sentry DSN 与上传地址），本构建不上报诊断数据；
> - 重命名程序与品牌标识（MaaPetit → NekoMaaPetit、MXU → NEKO 等），清理模型文件里残留的本地路径字符串；
> - 新增每天一次的随机构建：每次生成随机种子写入二进制，并给可执行文件追加随机数据，使每次产物哈希、大小都不同。
>
> **不保证防封。** 上述改动只降低静态特征被直接匹配的可能，无法保证游戏侧不检测、不封号；使用本分支的一切风险由使用者自行承担。

> [!CAUTION]
>
> 近期如出现非官方账号二次分发、捆绑销售本软件或冒充官方进行“防封”宣传的情况，请务必保持警惕。通过非官方途径获取的安装包或整合包可能**含有病毒或恶意代码**，且通常并非最新版本。请务必从 [GitHub Releases](https://github.com/neko520nya/NekoMaaPetit/releases) 或[官方网站](https://neko520nya.com)等官方渠道下载。

## 从旧版 MaaPetit 迁移配置

旧版（MaaPetit）的配置是 `config\mxu-MaaPetit.json`，本版（NekoMaaPetit）是 `config\neko-<项目名>.json`（当前为 `config\neko-NekoMaaPetit.json`），文件名不同，不会自动共用。旧版目录常见于 `%ProgramFiles%\MaaPetit` 或 `D:\Program Files\MaaPetit`，新版目录就是 `NekoMaaPetit.exe` 所在目录。

**方式一：用迁移工具（推荐）** —— [NekoMaaPetit-Config-Migrator](https://github.com/Neko520nya/NekoMaaPetit-Config-Migrator)（[下载 v1.0.0](https://github.com/Neko520nya/NekoMaaPetit-Config-Migrator/releases/tag/v1.0.0)）

1. 退出旧版与新版程序；
2. 下载 `NekoMaaPetit-Config-Migrator-v1.0.0.zip` 并解压，双击 `migrate-config.cmd`，按提示确认旧版目录和新版目录；
3. 工具会把 `mxu-*.json` 复制为 `neko-<项目名>.json`，并迁移 `runs.json`、`maa_option.json`、`fishing_stats`、`harvest_stats`、`flick_calibration`、`resonance`、`wishlist`、`fishing_screenshots` 等数据；只读旧目录，新版已存在的配置默认跳过（加 `-Force` 时先备份再覆盖）。

命令行用法：`powershell -NoProfile -ExecutionPolicy Bypass -File .\migrate-config.ps1 -OldDir "旧版目录" -NewDir "新版目录"`，支持 `-Force`、`-SkipScreenshots`、`-WhatIf`。

**方式二：手动** —— 退出两个程序后，把旧版 `config\mxu-MaaPetit.json` 复制到新版 `config\` 并改名为 `neko-NekoMaaPetit.json`；再把旧版 `config\` 下的 `runs.json`、`fishing_stats`、`harvest_stats`、`flick_calibration`、`resonance`、`fishing_screenshots` 等复制过去（新版已有同名文件先备份）。

> 也可以直接把旧版 `mxu-*.json` 放进新版 `config\` 目录：本版首次启动时若发现没有 `neko-*.json`，会自动把同目录的 `mxu-*.json` 复制成 `neko-*.json`。

## ⚠️ 免责声明与风险提示

> [!NOTE]
>
> 本软件为第三方开源辅助工具，仅通过识别游戏画面、文字及声音并模拟常规键鼠交互动作来简化《星布谷地》的重复性操作，不读取或修改游戏进程内存、不向游戏进程注入代码，也不修改任何游戏文件或数据。
>
> 本项目遵循相关法律法规，开源、免费且仅供个人学习与技术交流使用，请勿用于任何商业或营利性目的。

1. **用途声明**：本项目（NekoMaaPetit）仅用于个人学习交流图像识别与自动化测试技术，属于非营利性的开源学习工具，请勿将本项目用于商业盈利或任何非法用途。
2. **版权归属**：本项目所涉及的游戏画面、文本、图标及相关素材的著作权均归游戏开发商与运营商所有。本项目为第三方开源项目，与《星布谷地》官方运营团队没有任何关联。
3. **完全免费**：本项目在 GitHub 完全免费开源（[Mirror酱](https://mirrorchyan.com/zh/projects?rid=NekoMaaPetit&source=neko520nya_readme) 仅为可选的高速下载与更新分发渠道）。若您未被告知以上内容并付费购买了本项目、整合包或其衍生修改版本，请您立即向商家申请退款。
4. **风险自担**：请合理使用辅助工具，并遵守《星布谷地》相关用户协议与法律法规。由于使用本项目可能导致的任何风险（包括但不限于账号异常、功能限制、收益追缴、游戏封禁、误操作损耗物品或设备问题等），均需由使用者自行评估并承担，本项目开发者及贡献者不承担任何形式的责任。

> [!CAUTION]
>
> 上述“不读内存、不改文件”的技术边界**不构成**游戏运营方对使用本工具的许可。游戏运营方仍可能依据其用户协议与反外挂规则，对使用第三方自动化工具的账号采取限制功能、扣除收益或封禁等措施；同时，自动操作亦存在因画面变化或配置不当导致误耗物品等不可逆风险。
>
> 游戏官方条款参考：国服 [《用户协议》](https://planet.mihoyo.com/terms/user) / [《隐私政策》](https://planet.mihoyo.com/terms/privacy) ｜ 国际服 [《用户协议》](https://planet.hoyoverse.com/en-us/terms/user) / [《隐私政策》](https://planet.hoyoverse.com/en-us/terms/privacy)
>
> 请在使用前充分了解并自愿承担可能带来的所有风险，详细条款请参阅 [NekoMaaPetit 风险声明与免责协议](docs/zh-cn/manual/risk-disclaimer.md) 及 [NekoMaaPetit 用户协议](docs/zh-cn/manual/user-agreement.md)。

## 下载与安装

下载走**每日随机构建**（文件名固定、内容每天覆盖，见 [nightly 预发布](https://github.com/neko520nya/NekoMaaPetit/releases/tag/nightly)）：

- Windows x64 便携包：[NekoMaaPetit-nightly-win-x86_64.zip](https://github.com/neko520nya/NekoMaaPetit/releases/download/nightly/NekoMaaPetit-nightly-win-x86_64.zip)
- 校验和：[NekoMaaPetit-nightly-SHA256SUMS.txt](https://github.com/neko520nya/NekoMaaPetit/releases/download/nightly/NekoMaaPetit-nightly-SHA256SUMS.txt)
- 源码包：[NekoMaaPetit-nightly-source.zip](https://github.com/neko520nya/NekoMaaPetit/releases/download/nightly/NekoMaaPetit-nightly-source.zip)

| 平台 | 下载 | 说明 |
| --- | --- | --- |
| Windows x64 | [![Nightly x64](https://img.shields.io/badge/Nightly-x64-1f6feb)](https://github.com/neko520nya/NekoMaaPetit/releases/download/nightly/NekoMaaPetit-nightly-win-x86_64.zip) | 便携包，完整解压到普通目录后运行 `NekoMaaPetit.exe` |
| macOS / Linux | — | 本分支的每日随机构建只产出 Windows x64，其他平台请自行从源码构建 |

> 本分支不发布 `*.patch.zip` 增量包；更新为手动检查 + 手动下载安装。

只需浏览器控制时，可在解压目录运行 `nekomaapetitd.exe`。首次连接、局域网证书与定时任务见[无头服务](docs/zh-cn/manual/settings.md#无头服务)。

[已有 Mirror酱 CDK？前往 Mirror酱高速下载 →](https://mirrorchyan.com/zh/projects?rid=NekoMaaPetit&source=neko520nya_readme)

首次配置请看[快速开始与安装](docs/zh-cn/manual/quick-start.md)，按游戏比例选择 16:9 窗口或 16:10 全屏配置，并核对按键与任务预设。开启了系统 HDR 的设备无需手动关闭 HDR，客户端默认通过 Windows WGC FP16 采集与 GPU 色调映射自动还原色彩（详见[连接、画面与 HDR](docs/zh-cn/manual/connection.md)）。软件内置 Mirror酱 与 GitHub（含自定义镜像站）在线增量更新。

## 功能一览

- 📅 **日常与福利**：按模块执行飞件箱、活动中心签到与领奖、络米足迹、万象收藏、星空街市每日交游与兑换码兑换；支持游戏自动启停，纯界面领奖任务可在后台借用鼠标完成。
- 🗺️ **3D 自动寻路**：开启地图信标自动奔跑、跳过低矮障碍并绕上栈桥台阶，可找艾莎莎尼传送至星空街市，或前往任意指定友邻身边。
- 🎣 **多场景自动钓鱼**：
  - **海岸巡逻**：离线 AI 识别全天候海域、木码头与普通/金边鱼影（兼容浅滩、黄昏、暗夜与 HDR），开阔岸线自动奔跑巡逻并贴边绕过木码头，支持按全部 / 金边优先 / 仅金边筛选鱼影、自动追踪瞄准抛竿收线、遇礁石尽头平滑转镜掉头，偏入内陆时自动开大地图定位返海。
  - **星空街市绕桥**：围绕街市拱桥四个桥角按 H 形路线往返巡航，内置运河专属识鱼、抢鱼回避与浮漂防游走实时收竿。
  - **鱼塘自动钓鱼**：沿鱼塘或内陆湖岸边铺设的白线巡逻，发现鱼影后自动靠岸抛竿，支持闭环和折返路线。
- 🧭 **常驻辅助与自动做菜**：支持全局快捷键（默认 `F9`）或鼠标侧键随手启停，内置自动对话（默认避开友邻功能菜单）、自动拾取（常规拾取、成熟作物采摘与雪球三项独立开关，支持自定义黑白名单）、自动提竿、自动吃食物、自动跳跃、自动疾跑、自动赶海、自动捕虫、星空街市自动节奏挑战、辅助做菜、络米足迹与万象收藏自动领取共 12 项常驻辅助；另设「自动做菜」独立任务，支持按蓝色/紫色/金色及以下自选食材品质范围，灶台连续烹饪并自动处理高品质确认弹窗。
- 🌱 **农作物与堆肥规划工作台**：收录 17 种作物与 68 种焕彩果王（含 17 种稀有材质）的九宫格诱变速查与 5 档保底计数、肥料桶隐藏 N-P-K 凑档及溢出计算器、今日菜市 12:00 / 20:00 行情与串门分配试算，以及 153 种果实图鉴与 1~12 级种植升级路线。
- 🌸 **花朵杂交工作台**：覆盖常驻、星海与赛季共 14 个花系 93 色，提供多代配方反查、空间与数量双约束排阵计算器（支持 4~300 株上限、地形涂抹、严格防串色与次日产出期望估算）及本地收集进度记录。
- 🍳 **料理食谱工作台**：收录全部 165 道料理（简单菜 44 / 招牌菜 43 / 宴客菜 32 / 自由烹饪 9 / 秘制菜 25 / 奇迹盛宴 8 / 神秘料理 4），支持按分类、厨具、品质、恢复力气、基础售价与 8 类 Buff 触发概率多维速查、宽屏双栏手头食材反查与图鉴收集统计。
- 📚 **友邻、生物与星海离线手册**：收录 10 位友邻、317 种生物与 45 座星屿图文详情，提供交互式星图检索、跨手册条目直达与本地收集进度记录。
- ⏱️ **状态看板、渔获日报与多主题**：提供中英双语全量适配界面、服务器时区 06:00 日切与今日菜市刷价倒计时、按游戏日汇总的运行统计与紫/金/焕彩渔获日报、浅色/深色模式与 8 套内置强调色，以及定时执行、局域网 Web 远程面板与[微信、QQ 机器人与 Webhook 通知](docs/zh-cn/manual/notifications.md)。

![NekoMaaPetit 主界面：日常任务、快捷工作台、常驻辅助与运行日志](docs/images/overview-light.png)

<details>
<summary>🎣 看看自动钓鱼与常驻辅助</summary>

![海岸巡逻自动钓鱼：鱼影目标策略、自动吃食物与渔获统计](docs/images/fishing-coastal.png)

![常驻辅助：探索与生活辅助开关，支持快捷键一键启停](docs/images/resident-assist.png)

</details>

<details>
<summary>🌱 看看农作物与堆肥规划工作台</summary>

![农作物工作台：17 种作物与 68 种焕彩果王九宫格诱变速查与保底计数](docs/images/crop-workbench.png)

![肥料桶 N-P-K 计算器：隐藏配比与推荐凑档方案一键填入](docs/images/crop-fertilizer.png)

</details>

<details>
<summary>🌸 看看花朵杂交工作台</summary>

![花朵杂交工作台：空间与数量双约束排阵计算器](docs/images/flower-workbench.png)

</details>

<details>
<summary>🍳 看看料理食谱工作台（全量 165 道）</summary>

![料理食谱工作台：全 165 道料理分类计数、Buff 触发概率与碎钱售价速查](docs/images/cooking-workbench.png)

</details>

<details>
<summary>🌙 看看深色主题与多套配色</summary>

![深色主题主界面](docs/images/overview-dark.png)

![外观设置：多语言、昼夜主题与 8 套内置强调色](docs/images/settings-appearance.png)

</details>

## 文档导航

在线阅读可访问 [neko520nya.com/docs/](https://neko520nya.com/docs/)，仓库内完整文档位于 [`docs/`](docs/README.md)：

- **使用文档**：[手册导览](docs/zh-cn/manual/README.md) · [快速开始](docs/zh-cn/manual/quick-start.md) · [连接与 HDR](docs/zh-cn/manual/connection.md) · [日常与寻路](docs/zh-cn/manual/features/daily.md) · [自动钓鱼](docs/zh-cn/manual/features/fishing.md) · [自动做菜](docs/zh-cn/manual/features/cooking.md) · [常驻辅助](docs/zh-cn/manual/features/resident-assist.md) · [规划工作台](docs/zh-cn/manual/features/workbenches.md) · [设置与更新](docs/zh-cn/manual/settings.md) · [AI 助手](docs/zh-cn/manual/ai-assistant.md) · [常见问题](docs/zh-cn/manual/faq.md)
- **协议规范**：[协议总览](docs/zh-cn/protocol/README.md)（`interface.json` 任务配置、Pipeline 节点与模型约定、本地 stdio MCP 工具协议）
- **开发文档**：[开发者导览](docs/zh-cn/develop/README.md) · [系统架构](docs/zh-cn/develop/architecture.md) · [本地构建与打包](docs/zh-cn/develop/build.md) · [参与贡献](docs/zh-cn/develop/contributing.md) · [功能永久不予实现声明](docs/zh-cn/develop/non-goals.md)

## 参与开发

欢迎提交代码、分享实机截图与使用反馈。提议或开发新功能前请先查阅[功能永久不予实现声明](docs/zh-cn/develop/non-goals.md)；环境准备与构建流程见[本地构建与打包](docs/zh-cn/develop/build.md)，客户端与 Python Agent 协作方式见[系统架构](docs/zh-cn/develop/architecture.md)。

## 交流与反馈

- 💬 **用户 QQ 群**：**1131051992**（1 群） / **1139251633**（2 群） / **1129074063**（3 群） / **1140330401**（4 群） / **633120135**（5 群）  
  日常使用问题、功能建议、实机截图反馈与闲聊交流，加入其中任意一个即可。
- 👨‍💻 **开发 QQ 群**：**1136899996**  
  仅用于技术讨论、代码贡献与开发调试，日常使用问题请前往用户交流群。

也可以直接提交 [GitHub Issue](https://github.com/neko520nya/NekoMaaPetit/issues) 反馈问题或建议。

如果 NekoMaaPetit 帮你省下了时间，欢迎点个 [⭐ Star](https://github.com/neko520nya/NekoMaaPetit) 支持我们。

## 致谢

- [MaaPetit](https://github.com/architect9331/MaaPetit)：上游项目，本项目在其代码基础上改名并修改（AGPL-3.0-only）。
**特别致谢：[布谷小调 / 听谱（xingbugudi-music-tool）](https://github.com/Yun-19999/xingbugudi-music-tool)**。本项目的自动音乐（地砖/乐器）工作台参考了听谱 v2.1.0 的主旋律跟踪、调性拟合与节奏转谱思路，并接入[布谷小调公开曲库](https://bugu-tunes.yixiaojiu.top/)：玩家可以在应用内按曲名、乐器和难度搜索，并一键导入公开曲谱。感谢布谷小调与听谱的作者，以及每一位为曲库贡献乐谱的编谱者！

- [MaaFramework](https://github.com/MaaXYZ/MaaFramework)：自动化框架。
- [NEKO](https://github.com/MistEO/NEKO)：桌面客户端基础。
- [Mirror酱](https://mirrorchyan.com/zh/projects?rid=NekoMaaPetit&source=neko520nya_readme)：高速下载与更新分发。
- [XXB](https://github.com/mywen35-beep/XXB)：钓鱼咬钩图标与红线张力检测思路参考。
- [MaaCommonAssets](https://github.com/MaaXYZ/MaaCommonAssets) / [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR)：OCR 模型。

感谢参与开发、反馈问题和分享实机样本的朋友。

<a href="https://github.com/neko520nya/NekoMaaPetit/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=neko520nya/NekoMaaPetit" alt="Contributors" />
</a>

## Star History

<a href="https://www.star-history.com/#neko520nya/NekoMaaPetit&Date">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=neko520nya/NekoMaaPetit&type=Date&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=neko520nya/NekoMaaPetit&type=Date" />
   <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=neko520nya/NekoMaaPetit&type=Date" />
 </picture>
</a>

## 开源许可

本项目代码采用 **[AGPL-3.0-only](LICENSE)**。第三方组件及素材的许可与来源见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 和 [licenses/](licenses/)。
