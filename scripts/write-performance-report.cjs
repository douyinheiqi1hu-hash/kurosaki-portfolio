const fs = require('node:fs');
const before = JSON.parse(fs.readFileSync('qa/performance-before.json','utf8'));
const after = JSON.parse(fs.readFileSync('qa/performance-after.json','utf8'));
const mb = n => (n / 1e6).toFixed(2);
const pct = (a,b) => ((1-b/a)*100).toFixed(1)+'%';
const fileBytes = f => fs.statSync('public/assets/'+f).size;
const oldVideo = 28402793, desktop=fileBytes('gameplay-desktop.mp4'),mobile=fileBytes('gameplay-mobile.mp4');
const rows = before.results.map((b,i) => { const a=after.results[i]; return `| ${b.name} | ${mb(b.bytesAt8s)} MB → ${mb(a.bytesAt8s)} MB (${pct(b.bytesAt8s,a.bytesAt8s)}) | ${b.paints.find(x=>x.name==='first-contentful-paint').startTime.toFixed(0)} → ${a.paints.find(x=>x.name==='first-contentful-paint').startTime.toFixed(0)} ms | ${b.lcp.toFixed(0)} → ${a.lcp.toFixed(0)} ms | ${Math.max(...b.longTasks).toFixed(0)} → ${Math.max(...a.longTasks).toFixed(0)} ms |`; }).join('\n');
const report = `# 性能审查与优化记录

日期：2026-10-12。范围：本地 React + Vite 作品集。

## 资源体积

| 资源 | 优化前 | 优化后 | 变化 |
| --- | --- | --- | --- |
| 桌面背景视频 | 28.40 MB / 1920×1080 / 30fps | ${mb(desktop)} MB / 1600×900 / 24fps | 减少 ${pct(oldVideo,desktop)} |
| 手机背景视频 | 同样下载 28.40 MB | ${mb(mobile)} MB / 960×540 / 24fps | 减少 ${pct(oldVideo,mobile)} |
| 视频封面 | 435.94 KB JPEG | 161.08 KB WebP | 减少 63.1% |
| 学员评价卡片预览 | 2,267.80 KB / 958×10684 原图 | 48.02 KB / 240×2677 WebP | 减少 97.9% |
| 五张比赛/冠军卡片图片合计 | 675.37 KB JPEG | 415.08 KB (960px) / 158.09 KB (480px) WebP | 按视口和像素密度选择 |

视频完整时长保持 107.83 秒。两个视频版本只选一个请求；窄屏、节省流量或 2G 网络使用轻量版。封面优先加载；视频在封面首次绘制后、首屏可见时自动启动。原始 JPG 仍供弹窗查看，尤其是学员长图不再用于小卡片预览。所有列表图片使用 lazy、async decoding、尺寸属性及响应式候选图。

旧视频、旧 JPEG 封面及废弃的抽象战术素材已保存到 source-assets，退出 public/dist 发布范围。源素材不删改。

## 动态背景与播放生命周期

没有 WebGL、Three.js 或 Canvas 动态背景：源码与运行时 canvas 数量均为 0。当前背景是 HTML video，边框光效为 CSS 渐变。

新增 IntersectionObserver + visibilitychange 管理视频：离开首屏/标签页隐藏时暂停；返回且未手动暂停时恢复。用户手动暂停会被记住，不会被滚动恢复覆盖。不会因窗口缩放而重复下载另一份视频。

手机导航与小标签取消实时背景模糊，减少对移动视频进行模糊采样的合成工作。未加入 WebGL 或新的常驻渲染循环。

## 滚动监听与 GSAP

- 导航仍使用 IntersectionObserver，未添加逐帧 setState 或逐像素 scroll 回调。
- 开场 wheel/touchstart 为 passive，仅在开场期间保留，完成/卸载时移除。
- 每个 GSAP 初始化任务分配到独立的空闲回调，避免所有标题/卡片在首屏同一任务里集中创建；取消和媒体查询切换均有清理。
- 字体加载、筛选和分批初始化后的 ScrollTrigger.refresh 合并到同一帧。
- 全屏幕布由 clip-path 更新改为 transform 位移，保留开场视觉节奏。
- BorderGlow 保留 requestAnimationFrame 合并指针事件；渐变参数 memo 缓存，鼠标未移动时不运行持续计算。
- 保留 reduce-motion 分支及手机禁用图片视差。四轮分类切换后，活动 ScrollTrigger 数量稳定为 16 / 16 / 16 / 16，窗口监听数量未增长。

## 首屏实测

条件：生产构建预览（4173），Chrome headless，冷缓存，10 Mbps 下载、80ms 延迟、CPU 4 倍减速。桌面 1440×1000，手机 390×844。采样到 DOMContentLoaded 后第 8 秒。每种配置前后各一次，数值仅为本机实验室观测，不是线上真实用户指标，也不是 Lighthouse 评分。

| 环境 | 前 8 秒响应数据量 | FCP | LCP | 最长任务 |
| --- | --- | --- | --- | --- |
${rows}

数据量取 CDP Network.dataReceived 的 dataLength，包含视频缓冲数据，不包含完整协议头；因此区别于总资源大小或精确网络线速字节。两次测试均观测到 CLS = 0。

首屏传输量明显降低，但 FCP/LCP 没有稳定改善，不能宣称打开速度成倍提高。开场动画时长仍约 3.6 秒，这是保留的设计节奏；CPU 4 倍减速下仍存在较长初始布局任务。进一步追踪显示主长任务的大部分为首次 Layout，本次没有用大幅延迟正文渲染或强制跳过开场掩盖它。

## 验证

- Vite 生产构建通过。
- verify.cjs：分类、原图弹窗、微信复制、三档课程、视频解码、移动菜单和溢出检查通过。
- verify-motion.cjs：开场、七张光效卡、图片揭幕、标题、筛选、reduce-motion、深链接与手机布局通过。
- verify-performance.cjs：单一视频版本选择、无需交互自动播放、离屏暂停与返回恢复、手动暂停保留、评价原图按需请求、活动触发器数量稳定、监听无累积通过。
- 后台标签页测试在 headless 中模拟 Page Visibility API 的 hidden 属性与事件，未将其描述为所有真实浏览器/设备的实测。

原始样本：qa/performance-before.json、qa/performance-after.json。复测命令：node scripts/audit-performance.cjs current（先启动 4173 的生产预览）。

实现参考：[MDN Page Visibility API](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API)、[MDN video](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/video)、[GSAP context](https://gsap.com/docs/v3/GSAP/gsap.context()/)。
`;
fs.writeFileSync('PERFORMANCE-REVIEW.md',report);
console.log(rows);
