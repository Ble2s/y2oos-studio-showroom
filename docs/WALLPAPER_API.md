# Y2OOS Studio — Wallpaper API & Integration Specification

> 本文档规范了 Y2OOS Studio 作为 Windows 桌面动态壁纸（如 Lively Wallpaper）或嵌入式 Web 组件运行时的宿主集成接口、分辨率自适应机制及全局 JavaScript API。

---

## 一、 宿主环境兼容性 (Host Compatibility)
1. **相对路径原则**：所有静态资源（资产 `.glb`、样式表、脚本）均采用相对路径（`./`），支持部署于任意子路径（Sub-path）或本地离线运行。
2. **硬件加速**：启用 `WebGLRenderer` 高性能偏好（`powerPreference: 'high-performance'`），支持 ACES Filmic 电影级色调映射。

---

## 二、 后台隐藏与节能优化 (Background Power-Saving)
- **Visibility API 自动休眠**：
  - 当页面切换到后台标签页、被其他窗口完全覆盖、或桌面壁纸被全屏应用遮挡时（触发 `visibilitychange` 事件），渲染循环将自动暂停（`isPaused = true`），将 GPU/CPU 占用降至绝对零度（0%）。
  - 当页面重新可见时，时钟与渲染循环自动无缝恢复，无任何跳帧或卡顿。

---

## 三、 全局控制接口 (`window.Y2OOSWallpaper`)
展厅在全局 `window` 对象上暴露了标准的控制 API，供宿主环境、调试面板或自动化脚本调用：

```javascript
window.Y2OOSWallpaper = {
  // 设置视角状态：'home' (总览回正)
  setViewState: (stateId) => { ... },
  
  // 一键回正至总览视角
  goHome: () => { ... },
  
  // 切换车型：'vision-gt' | 'lamborghini' | 'audi-r8' | 'bugatti' | 'ferrari'
  setCar: (carId) => { ... },
  
  // 切换相机机位：1 (Overview), 2 (Front 3/4), 3 (Side), 4 (Rear)
  goToPreset: (key) => { ... },
  
  // 切换至下一机位
  nextPreset: () => { ... },
  
  // 切换至上一机位
  prevPreset: () => { ... },
  
  // 开启/停止自动有机巡航
  startAutoTour: () => { ... },
  stopAutoTour: () => { ... },
  
  // 切换车漆主题：'original' | 'p1' | 'p2' | 'p3'
  setTheme: (themeId) => { ... },
  
  // 切换车灯档位：'dim' | 'normal' (STD) | 'boost'
  setLighting: (mode) => { ... },
  
  // 获取当前展厅状态对象
  getState: () => { return { car, preset, theme, lighting, isAutoTour, isHudVisible, viewState }; }
};
```
