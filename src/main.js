/**
 * 主逻辑入口 - 阶段 41 多车型动态切换与深度显存释放管线版
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { CameraRig } from './cameraRig.js';
import { loadCarModel, disposeCarModel, carCatalog } from './carModel.js';
import { loadLocalCarModel, disposeLocalModel } from './localLoader.js';
import { setupStudioEnvironment } from './studioEnvironment.js';

class App {
  constructor() {
    this.container = document.getElementById('webgl-container');
    this.clock = new THREE.Clock();

    this.targetFPS = 60;
    this.frameInterval = 1000 / this.targetFPS;
    this.lastFrameTime = performance.now();
    this.isPaused = false;

    // 闲置自动巡航计时相关
    this.inactivityTimer = 0;
    this.inactivityThreshold = 12.0; // 12 秒无操作自动启动巡航
    this.isUserActive = true;

    // 显存加载竞态控制 Token
    this.loadToken = 0;
    this.carGroup = null;
    this.localCarGroup = null;

    // 当前状态记录（供 getState API 使用）
    this.currentState = {
      car: 'vision-gt',
      preset: 1,
      theme: 'original',
      lighting: 'on',
      isAutoTour: false,
      isHudVisible: true,
      viewState: 'home'
    };

    this._initScene();
    this._initCamera();
    this._initRenderer();
    this._initStudioEnvironment();
    this._initCarModel('vision-gt');
    this._updateCarInfoDrawer('vision-gt');
    this._initCameraRig();
    this._initHUDControls();
    this._initDragAndDropInspector();
    this._initEvents();
    this._initGlobalAPI();

    this._start();
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf2f4f8);
    this.scene.fog = new THREE.FogExp2(0xf2f4f8, 0.025);
  }

  _initCamera() {
    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(42, aspect, 0.1, 1000);
    this.camera.position.set(4.8, 2.2, 5.5);
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      stencil: false,
      depth: true
    });

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.20;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.container.appendChild(this.renderer.domElement);
  }

  _initStudioEnvironment() {
    this.studio = setupStudioEnvironment(this.scene, this.renderer);
  }

  _initCarModel(carId) {
    this.loadToken++;
    const currentToken = this.loadToken;

    this.carGroup = loadCarModel(this.scene, this.renderer, this.camera, carId, currentToken, (status, loadedCarId, group) => {
      if (currentToken !== this.loadToken) {
        // 竞态保护：如果有更新的加载请求发出，废弃当前回调
        if (group && typeof group.disposeModel === 'function') {
          group.disposeModel();
        }
        return;
      }
      console.log(`[App] Car asset status for [${loadedCarId}]: ${status}`);
      // 应用当前已选的车漆主题与车灯模式
      if (group) {
        if (typeof group.setTheme === 'function') {
          group.setTheme(this.currentState.theme);
        }
        if (typeof group.setLightingMode === 'function') {
          group.setLightingMode(this.currentState.lighting);
        }
      }
    });
  }

  _updateCarInfoDrawer(carId) {
    const config = carCatalog[carId];
    if (!config) return;

    // 1. 更新底部状态显示: brand · model
    const statusText = document.getElementById('car-status-text');
    if (statusText) {
      statusText.textContent = `${config.brand} · ${config.model}`.toUpperCase();
    }

    // 2. 更新右侧信息抽屉 (Info Drawer)
    const brandEl = document.getElementById('drawer-brand');
    const modelEl = document.getElementById('drawer-model');
    const subtitleEl = document.getElementById('drawer-subtitle');
    const hpEl = document.getElementById('spec-hp');
    const speedEl = document.getElementById('spec-speed');
    const accelEl = document.getElementById('spec-accel');
    const engineEl = document.getElementById('spec-engine');
    const descEl = document.getElementById('drawer-desc');

    if (brandEl) brandEl.textContent = config.brand.toUpperCase();
    if (modelEl) modelEl.textContent = config.model;
    if (subtitleEl) subtitleEl.textContent = config.subtitle || '';
    if (hpEl) hpEl.textContent = config.specs?.hp || '-';
    if (speedEl) speedEl.textContent = config.specs?.topSpeed || '-';
    if (accelEl) accelEl.textContent = config.specs?.accel || '-';
    if (engineEl) engineEl.textContent = config.specs?.engine || '-';
    if (descEl) descEl.textContent = config.description || '';
  }

  switchCar(carId) {
    if (!carCatalog[carId]) return;
    if (this.currentState.car === carId && this.carGroup) return;

    console.log(`[App] Switching car from "${this.currentState.car}" to "${carId}"...`);

    // 如果当前有本地检视模型，先清除
    if (this.localCarGroup) {
      disposeLocalModel(this.localCarGroup);
      this.localCarGroup = null;
      const showroomSpecs = document.getElementById('showroom-specs-container');
      const inspectSpecs = document.getElementById('inspection-specs-container');
      if (showroomSpecs) showroomSpecs.style.display = 'block';
      if (inspectSpecs) inspectSpecs.style.display = 'none';
    }

    // 1. 深度显存回收旧车型
    if (this.carGroup) {
      if (typeof this.carGroup.disposeModel === 'function') {
        this.carGroup.disposeModel();
      } else {
        disposeCarModel(this.carGroup);
      }
      this.carGroup = null;
    }

    this.currentState.car = carId;
    this._updateCarInfoDrawer(carId);

    // 2. 异步加载新车型
    this._initCarModel(carId);
  }

  _initDragAndDropInspector() {
    const overlay = document.getElementById('drag-drop-overlay');
    let dragCounter = 0;

    window.addEventListener('dragenter', (e) => {
      e.preventDefault();
      dragCounter++;
      if (overlay) overlay.classList.add('active');
    });

    window.addEventListener('dragleave', (e) => {
      e.preventDefault();
      dragCounter--;
      if (dragCounter <= 0 && overlay) {
        overlay.classList.remove('active');
      }
    });

    window.addEventListener('dragover', (e) => {
      e.preventDefault();
    });

    window.addEventListener('drop', (e) => {
      e.preventDefault();
      dragCounter = 0;
      if (overlay) overlay.classList.remove('active');

      const files = e.dataTransfer.files;
      if (!files || files.length === 0) return;

      const file = files[0];
      if (!file.name.toLowerCase().endsWith('.glb') && !file.name.toLowerCase().endsWith('.gltf')) {
        alert('Please drop a valid .glb or .gltf 3D model file.');
        return;
      }

      const sizeMb = file.size / (1024 * 1024);

      if (sizeMb > 50) {
        alert(`File size (${sizeMb.toFixed(1)} MB) exceeds the 50 MB safety limit. To prevent browser crash or OOM, please optimize and compress the model using Draco in Blender.`);
        return;
      }

      if (sizeMb > 20) {
        const proceed = confirm(`Large file detected (${sizeMb.toFixed(1)} MB). Loading may take a few seconds and consume high memory. Proceed with inspection?`);
        if (!proceed) return;
      }

      this.loadLocalModel(file);
    });
  }

  loadLocalModel(file) {
    console.log(`[LocalInspector] Loading local file: ${file.name} (${(file.size / (1024*1024)).toFixed(2)} MB)`);

    if (this.carGroup) {
      if (typeof this.carGroup.disposeModel === 'function') {
        this.carGroup.disposeModel();
      } else {
        disposeCarModel(this.carGroup);
      }
      this.carGroup = null;
    }
    if (this.localCarGroup) {
      disposeLocalModel(this.localCarGroup);
      this.localCarGroup = null;
    }

    this.localCarGroup = loadLocalCarModel(this.scene, this.renderer, this.camera, file, (status, data, group) => {
      if (status === 'success') {
        console.log('[LocalInspector] Local model loaded successfully:', data);
        this._updateInspectionUI(data);
      } else if (status === 'error') {
        alert(`Failed to load 3D model: ${data.message || data}`);
        this.returnToShowroom();
      }
    });
  }

  _updateInspectionUI(stats) {
    const showroomSpecs = document.getElementById('showroom-specs-container');
    const inspectSpecs = document.getElementById('inspection-specs-container');
    if (showroomSpecs) showroomSpecs.style.display = 'none';
    if (inspectSpecs) inspectSpecs.style.display = 'block';

    const brandEl = document.getElementById('drawer-brand');
    const modelEl = document.getElementById('drawer-model');
    const subtitleEl = document.getElementById('drawer-subtitle');
    const sizeEl = document.getElementById('inspect-size');
    const vertsEl = document.getElementById('inspect-verts');
    const trisEl = document.getElementById('inspect-tris');
    const statusText = document.getElementById('car-status-text');

    if (brandEl) brandEl.textContent = 'LOCAL INSPECT';
    if (modelEl) modelEl.textContent = stats.name;
    if (subtitleEl) subtitleEl.textContent = 'Custom Drag-and-Drop GLB';
    if (sizeEl) sizeEl.textContent = `${stats.sizeMb} MB`;
    if (vertsEl) vertsEl.textContent = stats.vertices;
    if (trisEl) trisEl.textContent = stats.triangles;
    if (statusText) statusText.textContent = `INSPECT · ${stats.name}`.toUpperCase();

    document.querySelectorAll('.car-btn').forEach(b => b.classList.remove('active'));
  }

  returnToShowroom() {
    console.log('[LocalInspector] Returning to showroom...');
    if (this.localCarGroup) {
      disposeLocalModel(this.localCarGroup);
      this.localCarGroup = null;
    }

    const showroomSpecs = document.getElementById('showroom-specs-container');
    const inspectSpecs = document.getElementById('inspection-specs-container');
    if (showroomSpecs) showroomSpecs.style.display = 'block';
    if (inspectSpecs) inspectSpecs.style.display = 'none';

    this.currentState.car = 'vision-gt';
    this._initCarModel('vision-gt');
    this._updateCarInfoDrawer('vision-gt');

    const gtBtn = document.querySelector('.car-btn[data-car="vision-gt"]');
    if (gtBtn) {
      document.querySelectorAll('.car-btn').forEach(b => b.classList.remove('active'));
      gtBtn.classList.add('active');
    }
  }

  _initCameraRig() {
    this.cameraRig = new CameraRig(this.camera, this.renderer.domElement, this.renderer);

    // 绑定机位变更回调，确保无论是手动切镜、API调用还是自动巡航，UI 按钮高亮与状态同步
    const camButtons = document.querySelectorAll('.dock-btn[data-preset]');
    this.cameraRig.setOnPresetChange((presetKey) => {
      this.currentState.preset = Number(presetKey);
      camButtons.forEach(b => {
        b.classList.toggle('active', b.dataset.preset === String(presetKey));
      });
    });
  }

  _initHUDControls() {
    const carButtons = document.querySelectorAll('.dock-btn[data-car]');
    const camButtons = document.querySelectorAll('.dock-btn[data-preset]');
    const themeButtons = document.querySelectorAll('.theme-btn');
    const lightButtons = document.querySelectorAll('.light-btn');
    const toggleHudBtn = document.getElementById('toggle-hud-btn');
    const restorePillBtn = document.getElementById('hud-restore-pill');
    const hudOverlay = document.getElementById('hud-overlay');
    
    // 用户产生任意交互时的统一重置函数
    const handleUserInteraction = () => {
      this.inactivityTimer = 0;
      if (this.cameraRig && this.cameraRig.isAutoTourActive) {
        this.cameraRig.stopAutoTour();
        this.currentState.isAutoTour = false;
      }
    };

    carButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        handleUserInteraction();
        const carId = e.currentTarget.dataset.car;
        if (carId !== this.currentState.car) {
          this.switchCar(carId);
          carButtons.forEach(b => b.classList.remove('active'));
          e.currentTarget.classList.add('active');
        }
      });
    });

    camButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        handleUserInteraction();
        const presetKey = e.currentTarget.dataset.preset;
        this.cameraRig.switchToPreset(presetKey, this.clock.getElapsedTime());

        camButtons.forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
      });
    });

    themeButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        handleUserInteraction();
        const themeId = e.currentTarget.dataset.theme;
        if (this.carGroup && this.carGroup.setTheme) {
          this.carGroup.setTheme(themeId);
        }
        this.currentState.theme = themeId;

        themeButtons.forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
      });
    });

    lightButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        handleUserInteraction();
        const lightMode = e.currentTarget.dataset.light;
        if (this.carGroup && this.carGroup.setLightingMode) {
          this.carGroup.setLightingMode(lightMode);
        }
        this.currentState.lighting = lightMode;

        lightButtons.forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
      });
    });

    const toggleHud = () => {
      handleUserInteraction();
      const isHidden = hudOverlay.classList.toggle('hidden-hud');
      this.currentState.isHudVisible = !isHidden;
    };

    toggleHudBtn.addEventListener('click', toggleHud);
    if (restorePillBtn) {
      restorePillBtn.addEventListener('click', toggleHud);
    }

    const drawerToggleBtn = document.getElementById('drawer-toggle-btn');
    const infoDrawer = document.getElementById('car-info-drawer');
    if (drawerToggleBtn && infoDrawer) {
      drawerToggleBtn.addEventListener('click', () => {
        handleUserInteraction();
        infoDrawer.classList.toggle('drawer-collapsed');
      });
    }

    const returnBtn = document.getElementById('return-showroom-btn');
    if (returnBtn) {
      returnBtn.addEventListener('click', () => {
        handleUserInteraction();
        this.returnToShowroom();
      });
    }

    window.addEventListener('keydown', (e) => {
      handleUserInteraction();
      if (['1', '2', '3', '4'].includes(e.key)) {
        this.cameraRig.switchToPreset(e.key, this.clock.getElapsedTime());
        camButtons.forEach(b => {
          b.classList.toggle('active', b.dataset.preset === e.key);
        });
      } else if (e.key.toLowerCase() === 'h') {
        toggleHud();
      }
    });

    const hudHeader = document.querySelector('.hud-header');
    if (hudHeader) {
      hudHeader.style.cursor = 'pointer';
      hudHeader.addEventListener('click', () => {
        handleUserInteraction();
        if (window.Y2OOSWallpaper && window.Y2OOSWallpaper.goHome) {
          window.Y2OOSWallpaper.goHome();
        }
      });
    }

    // 鼠标/触屏点击空白画布交互
    this.container.addEventListener('pointerdown', (e) => {
      handleUserInteraction();
    });
  }

  _initEvents() {
    this._onResize = this._onResize.bind(this);
    window.addEventListener('resize', this._onResize);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.isPaused = true;
        this.clock.stop();
      } else {
        this.isPaused = false;
        this.clock.start();
        this.clock.getDelta();
        this.lastFrameTime = performance.now();
        this.inactivityTimer = 0;
      }
    });
  }

  /**
   * 暴露全局壁纸控制接口 (window.Y2OOSWallpaper)
   */
  _initGlobalAPI() {
    window.Y2OOSWallpaper = {
      setViewState: (stateId) => {
        this.currentState.viewState = stateId;
        if (stateId === 'home') {
          if (this.cameraRig) {
            this.cameraRig.switchToPreset(1, this.clock.getElapsedTime());
            this.inactivityTimer = 0;
            if (this.cameraRig.isAutoTourActive) {
              this.cameraRig.stopAutoTour();
              this.currentState.isAutoTour = false;
            }
          }
        }
        console.log(`[XiaomiWallpaper] ViewState changed to: ${stateId}`);
      },
      goHome: () => {
        window.Y2OOSWallpaper.setViewState('home');
      },
      setCar: (carId) => {
        if (carCatalog[carId]) {
          this.switchCar(carId);
          const btn = document.querySelector(`.car-btn[data-car="${carId}"]`);
          if (btn) {
            document.querySelectorAll('.car-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
          }
        }
      },
      goToPreset: (key) => {
        if (this.cameraRig) {
          this.cameraRig.switchToPreset(key, this.clock.getElapsedTime());
          this.inactivityTimer = 0;
          if (this.cameraRig.isAutoTourActive) {
            this.cameraRig.stopAutoTour();
            this.currentState.isAutoTour = false;
          }
        }
      },
      nextPreset: () => {
        if (this.cameraRig) {
          this.cameraRig.nextPreset(this.clock.getElapsedTime());
          this.inactivityTimer = 0;
          if (this.cameraRig.isAutoTourActive) {
            this.cameraRig.stopAutoTour();
            this.currentState.isAutoTour = false;
          }
        }
      },
      prevPreset: () => {
        if (this.cameraRig) {
          this.cameraRig.prevPreset(this.clock.getElapsedTime());
          this.inactivityTimer = 0;
          if (this.cameraRig.isAutoTourActive) {
            this.cameraRig.stopAutoTour();
            this.currentState.isAutoTour = false;
          }
        }
      },
      startAutoTour: () => {
        if (this.cameraRig) {
          this.cameraRig.startAutoTour();
          this.currentState.isAutoTour = true;
        }
      },
      stopAutoTour: () => {
        if (this.cameraRig) {
          this.cameraRig.stopAutoTour();
          this.currentState.isAutoTour = false;
        }
      },
      setTheme: (themeId) => {
        if (this.carGroup && this.carGroup.setTheme) {
          this.carGroup.setTheme(themeId);
          this.currentState.theme = themeId;
          const btn = document.querySelector(`.theme-btn[data-theme="${themeId}"]`);
          if (btn) {
            document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
          }
        }
      },
      setLighting: (mode) => {
        if (this.carGroup && this.carGroup.setLightingMode) {
          this.carGroup.setLightingMode(mode);
          this.currentState.lighting = mode;
          const btn = document.querySelector(`.light-btn[data-light="${mode}"]`);
          if (btn) {
            document.querySelectorAll('.light-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
          }
        }
      },
      getState: () => {
        return {
          ...this.currentState,
          isAutoTour: this.cameraRig ? this.cameraRig.isAutoTourActive : false
        };
      }
    };
    console.log('[Y2OOSWallpaper] Global API initialized on window.Y2OOSWallpaper');
    window.XiaomiWallpaper = window.Y2OOSWallpaper;
  }

  _onResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    if (this.cameraRig) {
      this.cameraRig.updateAspect(width, height);
    }
  }

  _start() {
    this.renderer.setAnimationLoop(() => {
      if (this.isPaused) return;

      const now = performance.now();
      const elapsedSinceLastFrame = now - this.lastFrameTime;

      if (elapsedSinceLastFrame < this.frameInterval - 2) {
        return;
      }
      this.lastFrameTime = now - (elapsedSinceLastFrame % this.frameInterval);

      const delta = Math.min(this.clock.getDelta(), 0.1);
      const elapsed = this.clock.getElapsedTime();

      // 闲置自动巡航逻辑
      if (this.cameraRig) {
        if (!this.cameraRig.isAutoTourActive) {
          this.inactivityTimer += delta;
          if (this.inactivityTimer >= this.inactivityThreshold) {
            this.inactivityTimer = 0;
            this.cameraRig.startAutoTour();
            this.currentState.isAutoTour = true;
          }
        }
        this.cameraRig.update(delta, elapsed);
      }

      this.renderer.render(this.scene, this.camera);
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new App();
});
