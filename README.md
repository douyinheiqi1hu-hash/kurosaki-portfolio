# 黑崎 / KUROSAKI 个人作品集

个人官网位于 [kurosaki-portfolio.pages.dev](https://kurosaki-portfolio.pages.dev/)。[抖音视频库](https://kurosaki-portfolio.pages.dev/#videos) 可以直接分享。网站由 React、Vite、GSAP 和 Canvas 组成。

## 本机使用

安装 Node.js 22+ 后，在项目根目录运行 `pnpm install --frozen-lockfile`，再运行 `pnpm dev`。已安装依赖的电脑可以双击 `start-preview.cmd`，访问 http://127.0.0.1:5173/ 。`pnpm build` 生成静态站点 `dist/`。

## 黑崎出场

- `public/assets/focus.webp` 是黑崎黑橙无字原画。为保留眼镜与手指的接触点，画面坐标统一为 1920 × 1080。头像、手臂、外套与笔触的轮廓，扶镜、镜片扫光和呼吸节奏在 `src/entrance/portrait.js`。
- `src/entrance/scene.js` 合成镜头推进与拉远、墨线、橙光与碎片。Blender 工程在 `art/Kurosaki-Fracture.blend`，在文本编辑器运行内嵌的 `export_projection.py` 可以烘焙三维顶点的透视投影，导出的 `shards.json` 放到 `src/entrance/`。浏览器只插值关键帧，不依赖 Blender。
- `src/entrance/Entrance.jsx` 负责暂停、重播、离屏及后台暂停、减少动态效果偏好。静态原画可在动画不可用时展示。旧比赛媒体已退出发布目录。
- `src/usePortfolioMotion.js` 处理 GSAP 动效。相册和个人资料保留指针边缘光、图片放大、键盘及触屏操作。

## 增加视频

`src/videoCatalog.js` 是视频数据源。收录的是抖音号 977044658 的公开视频，按标题和封面整理为站内系列。新增作品需要手动更新，站内不读取登录态。完整版由抖音提供。

1. 将 4∶3 封面放进 `public/archive/`，推荐宽 720 像素的 WebP。若有 15 秒片头，在同一目录放同名 H.264 + AAC 的 MP4。预览仅在用户主动打开时加载。
2. 在 `videos` 数组开头添加一行。字段依次为抖音视频 ID（用字符串保留全部数字）、文件名（不带扩展名）、分组键、短标题、集序、是否提供片头。单条作品的集序可填 `null`，没有片头可以省略最后一项。
3. 新系列添加到 `groups`，散片分类添加到 `tags`，常用别名可加入 `keywords`。视频库会自动统计数量并按集序生成选集。封面与原片不完全一致时，优先使用同题横版封面、赛事照或录屏画面。
4. 构建并复核视频 ID、视频顺序、封面、播放器和系列入口。增加作品后同步调整 `scripts/verify-archive.cjs` 的基准数量与测试数据。

## 原有内容

`src/main.jsx` 维护个人资料、联系方式、赛事荣誉及教学案例。学员原始评价长图只在打开时加载。课程价格、复盘时长和套餐权益位于 `src/coachingCatalog.js`。作品和课程使用原有深链接 `#work`、`#coaching`、`#basic-courses` 和 `#private-plans`。

## 验证

本机浏览器测试依赖 Chrome 和本机 Playwright，换电脑要调整脚本中的路径。启动本机预览服务后，在根目录运行以下命令。

```sh
node scripts/verify.cjs
node scripts/verify-motion.cjs
node scripts/verify-performance.cjs
node scripts/verify-archive.cjs
node scripts/verify-coaching.cjs
```

历史版本的性能记录保留在 `PERFORMANCE-REVIEW.md`。其中关于比赛视频、旧开场与传输量的基准只适用于当时的版本。
