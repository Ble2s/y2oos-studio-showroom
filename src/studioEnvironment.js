/**
 * 高级高对比度棚拍光影与双通道环境反射生成器 (阶段 28 防死黑与反光增强版)
 */
import * as THREE from 'three';

export function setupStudioEnvironment(scene, renderer) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // 1. 主场景背景与穹顶（柔和高级白灰色）
  const baseBgColor = new THREE.Color(0xf2f4f8);
  scene.background = baseBgColor;
  scene.fog = new THREE.FogExp2(0xf2f4f8, 0.02);

  const domeGeom = new THREE.SphereGeometry(45, 32, 16);
  domeGeom.scale(-1, 1, 1);
  const pos = domeGeom.attributes.position;
  const colors = [];
  const colorTop = new THREE.Color(0xd8dce4);
  const colorHorizon = new THREE.Color(0xf2f4f8);

  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = THREE.MathUtils.clamp((y / 45 + 0.5), 0, 1);
    const c = new THREE.Color().lerpColors(colorHorizon, colorTop, t);
    colors.push(c.r, c.g, c.b);
  }
  domeGeom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const domeMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide });
  const skydome = new THREE.Mesh(domeGeom, domeMat);
  scene.add(skydome);

  // 2. 专供车体 PBR 反射的高对比度离屏环境场景 (PMREM)
  const studioEnvScene = new THREE.Scene();
  studioEnvScene.background = new THREE.Color(0x0e1014);

  const topLightBox = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  topLightBox.position.set(0.8, 12, 0);
  topLightBox.rotation.x = Math.PI * 0.5;
  studioEnvScene.add(topLightBox);

  const leftStrip1 = new THREE.Mesh(new THREE.PlaneGeometry(20, 2.2), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  leftStrip1.position.set(-10, 6, 3);
  leftStrip1.rotation.y = Math.PI * 0.5;
  studioEnvScene.add(leftStrip1);

  const leftStrip2 = new THREE.Mesh(new THREE.PlaneGeometry(20, 1.8), new THREE.MeshBasicMaterial({ color: 0x020202 }));
  leftStrip2.position.set(-10, 2, -2);
  leftStrip2.rotation.y = Math.PI * 0.5;
  studioEnvScene.add(leftStrip2);

  const rightStrip1 = new THREE.Mesh(new THREE.PlaneGeometry(20, 2.8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  rightStrip1.position.set(10, 5, 0);
  rightStrip1.rotation.y = -Math.PI * 0.5;
  studioEnvScene.add(rightStrip1);

  const rightStrip2 = new THREE.Mesh(new THREE.PlaneGeometry(20, 2.2), new THREE.MeshBasicMaterial({ color: 0x080808 }));
  rightStrip2.position.set(10, 1, 3);
  rightStrip2.rotation.y = -Math.PI * 0.5;
  studioEnvScene.add(rightStrip2);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();
  const envRenderTarget = pmremGenerator.fromScene(studioEnvScene, 0.03);
  scene.environment = envRenderTarget.texture;
  pmremGenerator.dispose();

  // 3. 主场景实体光源系统（大幅增强环境光与主光，彻底告别车体死黑）
  const ambientLight = new THREE.AmbientLight(0xffffff, 1.6);
  scene.add(ambientLight);

  const lightTarget = new THREE.Object3D();
  lightTarget.position.set(0.8, 0.4, 0);
  scene.add(lightTarget);

  const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
  keyLight.position.set(6.0, 10.0, 5.0);
  keyLight.target = lightTarget;
  keyLight.castShadow = true;

  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 1.0;
  keyLight.shadow.camera.far = 30.0;
  keyLight.shadow.camera.left = -5.0;
  keyLight.shadow.camera.right = 5.0;
  keyLight.shadow.camera.top = 5.0;
  keyLight.shadow.camera.bottom = -5.0;
  keyLight.shadow.bias = -0.0003;
  keyLight.shadow.radius = 3.0;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xd4dff0, 1.5);
  fillLight.position.set(-7.0, 5.0, 3.5);
  fillLight.target = lightTarget;
  scene.add(fillLight);

  // 4. 地面
  const groundGeom = new THREE.PlaneGeometry(100, 100);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0xecedf3,
    roughness: 0.45,
    metalness: 0.05,
    envMapIntensity: 0.6
  });
  const ground = new THREE.Mesh(groundGeom, groundMat);
  ground.rotation.x = -Math.PI * 0.5;
  ground.position.y = 0;
  ground.receiveShadow = true;
  scene.add(ground);

  return {
    keyLight,
    fillLight,
    ground
  };
}
