/**
 * MaterialFactory - 严格玻璃外罩渲染优化（DoubleSide, Transmission, RenderOrder, DepthWrite） (Stage 61)
 */
import * as THREE from 'three';

export class MaterialFactory {
  constructor() {
    this.textureLoader = new THREE.TextureLoader();
    this.textureCache = new Map();

    // 全局默认兜底车漆主题
    this.paintThemes = {
      original: { name: 'Original', color: new THREE.Color(0xd4d8df), metalness: 0.94, roughness: 0.12, clearcoat: 1.0, envMapIntensity: 2.4 },
      titaniumBlue: { name: 'Titanium Blue', color: new THREE.Color(0x132742), metalness: 0.92, roughness: 0.14, clearcoat: 1.0, envMapIntensity: 2.4 },
      obsidianGold: { name: 'Obsidian Gold', color: new THREE.Color(0x423522), metalness: 0.90, roughness: 0.15, clearcoat: 1.0, envMapIntensity: 2.4 },
      quantumWhite: { name: 'Quantum White', color: new THREE.Color(0xd5dae2), metalness: 0.88, roughness: 0.12, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 2.2 }
    };

    // 3 档车灯颜色色阶
    this.lightingModes = {
      dim: { color: 0x16303d },
      normal: { color: 0xffffff },
      boost: { color: 0xf0ffff }
    };
  }

  loadTexture(url, isColorChannel = false) {
    if (this.textureCache.has(url)) {
      return this.textureCache.get(url);
    }

    const texture = this.textureLoader.load(url, (tex) => {
      tex.colorSpace = isColorChannel ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      tex.needsUpdate = true;
    });

    this.textureCache.set(url, texture);
    return texture;
  }

  /**
   * 分类并增强模型网格材质（精准优化 Light_Glass 及所有车灯外罩的光学透光属性）
   */
  processModelMaterials(model, carConfig = {}) {
    const paintMaterials = [];
    const originalPaintConfigs = new Map();
    const lightMeshes = [];

    const lightKeywords = carConfig.lightKeywords || ['light', 'lamp', 'led', 'glow', 'headlight', 'tail', 'strip', 'emissive', 'beam'];

    console.group(`[MaterialDiagnostic] Analyzing model: ${model.name || 'Unnamed'}`);

    model.traverse((child) => {
      if (child.isMesh) {
        const meshNameLower = child.name.toLowerCase();
        if (meshNameLower.includes('collider') || meshNameLower.includes('shadow_plane') || meshNameLower.includes('proxy')) {
          child.visible = false;
          return;
        }

        child.castShadow = true;
        child.receiveShadow = true;

        const mat = child.material;
        if (mat) {
          const matName = mat.name.toLowerCase();

          // 绝对免伤关键字（玻璃、外罩、透镜、车灯罩、车壳、反射碗、灯座、车牌、Logo、碳纤维、卡钳等）
          const exemptKeywords = ['glass', 'window', 'windshield', 'transparent', 'cover', 'lens', 'plate', 'number', 'licence', 'license', 'badge', 'emblem', 'logo', 'decal', 'text', 'sticker', 'sign', 'screen', 'display', 'carbon', 'cf', 'weave', 'composite', 'caliper', 'brake', 'outer', 'shield', 'housing', 'shell', 'base', 'casing', 'reflector', 'bucket', 'support', 'bracket', 'trim', 'frame', 'mount'];
          const tireKeywords = ['tire', 'tyre', 'rubber', 'tread', 'wheel', 'rim'];
          
          const isGlassCover = matName.includes('glass') || matName.includes('cover') || matName.includes('lens') || matName.includes('outer') || matName.includes('shield') || matName.includes('transparent');
          const isExempt = exemptKeywords.some(kw => matName.includes(kw) || meshNameLower.includes(kw)) || isGlassCover;
          const isTire = tireKeywords.some(kw => matName.includes(kw) || meshNameLower.includes(kw));
          const isInterior = matName.includes('interior') || matName.includes('seat') || matName.includes('dashboard') || matName.includes('steering') || matName.includes('cabin');
          const isUnderbody = matName.includes('under') || matName.includes('bottom') || matName.includes('chrome');

          // 严格车灯过滤：绝不允许任何包含外罩、玻璃、镜片等免伤特征的网格被识别为发光体
          const hasLightKeyword = lightKeywords.some(kw => matName.includes(kw)) || (mat.emissive && (mat.emissive.r > 0 || mat.emissive.g > 0 || mat.emissive.b > 0));

          const isLight = hasLightKeyword && !isExempt && !isTire && !(mat.transparent === true || (mat.opacity !== undefined && mat.opacity < 0.98));

          let category = 'Unknown';
          if (isLight) {
            category = 'LightStrip';
            const basicLightMat = new THREE.MeshStandardMaterial({
              color: 0xffffff,
              emissive: 0xffffff,
              emissiveIntensity: 4.0,
              roughness: 0.1
            });
            child.material = basicLightMat;
            lightMeshes.push(child);
          } else if (isExempt || isTire) {
            category = isTire ? 'Tire/Rubber (Exempted)' : (isGlassCover ? 'GlassCover (Crystal Clear Glass)' : 'Exempted (Plate/Logo/Housing)');
            if (isGlassCover) {
              mat.transparent = true;
              mat.opacity = (mat.opacity !== undefined && mat.opacity > 0.05 && mat.opacity < 1.0) ? mat.opacity : 0.40;
              if ('transmission' in mat) {
                mat.transmission = 0.95;
                mat.thickness = 0.2;
              }
              mat.depthWrite = false;
              mat.depthTest = true;
              mat.side = THREE.DoubleSide;
              mat.roughness = 0.01;
              mat.metalness = 0.02;
              child.renderOrder = 15;
              mat.needsUpdate = true;
            }
          } else if (isInterior) {
            category = 'Interior';
          } else if (isUnderbody) {
            category = 'Underbody/Chrome';
          } else {
            category = 'CarPaint';
            paintMaterials.push(mat);
            originalPaintConfigs.set(mat, {
              color: mat.color ? mat.color.clone() : new THREE.Color(0xd4d8df),
              metalness: mat.metalness !== undefined ? mat.metalness : 0.9,
              roughness: mat.roughness !== undefined ? mat.roughness : 0.15,
              envMapIntensity: mat.envMapIntensity !== undefined ? mat.envMapIntensity : 2.4,
              clearcoat: mat.clearcoat !== undefined ? mat.clearcoat : 1.0,
              clearcoatRoughness: mat.clearcoatRoughness !== undefined ? mat.clearcoatRoughness : 0.05
            });

            mat.envMapIntensity = 2.4;
            mat.metalness = Math.max(mat.metalness !== undefined ? mat.metalness : 0.9, 0.88);
            mat.roughness = Math.min(mat.roughness !== undefined ? mat.roughness : 0.15, 0.14);
            
            if ('clearcoat' in mat) {
              mat.clearcoat = 1.0;
              mat.clearcoatRoughness = 0.05;
            }
          }

          console.log(`[MaterialDiagnostic] Mesh: "${child.name}" | Material: "${mat.name}" -> Category: [${category}]`);
        }
      }
    });

    console.log(`[MaterialDiagnostic] Valid Paint Materials Summary (${paintMaterials.length}):`, paintMaterials.map(m => m.name));
    console.groupEnd();

    return { paintMaterials, originalPaintConfigs, lightMeshes };
  }

  /**
   * 应用车漆主题（严格按车型独立 customThemes，绝不发生全局交叉污染）
   */
  applyTheme(themeId, paintMaterials, originalPaintConfigs, customThemes = null) {
    const themes = customThemes || this.paintThemes;
    const theme = themes[themeId] || themes['original'] || (customThemes && customThemes['original']) || this.paintThemes['original'];
    if (!theme) return;

    paintMaterials.forEach(mat => {
      if (themeId === 'original') {
        const orig = originalPaintConfigs.get(mat);
        if (orig) {
          if (mat.color) mat.color.copy(orig.color);
          mat.metalness = orig.metalness;
          mat.roughness = orig.roughness;
          mat.envMapIntensity = orig.envMapIntensity;
          if ('clearcoat' in mat) {
            mat.clearcoat = orig.clearcoat;
            mat.clearcoatRoughness = orig.clearcoatRoughness;
          }
        }
      } else {
        if (mat.color && theme.color) mat.color.copy(theme.color);
        if (theme.metalness !== undefined) mat.metalness = theme.metalness;
        if (theme.roughness !== undefined) mat.roughness = theme.roughness;
        mat.envMapIntensity = theme.envMapIntensity !== undefined ? theme.envMapIntensity : 2.4;
        if ('clearcoat' in mat) {
          mat.clearcoat = theme.clearcoat !== undefined ? theme.clearcoat : 1.0;
          mat.clearcoatRoughness = theme.clearcoatRoughness !== undefined ? theme.clearcoatRoughness : 0.05;
        }
      }
      mat.needsUpdate = true;
    });
  }

      applyLightingMode(mode, lightMeshes) {
    const isLit = (mode === 'on');

    lightMeshes.forEach(mesh => {
      mesh.visible = true;
      if (mesh.material) {
        if (mesh.material.color) {
          mesh.material.color.set(isLit ? 0xffffff : 0x222222);
        }
        if (mesh.material.emissive) {
          mesh.material.emissive.set(isLit ? 0xffffff : 0x000000);
        }
        if (mesh.material.emissiveIntensity !== undefined) {
          mesh.material.emissiveIntensity = isLit ? 4.0 : 0.0;
        }
        if (!isLit && mesh.material.opacity !== undefined) {
          mesh.material.opacity = 0.15;
          mesh.material.transparent = true;
        } else if (isLit && mesh.material.opacity !== undefined) {
          mesh.material.opacity = 1.0;
          mesh.material.transparent = false;
        }
        mesh.material.needsUpdate = true;
      }
    });
  }

    dispose() {
    this.textureCache.forEach(texture => texture.dispose());
    this.textureCache.clear();
  }
}

export const materialFactory = new MaterialFactory();
export default materialFactory;
