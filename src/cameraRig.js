/**
 * CameraRig - 核心运镜状态机与视角控制器 (Stage 39 有机呼吸感与多频平滑轨道升级版)
 * 
 * 核心升级：
 * 1. 有机呼吸感（Organic Breathing）：将原先单频率的正弦往复摆动升级为**多频率复合有机微动模型**
 *    （主正弦 + 次谐波余弦叠加），彻底消除单调的“机械来回晃”感，带来如专业摄影机支架般的真实沉浸呼吸感。
 * 2. 绝对基准锚点：依然以各机位的 `angleOffset` 为绝对锚点中心，回切时 100% 精准归位、绝无角度漂移。
 * 3. 最短弧线插值与中途打断：保持 [-π, π] 最短路径归一化与丝滑打断接管。
 */
import * as THREE from 'three';

export class CameraRig {
  constructor(camera, domElement = document.body, renderer = null) {
    this.camera = camera;
    this.domElement = domElement;
    this.renderer = renderer;

    const initialAspect = window.innerWidth / window.innerHeight;
    this.isPortrait = initialAspect < 1.0;

    // 竖屏居中 (X=0)，横屏/桌面右偏留出图标区 (X=0.8)
    this.carCenter = new THREE.Vector3(this.isPortrait ? 0.0 : 0.8, 0.4, 0);

    // 4 个主要镜头：展厅级黄金构图与多频有机呼吸参数
    this.presets = {
      1: {
        name: 'Overview',
        radius: this.isPortrait ? 8.8 : 6.5,
        height: 2.1,
        angleOffset: 0.15,
        target: new THREE.Vector3(this.isPortrait ? 0.0 : 0.8, 0.4, 0),
        orbitAmplitude: 0.07,  // 柔和微动幅度
        freq1: 0.12,           // 主呼吸频率
        freq2: 0.28,           // 次谐波频率（制造非对称有机感）
        breathAmplitudeY: 0.07,
        breathSpeedY: 0.3,
        radiusAmplitude: 0.12,
        radiusSpeed: 0.18
      },
      2: {
        name: 'Front 3/4',
        radius: this.isPortrait ? 6.2 : 4.5,
        height: 1.05,
        angleOffset: 0.68,
        target: new THREE.Vector3(this.isPortrait ? 0.0 : 0.8, 0.38, 0.0),
        orbitAmplitude: 0.05,
        freq1: 0.16,
        freq2: 0.34,
        breathAmplitudeY: 0.05,
        breathSpeedY: 0.45,
        radiusAmplitude: 0.08,
        radiusSpeed: 0.28
      },
      3: {
        name: 'Side Profile',
        radius: this.isPortrait ? 6.8 : 5.2,
        height: 0.88,
        angleOffset: Math.PI * 0.5,
        target: new THREE.Vector3(this.isPortrait ? 0.0 : 0.8, 0.38, 0),
        orbitAmplitude: 0.04,
        freq1: 0.10,
        freq2: 0.22,
        breathAmplitudeY: 0.04,
        breathSpeedY: 0.25,
        radiusAmplitude: 0.05,
        radiusSpeed: 0.15
      },
      4: {
        name: 'Rear View',
        radius: this.isPortrait ? 6.5 : 4.8,
        height: 1.0,
        angleOffset: Math.PI,
        target: new THREE.Vector3(this.isPortrait ? 0.0 : 0.8, 0.38, 0),
        orbitAmplitude: 0.05,
        freq1: 0.13,
        freq2: 0.30,
        breathAmplitudeY: 0.05,
        breathSpeedY: 0.4,
        radiusAmplitude: 0.09,
        radiusSpeed: 0.25
      }
    };

    // 核心运镜运行状态
    this.currentPresetKey = 1;
    this.targetPresetKey = 1;
    this.isTransitioning = false;
    this.transitionStartTime = 0;
    this.transitionDuration = 1.6; // 1.6 秒黄金丝滑过渡
    this.lastElapsed = 0;

    // 各镜头的独立本地缓动计时器
    this.presetTimers = { 1: 0, 2: 0, 3: 0, 4: 0 };

    // 过渡起止捕获变量
    this.startRadius = this.presets[1].radius;
    this.startHeight = 2.1;
    this.startAngle = 0;
    this.startTarget = new THREE.Vector3();
    this.currentTarget = new THREE.Vector3().copy(this.carCenter);

    // Auto-Tour 自动巡航状态
    this.isAutoTourActive = false;
    this.autoTourDwellTime = 13.0; // 每个机位停留 13 秒
    this.autoTourTimer = 0;

    // 回调钩子
    this.onPresetChangeCallback = null;

    // 初始化定位到镜头 1
    const initialState = this.getPresetState(1, 0);
    this.camera.position.copy(initialState.pos);
    this.currentTarget.copy(initialState.lookAt);
    this.camera.lookAt(this.currentTarget);
  }

  /**
   * 动态响应屏幕尺寸/方向变化
   */
  updateAspect(width, height) {
    const aspect = width / height;
    const newIsPortrait = aspect < 1.0;

    if (newIsPortrait !== this.isPortrait) {
      this.isPortrait = newIsPortrait;
      const newX = this.isPortrait ? 0.0 : 0.8;
      this.carCenter.set(newX, 0.4, 0);

      for (let k in this.presets) {
        const p = this.presets[k];
        p.target.x = newX;
        if (k === '1') p.radius = this.isPortrait ? 8.8 : 6.5;
        if (k === '2') p.radius = this.isPortrait ? 6.2 : 4.5;
        if (k === '3') p.radius = this.isPortrait ? 6.8 : 5.2;
        if (k === '4') p.radius = this.isPortrait ? 6.5 : 4.8;
      }
    }
  }

  setOnPresetChange(callback) {
    this.onPresetChangeCallback = callback;
  }

  startAutoTour() {
    this.isAutoTourActive = true;
    this.autoTourTimer = 0;
    console.log('[CameraRig] Auto-Tour started (Organic Breathing)');
  }

  stopAutoTour() {
    this.isAutoTourActive = false;
    this.autoTourTimer = 0;
    console.log('[CameraRig] Auto-Tour stopped');
  }

  nextPreset(elapsed = this.lastElapsed) {
    const nextKey = (Number(this.currentPresetKey) % 4) + 1;
    this.switchToPreset(nextKey, elapsed);
  }

  prevPreset(elapsed = this.lastElapsed) {
    const prevKey = ((Number(this.currentPresetKey) + 2) % 4) + 1;
    this.switchToPreset(prevKey, elapsed);
  }

  /**
   * 核心数学模型：多频复合有机呼吸微动（主正弦 + 次谐波余弦），零漂移且具有高级摄影机悬架感。
   */
  getPresetState(key, elapsed) {
    const preset = this.presets[key];
    if (!preset) return { pos: this.camera.position.clone(), lookAt: this.carCenter.clone(), radius: 5, height: 1, angle: 0 };

    const localTime = this.presetTimers[key] + elapsed;
    
    // 多频复合有机相位差叠加：使微动轨迹呈现非对称、流畅的有机呼吸感，且在长期静止时均值严格回归 angleOffset
    const organicDelta = (
      Math.sin(localTime * preset.freq1 * Math.PI * 2) * 0.65 +
      Math.cos(localTime * preset.freq2 * Math.PI * 2) * 0.35
    ) * preset.orbitAmplitude;

    const angle = preset.angleOffset + organicDelta;

    const radiusWave = Math.sin(localTime * preset.radiusSpeed) * preset.radiusAmplitude;
    const breathY = (Math.sin(localTime * preset.breathSpeedY) * 0.7 + Math.cos(localTime * preset.breathSpeedY * 0.5) * 0.3) * preset.breathAmplitudeY;

    const activeRadius = preset.radius + radiusWave;
    const activeHeight = preset.height + breathY;

    const posX = this.carCenter.x + Math.cos(angle) * activeRadius;
    const posZ = this.carCenter.z + Math.sin(angle) * activeRadius;
    const posY = this.carCenter.y + activeHeight;

    return {
      pos: new THREE.Vector3(posX, posY, posZ),
      lookAt: preset.target.clone(),
      angle: angle,
      radius: activeRadius,
      height: activeHeight
    };
  }

  switchToPreset(key, elapsed = this.lastElapsed) {
    const strKey = String(key);
    if (!this.presets[strKey]) return;

    if (this.currentPresetKey === strKey && !this.isTransitioning) return;

    this.targetPresetKey = strKey;

    const dx = this.camera.position.x - this.carCenter.x;
    const dz = this.camera.position.z - this.carCenter.z;

    this.startRadius = Math.max(0.1, Math.sqrt(dx * dx + dz * dz));
    this.startHeight = this.camera.position.y - this.carCenter.y;
    this.startAngle = Math.atan2(dz, dx);

    this.startTarget.copy(this.currentTarget);

    this.presetTimers[strKey] = 0;
    this.transitionStartTime = elapsed;
    this.isTransitioning = true;
    this.autoTourTimer = 0;

    if (this.onPresetChangeCallback) {
      this.onPresetChangeCallback(strKey);
    }
  }

  update(delta, elapsed) {
    this.lastElapsed = elapsed;
    const safeDelta = Math.min(delta, 0.08);

    if (this.isAutoTourActive && !this.isTransitioning) {
      this.autoTourTimer += safeDelta;
      if (this.autoTourTimer >= this.autoTourDwellTime) {
        this.autoTourTimer = 0;
        this.nextPreset(elapsed);
      }
    }

    if (this.isTransitioning) {
      const progress = (elapsed - this.transitionStartTime) / this.transitionDuration;
      const t = Math.min(Math.max(progress, 0.0), 1.0);

      const easeT = t < 0.5 
        ? 16 * t * t * t * t * t 
        : 1 - Math.pow(-2 * t + 2, 5) / 2;

      const liveTargetState = this.getPresetState(this.targetPresetKey, elapsed);

      const currentRadius = THREE.MathUtils.lerp(this.startRadius, liveTargetState.radius, easeT);
      const currentHeight = THREE.MathUtils.lerp(this.startHeight, liveTargetState.height, easeT);

      // 严格的最短路径角度差归一化到 [-π, π]
      let angleDiff = liveTargetState.angle - this.startAngle;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      const currentAngle = this.startAngle + angleDiff * easeT;

      const currentLookAt = new THREE.Vector3().lerpVectors(this.startTarget, liveTargetState.lookAt, easeT);

      const camX = this.carCenter.x + Math.cos(currentAngle) * currentRadius;
      const camZ = this.carCenter.z + Math.sin(currentAngle) * currentRadius;
      const camY = this.carCenter.y + currentHeight;

      this.camera.position.set(camX, camY, camZ);
      this.currentTarget.copy(currentLookAt);
      this.camera.lookAt(this.currentTarget);

      if (t >= 1.0) {
        this.isTransitioning = false;
        this.currentPresetKey = this.targetPresetKey;
      }
      return;
    }

    const currentState = this.getPresetState(this.currentPresetKey, elapsed);
    this.camera.position.set(currentState.pos.x, currentState.pos.y, currentState.pos.z);
    this.currentTarget.copy(currentState.lookAt);
    this.camera.lookAt(this.currentTarget);
  }

  dispose() {}
}

export default CameraRig;
