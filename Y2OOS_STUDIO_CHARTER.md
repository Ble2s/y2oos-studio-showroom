# Y2OOS Studio — 系统设计与分步执行计划 (System Design & Execution Charter)

> 本文档是 Y2OOS Studio 3D 虚拟展厅与交互实验场的最高系统设计规范与分步执行指南。

---

## 一、 现状评估与风险盘点 (Current Status & Risk Assessment)

### 1. 已全面跑通的核心模块
- **中立架构与配置驱动**：车型元数据与车漆主题已解耦至 `src/config/carCatalog.js`。
- **核心 3D 渲染与材质工厂**：免伤防火墙（车牌、Logo、碳纤维、卡钳、轮胎）与玻璃高光透射、抗灰色遮罩优化已100%跑通。
- **显存生命周期治理**：切车时递归释放几何体、材质与全通道纹理（VRAM 深度回收），杜绝内存泄漏。
- **相机状态机与运镜**：有限状态机（FSM）支持多机位预设、有机呼吸微动、切车视角自动归位。
- **多端响应式 UI**：底部胶囊栏单行紧凑、触控横向滚动、横屏矮视口适配及安全区留白。
- **电影级后期泛光**：集成 EffectComposer 与 UnrealBloomPass，实现 BOOST 模式高光辐射。

### 2. 潜在耦合与技术风险
- **材质命名强依赖性**：当前免伤与车灯识别依赖于标准化的 Mesh/Material 名称关键词（如 `glass`, `cover`, `strip`）。若接入外部命名不规范的模型，可能导致部分结构被误伤。
- **大文件加载带宽与首屏体验**：随着未来车型增多，`.glb` 文件体积若缺乏严格控制，可能带来首屏加载延迟。

### 3. 未来接入外部/扫描/高模车模的四大陷阱 (Pitfalls)
1. **高面数与冗余内构**：外部高模常包含百万级多边形、隐藏座椅螺丝、复杂内饰，直接导入导致移动端直接 OOM 崩溃或严重掉帧。
2. **碎片化命名与混名**：玻璃、灯带、外壳共用材质名，导致材质工厂无法正确识别透光外罩或发光灯管。
3. **贴图过大与非标准格式**：超大 4K/8K PBR 贴图瞬间吞噬移动端显存。
4. **版权合规风险**：未明确授权的商业车模可能引发版权纠纷。

---

## 二、 清晰架构与新车接入工作流 (Architecture & Onboarding Workflow)

### 1. 目录结构与模块职责
```text
y2oos-studio-showroom/
├── assets/                  # 3D 资产目录 (.glb 模型)
├── docs/                    # API 与架构文档
├── src/
│   ├── config/              # 配置驱动层 (carCatalog.js)
│   ├── cameraRig.js         # 相机状态机与运镜层
│   ├── carModel.js          # 配置驱动加载器与 VRAM 回收器
│   ├── materialFactory.js   # 材质工厂与免伤防火墙
│   ├── studioEnvironment.js # 影棚环境、灯光与 PMREM 条灯
│   └── main.js              # 主管线、后期 Composer 与交互总控
├── index.html               # 入口与 Import Map
└── style.css                # 响应式 UI 与毛玻璃样式
```

### 2. 新增一辆车模的标准接入工作流 (Standard Car Onboarding Workflow)
1. **第一步：授权核查与预处理（Blender 瘦身）**
   - 检查模型授权；清理内部不可见冗余网格、减面控制在 100k~250k 面以内。
   - 统一车头朝向（+Y 或 -Z 视具体标准）、地面中心对齐基准（`min.y = 0`）。
   - 规范命名：车灯发光部位命名带 `strip` / `led`，玻璃罩命名带 `glass` / `cover`。
2. **第二步：导出与压缩（Draco Compression）**
   - 导出 `.glb` 格式，启用 Draco 几何压缩，贴图控制在 2K 以内并转换为 WebP。
3. **第三步：配置注册（`carCatalog.js`）**
   - 在 `src/config/carCatalog.js` 中添加新车配置项：
     ```javascript
     'new-car-id': {
       name: 'New Car Model',
       path: './assets/new_car.glb',
       scaleMultiplier: 4.6,
       defaultTheme: 'original',
       offset: new THREE.Vector3(0.8, 0, 0),
       lightKeywords: ['strip', 'led', 'emissive'],
       customThemes: { ... }
     }
     ```
4. **第四步：联调与显存复盘**
   - 启动本地服务（`python -m http.server 8080`），实测首屏加载速度、切车显存回收、车漆切换及三档车灯表现。

---

## 三、 分步行动计划与复盘检查点 (Phased Action Plan & Checkpoints)

### 阶段一：当前底座稳固与版本收敛（Current Mandatory）
- **任务**：跑通当前 Stage 66 全功能验证，确保桌面与移动端无回归 Bug。
- **复盘检查点**：三车切换无显存残留、大灯透光正常、Boost 泛光克制高级、手机单行滚动流畅。

### 阶段二：多车扩展机制实测与资产规范化（Next Phase）
- **任务**：编写《Y2OOS 资产接入白皮书》，并尝试引入或模拟接入一台测试车模，验证配置驱动的零代码扩展能力。
- **复盘检查点**：新车接入是否只需改动 `carCatalog.js`？内存回收是否正常？

### 阶段三：进阶交互、状态联动与微调（Future Expansion）
- **任务**：根据实际产品反馈，评估是否引入轻量级浮游微尘氛围粒子或车门/内饰特写状态机联动。
- **复盘检查点**：在维持 60 FPS 满帧前提下的视觉沉浸感提升度。
