# 黑崎 / KUROSAKI 个人作品集

React + Vite 本地基础版。PC 优先，版心最大 1700px，兼容手机屏幕。

## 预览

本机依赖已安装，双击 `start-preview.cmd`，保持窗口开启，访问 http://127.0.0.1:5173/ 。如果已有预览进程占用 5173 端口，直接访问地址即可。关闭启动窗口可停止对应服务。

其他装有 Node.js 22+ 的电脑可使用：

```sh
npm install
npm run dev
```

生产构建使用 `npm run build`，输出目录为 `dist`。个人官网部署在 [Cloudflare Pages](https://kurosaki-portfolio.pages.dev/)。

## 已实现

- 全屏视频 Hero、主导航、手机菜单、播放/暂停控制。
- 个人简介、文字个人标识、微信与教学数据。
- 6 份赛事荣誉档案，包括 PNL 东莞站亚军合影、极限之地线下赛道全国八强及南区亚军的两场对局记录。火车地图战胜魔法披风和学员评价可单独筛选查看。
- 分类筛选、原图弹窗、Escape 关闭、键盘焦点管理。
- 4 项个人优势与教学流程。
- 按把复盘、单节教学、四节与八节套餐，以及三档段位私教。价格、计费单位和赠送权益统一维护在 `src/coachingCatalog.js`。
- 全屏联系页、微信复制与提示。
- 手机适配、减少动态效果偏好、基础页面描述。

## 素材与内容

个人资料来自黑崎的介绍，赛事与学员反馈配图由黑崎提供。微信 18678161572。

- `src/main.jsx`：个人资料、微信、荣誉、教学成果、页面组件。
- `src/style.css`：布局、颜色、字号、响应式样式。
- `public/assets/`：本地图片、背景视频和静态后备背景。
- `public/assets/tactical.webm`：本次制作的抽象战术背景视频，非真实比赛录像。

用户尚未提供个人肖像，因此个人介绍区域采用「黑崎」文字标识。后续可替换为人物照。游戏运营身份按用户说明展示，没有虚构运营项目或业绩。未将个别学员最快进步案例描述为普遍承诺。

替换视频：将真实集锦放入 `public/assets/`，在 Hero 的 `<source>` 中更新文件名和 MIME 类型；推荐无声、横屏、短循环视频。可一并更换 poster。

## 校验

已完成 Vite 生产构建和浏览器检查：1440px 桌面、390px 手机、图片加载、成果筛选、弹窗开关、微信复制、视频解码、移动导航和横向溢出。

`qa/` 是本机截图；`scripts/verify.cjs` 和 `scripts/make-motion.cjs` 使用当前机器的 Codex Playwright 依赖与 Chrome 路径，换电脑时需要修改这些开发辅助脚本路径。网站本身无此依赖。

## 下一步可补充

个人肖像或赛场人物照、内容账号链接、游戏运营项目案例，以及希望参考的网站或截图。

## 设计动效（2026-10-12）

- `src/usePortfolioMotion.js`：GSAP + ScrollTrigger。约 3.5 秒开场，品牌字标与幕布揭开，主标题位移、压缩归位；分区标题与卡片依次进入，桌面照片轻微滚动视差。滚轮、触摸、键盘或导航点击可跳过开场，不锁定滚动。
- `src/components/BorderGlow.jsx` / `.css`：根据用户提供的 React Bits 源码集成，使用暖橙、金色、暖白。仅应用于个人资料卡与六张成果卡，光效随鼠标靠近边缘增强。添加逐帧合并指针更新和动画卸载清理。
- `src/components/MotionTitle.jsx` / `src/motion.css`：文字遮罩与开场视觉层。
- 手机关闭图片视差，缩小位移；开启系统“减少动态效果”时跳过新加入的开场与滚动动画。原有视频默认自动播放保持不变。
- 深链接直接显示对应模块；筛选卡片后重新绑定动画并清理旧触发器。卡片点击、微信复制、课程咨询均保留。
- 可用 `node scripts/verify-motion.cjs` 复验开场、七张光效卡、滚动标题、筛选、深链接与移动布局（使用当前机器的 Chrome / Playwright 路径）。


## 性能优化

完整审查见 [PERFORMANCE-REVIEW.md](./PERFORMANCE-REVIEW.md)。视频按设备选择单个版本，离屏和后台暂停；完整时长保留。图片卡片使用响应式 WebP，学员长图仅弹窗加载原件。GSAP 初始化分批执行，清理开场监听并合并刷新。

- `src/useHeroVideo.js`：播放器生命周期。
- `src/motionScheduler.js`：动画初始化调度与刷新合并。
- `scripts/optimize-images.cjs`：生成 WebP 图片。
- `scripts/verify-performance.cjs`：性能相关行为验证。
- `scripts/audit-performance.cjs`：限速冷缓存前后采样。
- `source-assets/`：保留被替换的旧媒体，忽略发布与版本控制。
