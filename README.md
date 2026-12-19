# 青萍

> 风起于青萍之末，成长于点滴之间。

青萍是一款清新、轻量的桌面效率助手。它把今日任务、专注计时、时间回顾、每日感想和阶段计划放进一个安静的悬浮面板里。平时收成一枚气泡，需要时再展开。

<p align="center">
  <img src="promo/xhs-campaign/output/01-cover.png" alt="青萍桌面助手" width="420">
</p>

<p align="center">
  <a href="https://github.com/Xueyouing/QingPing/releases/latest">下载最新版</a> ·
  <a href="#功能">功能</a> ·
  <a href="#项目架构">架构</a> ·
  <a href="#本地开发">本地开发</a>
</p>

## 初衷

PC端市面上没有符合本人需求的产品：作为一个桌面气泡小工具 —— 界面好看简约、功能专注任务效率提升、开源本地无广。

所有任务、感想和计划都保存在本地。青萍没有账号系统，也不会把个人记录上传到服务器。

风起于青萍之末，成长于点滴之间。希望这个小工具能高效地陪伴大家的学习工作时光！


## 界面

<p align="center">
  <img src="promo/xhs-campaign/source/today.png" alt="今日任务" width="23%">
  <img src="promo/xhs-campaign/source/focus.png" alt="专注计时" width="23%">
  <img src="promo/xhs-campaign/source/review-ring.png" alt="青萍环回顾" width="23%">
  <img src="promo/xhs-campaign/source/plan-list.png" alt="阶段计划" width="23%">
</p>


## 功能

### 今日任务

- 添加任务、标签和预计专注时长
- 从任务行直接进入计时
- 今日待办、专注时长和完成数量按自然日统计
- 任务较多时独立滚动，不隐藏多余记录
- 从「今日完成」旁的「查看历史」打开历史日程，按日期回看完成的任务、专注时长和每日感想

### 专注计时

- 倒计时与正计时
- 默认 45 分钟，支持直接编辑时间
- 支持多个倒计时段排队
- 计时结束后在桌面气泡内显示涟漪、休息计时和可选音效

### 回顾与感想

- 青萍环显示任务时间占比
- 柱状涟漪比较不同任务的实际投入
- 放大视图查看完整时间分布
- 每日标题、文字感想和五级心情评分

### 阶段计划

- 为每个主要任务建立独立计划
- 记录状态、起止时间和总体进度
- 按顺序添加阶段目标
- 每个阶段可记录日期、完成状态和阶段笔记

### 桌面气泡与设置

- 面板与悬浮气泡一键切换
- 把气泡拖到桌面任意一侧，松手后收成「初漪」光边，单击光边还原气泡
- 贴边时计时继续，倒计时结束时光边泛起三次涟漪
- 气泡尺寸、透明度、计时显示和图片可自定义
- 主题配色、预设背景和本地背景图片
- 面板透明度和开机自启
- 竹铃、清泉、晚风三套结束音效，可立即试听
- 历史记录导出为 CSV


## 它的特点

- **安静。** 面板可以收成桌面气泡，再拖到屏幕边缘，只留一道淡青色的光。
- **只看今天。** 今日统计按本地日期自动更新，历史数据不会混进当前任务。
- **可以自己调整。** 主题、背景、透明度、气泡尺寸、气泡图片、提醒音效和休息时间都能修改。
- **数据留在本地。** 不需要注册账号，不依赖远程服务，记录可随时导出。
- **回顾不是考核。** 青萍环和涟漪只负责呈现时间流向，不给一天打绩效分。

## 项目架构

青萍在本机运行，任务、计划和感想保存在本地。三个平台共用 HTML、CSS 和 JavaScript 界面。

| 平台 | 桌面运行时 | 系统功能 |
| --- | --- | --- |
| Windows | Tauri 2、Rust 和 Microsoft Edge WebView2 | `src-tauri/` 负责透明窗口、托盘、开机自启和文件读写 |
| macOS | Tauri 2、Rust 和系统 WKWebView | `src-tauri/` 负责菜单栏图标、透明窗口和文件读写 |
| Linux | Electron 和 Node.js | `electron-main.js` 和 `preload.js` 提供桌面功能 |

`tauri-bridge.js` 将 Windows 和 macOS 的桌面功能接入 `app.js`。Windows 安装器使用系统的共享 WebView2。若机器缺少该运行时，安装器会从微软下载。

## 下载

正式版本发布在 [GitHub Releases](https://github.com/Xueyouing/QingPing/releases)。各平台使用以下安装格式。

| 系统 | 文件 | 说明 |
| --- | --- | --- |
| Windows 10/11 x64 | `.exe` | NSIS 安装程序 |
| macOS 12+ Intel / Apple 芯片 | `.dmg` | Universal 通用安装镜像 |
| Linux x64 | `.AppImage` | 添加执行权限后直接运行 |

当前发布包没有商业代码签名。Windows 首次启动可能显示“未知发布者”；macOS 可能需要在“隐私与安全性”中确认打开。源码和 Release 附件都来自本仓库的 GitHub Actions。

## 本地开发

需要 Node.js 22.12 或更高版本。Windows 构建需要 Rust MSVC 工具链、Microsoft C++ Build Tools 和 Windows SDK。macOS 构建需要 Rust 和 Xcode 命令行工具。安装步骤见 [Tauri 开发环境说明](https://v2.tauri.app/start/prerequisites/)。

```bash
git clone https://github.com/Xueyouing/QingPing.git
cd QingPing
npm install
npm start
```

检查 JavaScript 语法：

```bash
npm run check
```

## 本地构建

建议在对应操作系统上构建对应安装包：

```bash
npm run dist:win
npm run dist:mac
npm run dist:linux
```

macOS 通用包需要先运行 `rustup target add aarch64-apple-darwin x86_64-apple-darwin`。Windows 安装包位于 `src-tauri/target/x86_64-pc-windows-msvc/release/bundle/nsis/`，macOS 镜像位于 `src-tauri/target/universal-apple-darwin/release/bundle/dmg/`，Linux 构建产物位于 `release/`。仓库中的 [GitHub Actions 工作流](.github/workflows/release.yml) 会在推送 `v*` 标签时并行构建三个平台，并创建同一版本的 Release。

## 本地数据与隐私

Windows 版把任务、设置、感想、计划和历史保存在 `%APPDATA%/com.qingping.desktop/qingping-state.json`。首次启动会自动从原 Electron 版复制数据，旧档案仍可用于回退。旧版开机自启由操作系统单独管理，切换版本时可在新版设置中重新启用。

macOS 版将数据保存在 `~/Library/Application Support/com.qingping.desktop/qingping-state.json`，首次打开会复制旧 Electron 版里的任务、计划、历史和设置。旧版开机自启由系统单独管理，可在新版设置里重新启用。Linux 使用 Electron 的 `userData` 目录。各平台均可从托盘菜单打开数据目录。

## 参与开发

可以通过 Issue 反馈问题或提出功能建议。提交代码前请先运行：

```bash
npm run check
```

修改窗口行为时，请同时检查面板态、气泡态和计时结束提醒；修改数据结构时，需要保留旧版本状态迁移。

## 许可证

青萍采用双授权模式：

- 开源授权：[GNU General Public License v3.0 only](LICENSE)。
- 商业授权：如需闭源修改、商业集成、私有分发、OEM 打包或其他不适合 GPLv3 的使用方式，请参考 [Commercial License](COMMERCIAL_LICENSE.md) 与项目维护者联系。
