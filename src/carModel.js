/**
 * CarModel - Config-driven loader & VRAM cleanup manager for Y2OOS Studio (Phase 2)
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { materialFactory } from './materialFactory.js';
import { carCatalog } from './config/carCatalog.js';

export { carCatalog };

export function disposeCarModel(carRootGroup) {
  if (!carRootGroup) return;

  carRootGroup.traverse((child) => {
    if (child.isMesh) {
      if (child.geometry) {
        child.geometry.dispose();
      }

      const mats = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach(mat => {
        if (!mat) return;
        ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap', 'clearcoatMap', 'clearcoatRoughnessMap', 'envMap'].forEach(texKey => {
          if (mat[texKey] && typeof mat[texKey].dispose === 'function') {
            mat[texKey].dispose();
          }
        });
        mat.dispose();
      });
    }
  });

  materialFactory.dispose();

  if (carRootGroup.parent) {
    carRootGroup.parent.remove(carRootGroup);
  }

  console.log('[VRAM Cleanup] Old car model and associated textures/materials fully disposed.');
}

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');

export function loadCarModel(scene, renderer, camera, carId = 'vision-gt', loadToken = 0, onLoadedCallback = null) {
  const config = carCatalog[carId] || carCatalog['vision-gt'];

  const carRootGroup = new THREE.Group();
  carRootGroup.name = `CarRoot_${carId}`;
  carRootGroup.position.copy(config.offset);
  scene.add(carRootGroup);

  const loader = new GLTFLoader();
  loader.setDRACOLoader(dracoLoader);

  loader.load(
    config.path,
    (gltf) => {
      const model = gltf.scene;
      model.name = `CarModel_${carId}`;

      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());

      const maxDim = Math.max(size.x, size.y, size.z);
      let targetScale = 4.5;
      if (maxDim > 0) {
        targetScale = config.scaleMultiplier / maxDim;
        model.scale.setScalar(targetScale);
      }

      const scaledBox = new THREE.Box3().setFromObject(model);
      model.position.x = -center.x;
      model.position.y = -scaledBox.min.y;
      model.position.z = -center.z;

      const { paintMaterials, originalPaintConfigs, lightMeshes } = materialFactory.processModelMaterials(model, config);

      carRootGroup.add(model);

      if (renderer && camera) {
        renderer.compile(scene, camera);
      }

      carRootGroup.setTheme = function(themeId) {
        materialFactory.applyTheme(themeId, paintMaterials, originalPaintConfigs, config.customThemes);
        console.log(`[CarPaint] [${carId}] Applied theme: ${themeId}`);
      };

      carRootGroup.setLightingMode = function(mode) {
        materialFactory.applyLightingMode(mode, lightMeshes);
        console.log(`[LightingMode] [${carId}] Set to "${mode}"`);
      };

      carRootGroup.disposeModel = function() {
        disposeCarModel(carRootGroup);
      };

      if (onLoadedCallback) onLoadedCallback('gltf-loaded', carId, carRootGroup);
    },
    undefined,
    (error) => {
      console.error(`[ConceptCar] ERROR loading ${config.path} for carId "${carId}":`, error);
    }
  );

  return carRootGroup;
}
