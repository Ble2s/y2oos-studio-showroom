# Y2OOS Studio — 从 v0 到 v75 版本演进叙事与工程手册 (Project Playbook)

> **文档版本**：v0 to v75 Playbook  
> **归档日期**：2026-12-17  
> **适用范围**：3D Web 交互项目复用、资产管线管理、架构演进与排障指南  

---

## 一、 完整过程叙事（从 v0 到 v70+ 迭代历程）

### 1. 起步设想与 v0 原型阶段
- **最初设想**：打破传统的 2D 静态壁纸局限，打造一个基于 WebGL/Three.js 的沉浸式 3D 汽车展示空间。
- **技术选型**：抛弃沉重的重型框架，采用浏览器原生的 **ES Modules + `<script type="importmap">` + CDN 引入 Three.js (r160)**，实现零编译打包、秒级启动的轻量级架构。
- **初始架构**：单车模型（Xiaomi Vision GT）、基础工作室环境光、简单的相机轨道控制器。

### 2. 多车与交互扩展（v20 - v50 阶段）
- **痛点**：随着车型增多（从 1 台到 3 台再到 5 台），代码中硬编码车型路径、材质替换和 UI 按钮导致维护困难。
- **架构升级（配置驱动）**：引入 **`src/config/carCatalog.js`**。将所有车辆的元数据（名称、`modelPath`、`scaleMultiplier`、`offset`、`customThemes`、`lightKeywords`）收敛至统一注册表。
- **动态切车与显存释放**：实现 `loadCarModel` 与深度 `disposeCarModel()` 管线。切车时销毁旧模型几何体、材质与纹理，彻底根除 WebGL 显存泄漏隐患。

### 3. UI 交互分层、灯光与相机打磨（v60 - v74 阶段）
- **UI 布局重构**：为避免随着车型增加导致菜单拥挤，将界面拆分为**顶部悬浮车型滚动栏（`#car-selector-dock`）**与**底部高频操作栏（`#hud-dock`）**。
- **车灯两档纯白光与泛光终极修复**：统一将发光网格绑定为物理标准 `MeshStandardMaterial`，实现 `ON`（高亮泛光，联动 Unreal Bloom）与 `DIM`（弱光暗态）的无限次双向切换。
- **相机状态机（FSM）**：建立 4 档相机机位预设（Overview, Front 3/4, Side, Rear）与有机呼吸微动，切车时自动平滑归位。

### 4. 7 车矩阵扩容与云端生产闭环（Stage 75）
- **7 车矩阵落地**：成功引入 Lamborghini Utopia (`Pagni.glb` / `Lamborghini.glb`) 与 Koenigsegg Jesko (`koenigsegg.glb`)，将超跑阵容扩充至 7 辆。
- **CI/CD 发布管线**：建立“本地 `localhost:8080` 验证 ➔ Git 结构化提交 ➔ GitHub 远程同步 ➔ Cloudflare Pages 全球 CDN 自动构建与部署”的工业级生产闭环。

---

## 二、 全流程工具链与衔接清单 (Toolkit & Pipeline Table)

| 工具 / 平台 / 技术栈 | 承担角色 / 定位 | 输入 (Input) | 输出 (Output) | 上下游衔接方式 |
| :--- | :--- | :--- | :--- | :--- |
| **Blender** | 3D 资产建模、优化与瘦身 | 原生高模资产 / CAD 模型 | `.glb` 优化二进制超跑模型 | 资产输出至 `./assets/` 供前端加载 |
| **Three.js (r160) / WebGL** | 3D 渲染核心引擎 | 几何体、材质、灯光、环境贴图 | 实时硬件加速的 PBR 3D 画面 | 通过 `src/main.js` 与 `carModel.js` 驱动 |
| **Python HTTP Server / Localhost** | 本地静态服务器与验证环境 | 本地代码与 `assets/*.glb` 资产 | `http://localhost:8080` 浏览器实时预览 | 开发阶段的本地实时视觉验收工具 |
| **Git / GitHub** | 版本控制与协同仓库 | 本地代码修改与二进制资产 | 远程托管仓库 (`origin main`) | 承接本地迭代与云端托管的桥梁 |
| **Cloudflare Pages** | 全球边缘 CDN 静态托管与 CI/CD | GitHub 仓库最新提交 (Commit) | `*.pages.dev` 国际公网访问链接 | 自动拉取、构建并分发至全球 CDN 节点 |

---

## 三、 问题排查与技术迁移思路表 (Troubleshooting & Pivot Playbook Table)

| 遇到的现象 / 关键卡点 | 当时的判断依据 | 可复用的解决套路 (Playbook) |
| :--- | :--- | :--- |
| **Vercel 账号恢复审核延迟** | 生产环境发布受阻，需要迅速找到备用方案保证业务连续性 | **果断多云切换（Pivot）**：评估并迅速迁移至同样免费、高性能且与 GitHub 无缝集成的 Cloudflare Pages，实现 10 分钟平滑迁移。 |
| **大体积 3D 模型文件（大于 25MB）加载与传输压力** | 浏览器显存开销增大，Git 仓库体积膨胀，移动端加载慢 | **资产轻量化与分级管控**：使用 Draco 压缩或 Blender 减面，将单车 `.glb` 严格控制在 10MB~15MB 级别，兼顾画质与传输效率。 |
| **多车扩容后的 UI 挤压与折行混乱** | 随着车款增加，固定宽度的菜单栏无法在手机和平板上完整展示 | **UI 交互分层（UI Layering & Flex Scroll）**：将车选栏独立为顶部弹性横向滚动 Dock (`overflow-x: auto`)，与底部操作栏物理隔离。 |
| **车灯高亮/泛光在切车或反复切换时失效** | 材质类型不统一（部分为 MeshBasicMaterial 或颜色属性丢失） | **标准物理化改造（Standard PBR Binding）**：强制统一采用 `MeshStandardMaterial` 并绑定显式 `emissive` 与自发光强度控制。 |
| **切车时内存/显存持续上升（WebGL Memory Leak）** | 频繁切车后浏览器标签页卡顿甚至崩溃 | **深层释放管线（Deep Disposal Pipeline）**：在 `carModel.js` 中实现递归遍历，对 `geometry`、`material` 以及纹理贴图执行显式 `dispose()`。 |
