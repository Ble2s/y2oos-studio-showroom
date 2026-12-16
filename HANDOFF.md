# HANDOFF.md - 项目开发进度与交接上下文

> 本文档用于记录 3D Xiaomi Vision GT / Hyper SUV / SU7 Ultra 动态壁纸项目的开发进度与核心架构上下文，方便您随时重新打开项目时快速恢复状态。

---

## 一、 项目目标与核心约束

1. **核心目标**：
   - 构建一款基于 **Three.js (ES Module)** 的高品质 3D 概念车动态壁纸，支持**浏览器本地预览**以及作为 **Lively Wallpaper** Windows 桌面动态壁纸运行。
2. **核心视觉约束**：
   - **背景风格**：保持现有纯白/浅灰无缝影棚背景（`#f2f4f8`）不变，采用无网格极简展厅风。
   - **车体反射**：通过专供环境贴图的高对比度黑白条灯反射（PMREM），使车体在浅色背景下依然具备清晰犀利的立体腰线与金属高光。
   - **灯光与运镜**：车头/车尾灯带具备强烈的自发光（Emission），底部 LIGHTS 按钮可多档调光；运镜状态机支持多机位切换、鼠标视差与丝滑的“有机多频呼吸感流动”。

---

## 二、 当前开发进度快照（截至阶段 61 - SU7 Ultra 终极版）

### 1. 多车型与资产扩展（Stage 41 ~ 56）
- **三车档案库（`src/carModel.js`）**：
  - 完整接入三款标杆车型：**Xiaomi Vision GT (`vision-gt`)**、**Xiaomi Hyper SUV (`hyper-suv`)**、**Xiaomi SU7 Ultra (`su7-ultra`)**。
  - 集成官方 **`DRACOLoader`** 几何压缩解码器（CDN 1.5.7），完美支持高精度压缩的 `.glb` 资产高效加载。
  - **深度显存回收（VRAM Deep Cleanup）**：每次切车或卸载旧模型时，递归遍历并安全释放几何体、各类 PBR 贴图纹理（`map`, `normalMap`, `roughnessMap`, `metalnessMap`, `aoMap`, `emissiveMap`, `clearcoatMap`, `envMap`）及材质资源，杜绝内存泄漏。

### 2. 材质工厂与免伤防火墙（Stage 40 ~ 58）
- **材质工厂（`src/materialFactory.js`）**：
  - **双重检查隔离架构**：对**材质名称**与**网格名称**进行双重过滤，建立最高优先级防火墙。
  - **绝对免伤白名单**：车牌（plate/number/licence）、Logo/徽标/商标（badge/emblem/logo/decal）、碳纤维复合材料（carbon/cf/weave/composite）、刹车卡钳与刹车盘（caliper/brake）、轮胎/橡胶（tire/tyre/rubber/wheel/rim）100% 独立保护，换车漆或调光时绝不被误染或覆盖。
  - **大灯玻璃外罩晶莹通透渲染**：将 `Light_Glass` 等外层大灯玻璃罩（glass/cover/lens/outer/shield）与内部发光灯带严格区分，配置物理光线透射（`transmission = 0.90`）、双面渲染（`DoubleSide`）与 `renderOrder = 10` 渲染排序，外罩晶莹剔透，内部灯光透过外罩清晰可见且独立受 STD / BOOST / DIM 档位调控。

### 3. 通用配色方案与独立色彩档案（Stage 47 ~ 60）
- **Per-Car 独立车漆档案（`customThemes`）**：
  - 三辆车各自拥有完全独立的 4 种车漆预设方案，胶囊栏统一采用通用款式标识（`ORIG`、`P-1`、`P-2`、`P-3`），摆脱了固定颜色名局限。
  - **Vision GT**：极致镜面反射与超低粗糙度（科幻超跑质感）。
  - **Hyper SUV**：标配赛博绿（Cyber Green）及专属高阶清漆（豪华旗舰质感）。
  - **SU7 Ultra**：标配陶瓷蓝（Ceramic Blue）及竞技红/碳黑方案（性能怪兽质感）。

### 4. 界面交互与 HOME 状态联动（Stage 42 ~ 55）
- **iOS 灵动岛风格线性 SVG 图标**：
  - 底部控制栏采用 Apple SF Symbols 风格线性内联 SVG 图标（`📷` 镜头、`🎨` 水滴、`💡` 太阳），最右侧为精致单字符 `H` 键帽按钮，极简克制、绝不折行。
- **HOME 状态机与左上角标题快捷归位**：
  - 引入 `viewState: 'home'`。点击左上角 `XIAOMI VISION GT STUDIO` 标题即可平滑运镜一键回正至基准视角（CAM 1: Overview），同时完全保留用户自由手动切换机位、车漆与灯光的自由度。

---

## 三、 下一步明确动作（下次打开项目第一步）

下次打开项目时，建议按以下顺序进行验证：

1. **启动本地预览服务**：
   ```bash
   cd D:\wallpapers\concept-car-wallpaper
   python -m http.server 8080
   ```
2. **浏览器访问**：`http://localhost:8080?v=61`
3. **验证核心特性**：
   - **三车丝滑切换**：点击底部 `GT` / `SUV` / `ULTRA` 按钮，确认即时、无缝切换与着色器预编译（无卡顿）。
   - **大灯外罩通透性**：切换到 `ULTRA` 或 `SUV`，确认 `Light_Glass` 大灯外罩呈现晶莹半透明玻璃质感，内部发光灯带清晰可见且可随 STD / BOOST / DIM 档位独立调光。
   - **车牌与 Logo 免伤**：测试 `ORIG`、`P-1`、`P-2`、`P-3` 车漆切换，确认车身换色流畅，而车牌、车标与轮胎保持原样不被误伤。
   - **标题快捷回正**：点击左上角工作室标题，确认相机平滑运镜回正至 CAM 1 总览态。
