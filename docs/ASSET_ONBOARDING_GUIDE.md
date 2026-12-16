# Y2OOS Studio — 3D 资产接入白皮书 (Asset Onboarding Guide)

> 本白皮书规范了 Y2OOS Studio 展厅中新增 3D 车辆资产（.glb）的标准处理流程、命名规范、Blender 预处理规范、配置注册方法及显存/性能验证方案。

---

## 一、 资产来源与授权评估 (Sourcing & Licensing)
1. **版权合规**：所有引入的车辆模型（如 Sketchfab、公开开源资产或自制模型）必须确认其开源协议或商用授权（如 CC-BY 4.0），严禁引入侵权或未经授权的专有商业模型。
2. **多边形预算**：单车面数（Polygon Count）建议控制在 **100k ~ 250k** 之间，过高会导致移动端掉帧或内存溢出（OOM）。
3. **贴图规格**：PBR 贴图（BaseColor, Normal, Roughness, Metalness）分辨率建议控制在 **2K 以内**（推荐 WebP 格式），禁用无谓的 4K/8K 贴图。

---

## 二、 Blender 预处理与模型瘦身规范 (Blender Preprocessing)
在导入 Three.js 前，必须在 Blender 中进行以下标准化预处理：
1. **清理冗余网格**：删除车底不可见的隐藏螺丝、悬挂内构、车标内部重叠面及多余的碰撞体。
2. **中心点与地面基准对齐**：
   - 将车辆几何体的底部最低点精确对齐至世界坐标原点 Z 平面（`min.y = 0`）。
   - 将车辆几何中心对齐至世界原点 `(0, 0, 0)`。
3. **统一朝向标准**：
   - 规定车头朝向 **+Y 或正前方**（依据现有展厅相机 Rig 规范保持一致）。
4. **命名规范与分层**：
   - **玻璃/透光外罩**：材质名或网格名需包含 `glass`、`cover`、`lens` 或 `transparent`（触发材质工厂晶莹透亮与 transmission 透射）。
   - **发光灯带/灯管**：材质名或网格名需包含 `strip`、`led`、`emissive` 或 `glow`（触发车灯动态发光及三档调光）。
   - **免伤保护部件**：车牌、车标、碳纤维、轮毂、轮胎、卡钳需包含 `plate`, `logo`, `carbon`, `tire`, `caliper` 等关键字（触发免伤白名单，换车漆时不被误染）。

---

## 三、 导出与压缩标准 (Export & Draco Compression)
1. **导出格式**：glTF 2.0 二进制格式（`.glb`）。
2. **Draco 几何压缩**：在 Blender 导出 glTF 时务必勾选 **Draco Compression**（Compression Level 6+），大幅缩减文件体积（通常单车可压至 5MB ~ 15MB 之间）。

---

## 四、 `carCatalog.js` 配置注册模板 (Configuration Registry)
新增车辆时，只需将 `.glb` 放入 `assets/` 目录，并在 `src/config/carCatalog.js` 中注册配置：

```javascript
  'new-car-id': {
    name: 'Y2OOS Concept X',
    path: './assets/new_car.glb',
    scaleMultiplier: 4.6,           // 根据模型原始尺寸调整的自适应缩放系数
    defaultTheme: 'original',
    offset: new THREE.Vector3(0.8, 0, 0), // 场景中的空间摆放偏移
    lightKeywords: ['strip', 'led', 'emissive', 'glow', 'neon', 'laser'], // 发光关键字
    customThemes: {
      original: { name: 'Original Silver', color: new THREE.Color(0xd4d8df), metalness: 0.96, roughness: 0.08, clearcoat: 1.0, envMapIntensity: 2.8 },
      p1: { name: 'Midnight Black', color: new THREE.Color(0x111111), metalness: 0.94, roughness: 0.10, clearcoat: 1.0, envMapIntensity: 2.8 },
      p2: { name: 'Racing Red', color: new THREE.Color(0xd90429), metalness: 0.92, roughness: 0.11, clearcoat: 1.0, envMapIntensity: 2.7 },
      p3: { name: 'Electric Blue', color: new THREE.Color(0x0077b6), metalness: 0.90, roughness: 0.12, clearcoat: 1.0, envMapIntensity: 2.6 }
    }
  }
```

---

## 五、 多车型扩展验证方案 (Multi-Car Extension Validation Plan)
为确保引入新车后不破坏现有架构，需执行以下标准验证步骤：
1. **静态加载验证**：启动本地服务器，首屏直接加载该新车，检查是否有报错、加载进度条及 Draco 解码状态。
2. **VRAM 显存压力测试**：在 UI 中频繁循环切换车辆（例如：`GT` ➔ `NewCar` ➔ `SUV` ➔ `NewCar` ➔ `Ultra` 循环切换 10 次以上）。使用浏览器 Performance / Memory 工具观察内存与显存曲线，确认切车时旧模型被彻底 `dispose`，无显存泄漏。
3. **材质与灯光专项检查**：
   - 验证 4 种车漆切换时车标、碳纤维、轮胎是否免伤。
   - 验证 `STD` / `BOOST` / `DIM` 三档下，新车内部灯管是否正常发光，外层玻璃是否保持通透。
4. **相机状态机与响应式 UI 验证**：验证新车加载后，点击机位 1~4 及手机/平板窄屏横竖屏交互是否一切正常。
