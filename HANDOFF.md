# HANDOFF.md — Y2OOS Studio 开发进度与交接上下文

> 本文档记录了 Y2OOS Studio 3D 虚拟展厅与交互实验场的最新开发进度（截至 **Stage 75**），方便您随时恢复状态并随时准备进行公网发布。

---

## 一、 项目演进总结（从原型到 Y2OOS Studio）
- **核心定位**：已成功将单一的动态壁纸原型演进为 **Y2OOS Studio** —— 一个中立、模块化、配置驱动、可持续扩展的线上 3D 多车超跑数字展厅与交互实验场。
- **现阶段版本**：**Stage 75 (v75) - Local GLB Inspector & Responsive UI**。

---

## 二、 核心功能与技术亮点（截至 Stage 75）

1. **7 车超跑矩阵与配置驱动架构**：
   - 完整支持 7 辆标杆超跑（Concept Vision GT、Lamborghini Revuelto、Audi R8、Bugatti Tourbillon、Ferrari Roma、Pagani Zonda、Koenigsegg Gemera）。
   - 统一品牌与型号命名规范（`brand · model`），并在左下角与右侧 Info Drawer 完美联动。
2. **本地 `.glb/.gltf` 拖拽巡检器（`src/localLoader.js`）**：
   - 允许用户将任意本地 3D 模型直接拖入浏览器视口进行实时检视。
   - **严格大小阈值防护**：`<20MB` 直通、`20–50MB` 提示、`>50MB` 拦截劝退，防止浏览器崩溃/OOM。
   - **自动包围盒归一化与贴地适配**：基于 `THREE.Box3` 自动计算尺寸、缩放居中并对齐地面 (`Y = 0`)。
   - **多边形统计**：实时统计并展示导入模型的顶点数（Vertices）与三角面数（Triangles）。
   - **安全生命周期隔离与显存释放**：支持一键“Return to Showroom”，完整释放自定义模型几何体、材质、贴图以及 `URL.revokeObjectURL()`，杜绝内存泄漏。
3. **全端自适应响应式 UI（Cross-Device UI Adaptability）**：
   - 右侧 Info Drawer / 检视面板完美适配桌面端、平板端及移动端（竖屏时自动转化为底部悬浮折叠卡片，横屏矮视口自动滚动适配），绝不超出视口或遮挡 3D 画布。
4. **相机 2（Front 3/4）黄金构图优化**：
   - 优化斜侧面视角距离与取景中心，确保长车头车型（如 Gemera、Tourbillon）车头完整展示、无任何裁切。

---

## 三、 归档规范文档一览
- **`Y2OOS_MASTER_BLUEPRINT.md`**：项目核心总纲与战略蓝图。
- **`Y2OOS_STUDIO_CHARTER.md`**：系统设计与分步执行计划。
- **`STAGE_75_SUMMARY.md`**：Stage 75 阶段总结与演进复盘。
- **`docs/ASSET_ONBOARDING_GUIDE.md`**：3D 资产接入白皮书（Blender 瘦身、朝向、免伤/透光命名规范、Draco 压缩）。
- **`docs/WALLPAPER_API.md`**：Wallpaper API 与宿主集成接口规范（含 `window.Y2OOSWallpaper` 统一命名与别名）。
- **`docs/STATIC_DEPLOYMENT_GUIDE.md`**：公网静态部署指南（Vercel / Netlify / Cloudflare Pages）。

---

## 四、 远程同步指南
当前已在本地完成所有代码开发、UI 自适应与测试验证。可随时执行以下 Git 命令推送至远程仓库：
```bash
git push origin feature/local-inspection
# 或合并至 main 分支后推送
```
