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
2. 今日任务：`assets/today.png`
3. 专注计时：`assets/focus.png`
4. 放大回顾：`assets/review-expanded.png`
5. 阶段计划：`assets/plan-list.png`
6. 设置：`assets/settings.png`

## 发布前操作

- 在公众号后台新建图文，填入标题和摘要。
- 上传 `assets/cover-wechat.png` 作为封面。
- 打开 `wechat_article.html` 预览排版；复制到微信编辑器后，逐张将本地图片上传到微信素材库并替换。
- 开场后的“功能界面滑动展示”采用纯 HTML/CSS 横向滚动，不依赖脚本；粘贴进公众号编辑器后应在手机预览中测试左右滑动。若编辑器清理了横向滚动样式，正文后面的单独界面介绍仍可完整阅读。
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
