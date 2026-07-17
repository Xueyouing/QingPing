# 青萍公众号发布清单

## 发布信息

- 建议标题：把今天留在桌面一角：我做了一个叫「青萍」的桌面助手
- 备选标题：一个不抢注意力的桌面助手，想把任务和时间放回同一个地方
- 摘要：任务、45 分钟专注、时间回顾和阶段计划，不必再散在好几个网页里。
- 封面：`assets/cover-wechat.png`，900 × 383
- 正文：`wechat_article.md`
- 微信编辑器预览/复制版：`wechat_article.html`

## 配图顺序

1. 封面：`assets/cover-wechat.png`
2. 功能动态展示：`assets/feature-showcase.gif`
3. 今日任务：`assets/today.png`
4. 专注计时：`assets/focus.png`
5. 放大回顾：`assets/review-expanded.png`
6. 阶段计划：`assets/plan-list.png`
7. 设置：`assets/settings.png`

## 发布前操作

- 在公众号后台新建图文，填入标题和摘要。
- 上传 `assets/cover-wechat.png` 作为封面。
- 优先打开 `wechat_article_copy.html` 复制正文；其中图片已经内嵌，适合本地预览和富文本复制。
- 微信公众号会清理交互式滑动样式，因此开场展示已改为 `feature-showcase.gif`。在微信素材库中上传并替换这张 GIF，滑动动画才能稳定保留。
- 如果微信仍未接收复制版中的内嵌图片，请将 `assets` 中的 PNG/GIF 逐张上传后替换；本地文件无法被微信服务器直接读取。
- 保留项目地址和 Releases 下载链接；它们是文章中可核验的功能与安装来源。
- 正文中的任务名称、时长和评分为演示界面数据，发布时保留“实际界面、数据仅作演示”的说明。
- 不要删去安装包尚未商业签名的说明，避免读者在 Windows/macOS 首次安装时产生误解。

## 事实核对来源

- 项目仓库与 README：<https://github.com/Xueyouing/QingPing>
- 安装包与版本发布：<https://github.com/Xueyouing/QingPing/releases>
- 自动构建工作流：<https://github.com/Xueyouing/QingPing/blob/master/.github/workflows/release.yml>
- 本地核对文件：`README.md`、`package.json`、`index.html`、`app.js`、`electron-main.js`

## 视觉说明

- 封面采用新生成的水彩青萍背景，文字由本地排版叠加，不含 AI 生成文字。
- 正文界面图均来自当前项目的真实截图，未用概念界面替代实际功能。
- 文章采用绿色、雾白、淡紫色系，和产品当前视觉保持一致。
