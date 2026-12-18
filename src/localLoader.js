/**
 * LocalLoader - Handles local .glb drag-and-drop loading, Box3 auto-normalization,
 * vertex/triangle statistics calculation, and strict VRAM disposal for Y2OOS Studio.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');

export function disposeLocalModel(localRootGroup) {
  if (!localRootGroup) return;

  localRootGroup.traverse((child) => {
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

  if (localRootGroup.objectUrl) {
    URL.revokeObjectURL(localRootGroup.objectUrl);
  }

  if (localRootGroup.parent) {
    localRootGroup.parent.remove(localRootGroup);
  }

  console.log('[LocalLoader] Custom local model and associated textures fully disposed.');
}

export function loadLocalCarModel(scene, renderer, camera, file, onLoadedCallback) {
  const localRootGroup = new THREE.Group();
  localRootGroup.name = `LocalCar_${file.name}`;
  localRootGroup.position.set(0.8, 0, 0); // Match showroom offset
  scene.add(localRootGroup);

  const objectUrl = URL.createObjectURL(file);
  localRootGroup.objectUrl = objectUrl;

  const loader = new GLTFLoader();
  loader.setDRACOLoader(dracoLoader);

  loader.load(
    objectUrl,
    (gltf) => {
      const model = gltf.scene;
      model.name = `LocalModel_${file.name}`;

      // 1. 计算包围盒与几何统计
      let totalVertices = 0;
      let totalTriangles = 0;

      model.traverse((child) => {
        if (child.isMesh) {
          // 材质兜底增强：确保无光照或暗色材质具备良好表现
          if (child.material) {
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            mats.forEach(mat => {
              if (mat.isMeshStandardMaterial || mat.isMeshPhysicalMaterial) {
                mat.envMapIntensity = Math.max(mat.envMapIntensity || 1.0, 2.0);
                mat.needsUpdate = true;
              }
            });
          }

          if (child.geometry) {
            const geom = child.geometry;
            if (geom.attributes && geom.attributes.position) {
              totalVertices += geom.attributes.position.count;
            }
            if (geom.index) {
              totalTriangles += geom.index.count / 3;
            } else if (geom.attributes && geom.attributes.position) {
              totalTriangles += geom.attributes.position.count / 3;
            }
          }
        }
      });

      // 2. 自动包围盒归一化与贴地适配
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());

      const maxDim = Math.max(size.x, size.y, size.z);
      const targetScale = maxDim > 0 ? 4.5 / maxDim : 1.0;
      model.scale.setScalar(targetScale);

      const scaledBox = new THREE.Box3().setFromObject(model);
      model.position.x = -center.x;
      model.position.y = -scaledBox.min.y;
      model.position.z = -center.z;

      localRootGroup.add(model);

      if (renderer && camera) {
        renderer.compile(scene, camera);
      }

      localRootGroup.disposeModel = function() {
        disposeLocalModel(localRootGroup);
      };

      const stats = {
        name: file.name,
        sizeMb: (file.size / (1024 * 1024)).toFixed(2),
        vertices: totalVertices.toLocaleString(),
        triangles: Math.round(totalTriangles).toLocaleString()
      };

      if (onLoadedCallback) {
        onLoadedCallback('success', stats, localRootGroup);
      }
    },
    (xhr) => {
      if (xhr.lengthComputable && onLoadedCallback) {
        const percent = Math.round((xhr.loaded / xhr.total) * 100);
        onLoadedCallback('progress', percent, null);
      }
    },
    (error) => {
      console.error('[LocalLoader] Failed to load local glb:', error);
      if (onLoadedCallback) {
        onLoadedCallback('error', error, null);
      }
    }
  );

  return localRootGroup;
}
