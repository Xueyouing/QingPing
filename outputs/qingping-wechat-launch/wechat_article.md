# 把今天留在桌面一角：我做了一个叫「青萍」的桌面助手

> 任务、45 分钟专注、时间回顾和阶段计划，不必再散在好几个网页里。

![青萍公众号封面](assets/cover-wechat.png)

有些效率工具一打开，先让人面对一整套系统：项目、看板、层级、成员、通知。它们当然有各自的用途，但对很多只想把今天过好的时刻来说，入口实在有点重。

青萍从一个很小的念头开始：能不能把今天要做的事放在桌面一角？需要时展开，专注时安静计时，结束后再看一眼时间究竟流到了哪里。

它是一款开源的桌面效率助手，目前的 V1.0 把今日任务、专注计时、当日回顾、每日感想和阶段计划收在一个悬浮面板里。收起后，它只是一枚可拖动的青萍气泡。

本文的配图均为当前版本的实际界面，任务名称和数据仅作演示。

## 先看一眼青萍

从今日任务到专注、回顾、计划和设置，向左滑动即可快速浏览。后文仍会逐项说明每个界面的实际功能。

<div style="display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:8px 2px 18px;-webkit-overflow-scrolling:touch;">
  <figure style="flex:0 0 82%;scroll-snap-align:center;margin:0;padding:16px;background:linear-gradient(145deg,#f1faf3,#faf8ff);border:1px solid #dceee1;border-radius:16px;box-sizing:border-box;">
    <img src="assets/today.png" alt="今日任务界面" style="display:block;width:70%;max-width:330px;height:auto;margin:0 auto 14px;border-radius:10px;">
    <figcaption style="color:#315b3d;text-align:center;"><strong>今日</strong><br><span style="color:#718078;font-size:14px;">任务、专注与完成，只看今天</span></figcaption>
  </figure>
  <figure style="flex:0 0 82%;scroll-snap-align:center;margin:0;padding:16px;background:linear-gradient(145deg,#f1faf3,#faf8ff);border:1px solid #dceee1;border-radius:16px;box-sizing:border-box;">
    <img src="assets/focus.png" alt="专注计时界面" style="display:block;width:70%;max-width:330px;height:auto;margin:0 auto 14px;border-radius:10px;">
    <figcaption style="color:#315b3d;text-align:center;"><strong>专注</strong><br><span style="color:#718078;font-size:14px;">正计时、倒计时与分段队列</span></figcaption>
  </figure>
  <figure style="flex:0 0 82%;scroll-snap-align:center;margin:0;padding:16px;background:linear-gradient(145deg,#f1faf3,#faf8ff);border:1px solid #dceee1;border-radius:16px;box-sizing:border-box;">
    <img src="assets/review-expanded.png" alt="时间回顾界面" style="display:block;width:70%;max-width:330px;height:auto;margin:0 auto 14px;border-radius:10px;">
    <figcaption style="color:#315b3d;text-align:center;"><strong>回顾</strong><br><span style="color:#718078;font-size:14px;">青萍环呈现真实时间流向</span></figcaption>
  </figure>
  <figure style="flex:0 0 82%;scroll-snap-align:center;margin:0;padding:16px;background:linear-gradient(145deg,#f1faf3,#faf8ff);border:1px solid #dceee1;border-radius:16px;box-sizing:border-box;">
    <img src="assets/plan-list.png" alt="阶段计划界面" style="display:block;width:70%;max-width:330px;height:auto;margin:0 auto 14px;border-radius:10px;">
    <figcaption style="color:#315b3d;text-align:center;"><strong>计划</strong><br><span style="color:#718078;font-size:14px;">把一件长事拆成阶段路线</span></figcaption>
  </figure>
  <figure style="flex:0 0 82%;scroll-snap-align:center;margin:0;padding:16px;background:linear-gradient(145deg,#f1faf3,#faf8ff);border:1px solid #dceee1;border-radius:16px;box-sizing:border-box;">
    <img src="assets/settings.png" alt="个性化设置界面" style="display:block;width:70%;max-width:330px;height:auto;margin:0 auto 14px;border-radius:10px;">
    <figcaption style="color:#315b3d;text-align:center;"><strong>设置</strong><br><span style="color:#718078;font-size:14px;">让面板和气泡适合自己的桌面</span></figcaption>
  </figure>
</div>

<p style="margin-top:-8px;color:#819087;font-size:13px;text-align:center;">← 左右滑动查看真实界面 →</p>

## 今天的事，今天看

青萍的首页刻意做得很短：顶部只保留待办、已专注、完成三项当天统计；下面是任务输入、今天要做和今日完成。

任务可以设置标签和预计时长。点击一行任务的“计时”，应用会切到专注页，并把这项任务带入当前计时。当天完成的任务会进入下方完成记录；昨天的数据不会混进今天的统计里。

![青萍今日任务界面](assets/today.png)

任务多的时候，待办和完成记录各自滚动，不用为了看一条任务把整个面板拉得很长。这个看似普通的处理，是我在使用桌面工具时很在意的细节：不要让列表本身变成新的负担。

## 给一段专注，一个清楚的开始和结束

专注页支持倒计时与正计时。倒计时默认是 45 分钟，时间可以直接编辑，也可以为同一任务加入多个计时段。当前任务从当天待办中选取，不会把很久以前的任务带回来干扰选择。

![青萍专注计时界面](assets/focus.png)

倒计时结束后，青萍会在气泡里显示叶片浮出的提醒，并可按设置播放结束音效、进入休息计时。提醒、休息分钟和气泡是否显示时间都可以调整。它不试图用很大的弹窗打断人，只给一个明确的停顿点。

## 回顾不是考核，是把时间看清楚

很多记录工具会把一天压缩成一个分数。青萍没有这样做。

回顾页只根据当天实际产生的专注段，展示每项任务的时间分布：可以用“青萍环”看占比，也可以切到柱状图比较时长；点击放大按钮后，会进入一个更完整的查看浮层，把不同任务对应到图中的不同部分。

![青萍放大回顾界面](assets/review-expanded.png)

同一页下面还留了一块很私人的位置：给今天起一个标题，写几句感想，再用 1 到 5 枚青萍为当天的状态打分。它不做情绪分析，也不生成结论。写不写都可以，留下来的只是自己想在以后读到的那一段话。

## 长一点的事，也值得有一条路线

除了今天，青萍还提供了轻量的阶段计划。

先创建一个主要任务，再进入详情设置状态、起止时间、整体目标和阶段目标。每一个阶段都按顺序落在纵向的水滴流里，可以记录笔记、日期和完成状态，完成比例会实时更新。

![青萍阶段计划界面](assets/plan-list.png)

它不是为了替代完整的项目管理系统。它更适合个人正在推进的一件长事：一门课程、一篇论文、一个副业项目，或者一次需要慢慢完成的学习计划。

## 它可以长成你桌面上的样子

青萍保留了一些不影响使用、但会影响陪伴感的自定义项：主题配色、预设或本地背景图、面板透明度、气泡尺寸和透明度、气泡图片、结束音效、系统通知、休息时间，以及开机自启。

![青萍设置界面](assets/settings.png)

面板与气泡可以一键切换。气泡支持拖动；面板则可以从窗口边缘自然缩放。对于一个常驻在桌面的工具来说，能不能安静地待在合适的位置，和功能本身一样重要。

## 数据留在本地，源代码也公开

青萍是一个 Electron 桌面应用，没有账号系统，也不依赖远程数据库。任务、感想和计划保存在本机 Electron 的用户数据目录中；历史记录可以导出为 CSV。

项目目前提供 Windows、macOS 和 Linux 的安装包，由 GitHub Actions 构建发布。V1.0 的安装包尚未做商业代码签名，因此 Windows 初次运行可能提示“未知发布者”，macOS 也可能需要在系统的安全设置中确认打开。这不是一个可以含糊带过的细节，提前说明比假装它不存在更好。

源码采用 GPL v3 开源许可，并提供商业授权路径。对普通个人使用、学习和参与开源协作而言，直接从仓库或 Release 下载即可；需要闭源集成、OEM 打包等商业条款时，可以通过仓库联系维护者。

青萍不会替你安排人生，也不打算把每一天变成一场绩效展示。它做的事更朴素一些：把任务、时间和一点感想放回同一个安静的地方。

风起于青萍之末，成长于点滴之间。

**项目地址：** [github.com/Xueyouing/QingPing](https://github.com/Xueyouing/QingPing)

**下载地址：** [GitHub Releases](https://github.com/Xueyouing/QingPing/releases)

---

### 参考与说明

- 功能与安装说明以项目仓库当前 `README.md`、V1.0 发布内容及本文实际界面截图为准。
- 本文不承诺云同步、多人协作、移动端、在线账号或商业代码签名等当前版本未提供的能力。
