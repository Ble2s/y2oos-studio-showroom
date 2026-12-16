/**
 * CarCatalog - Config-driven vehicle registry for Y2OOS Studio (Phase 2)
 */
import * as THREE from 'three';

export const carCatalog = {
  'vision-gt': {
    name: 'Xiaomi Vision GT',
    path: './assets/concept_car.glb',
    scaleMultiplier: 4.5,
    defaultTheme: 'original',
    offset: new THREE.Vector3(0.8, 0, 0),
    lightKeywords: ['strip', 'led', 'emissive_strip', 'light_strip', 'tail_strip', 'glow', 'neon', 'laser'],
    customThemes: {
      original: { name: 'Original', color: new THREE.Color(0xd4d8df), metalness: 0.96, roughness: 0.08, clearcoat: 1.0, envMapIntensity: 2.8 },
      p1: { name: 'Scheme 1', color: new THREE.Color(0x132742), metalness: 0.94, roughness: 0.10, clearcoat: 1.0, envMapIntensity: 2.8 },
      p2: { name: 'Scheme 2', color: new THREE.Color(0x423522), metalness: 0.92, roughness: 0.11, clearcoat: 1.0, envMapIntensity: 2.8 },
      p3: { name: 'Scheme 3', color: new THREE.Color(0xe2e6ec), metalness: 0.90, roughness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.03, envMapIntensity: 2.6 }
    }
  },
  'hyper-suv': {
    name: 'Xiaomi Hyper SUV',
    path: './assets/hyper_suv.glb',
    scaleMultiplier: 4.6,
    defaultTheme: 'original',
    offset: new THREE.Vector3(0.8, 0, 0),
    lightKeywords: ['strip', 'led', 'emissive_strip', 'light_strip', 'tail_strip', 'glow', 'neon', 'laser'],
    customThemes: {
      original: { name: 'Cyber Green', color: new THREE.Color(0x163830), metalness: 0.88, roughness: 0.15, clearcoat: 1.0, envMapIntensity: 2.4 },
      p1: { name: 'Vibrant Orange', color: new THREE.Color(0xff6600), metalness: 0.90, roughness: 0.12, clearcoat: 1.0, envMapIntensity: 2.6 },
      p2: { name: 'Sports Red', color: new THREE.Color(0xd90429), metalness: 0.92, roughness: 0.11, clearcoat: 1.0, envMapIntensity: 2.7 },
      p3: { name: 'Electric Blue', color: new THREE.Color(0x0077b6), metalness: 0.90, roughness: 0.12, clearcoat: 1.0, envMapIntensity: 2.6 }
    }
  },
  'su7-ultra': {
    name: 'Xiaomi SU7 Ultra',
    path: './assets/su7_ultra.glb',
    scaleMultiplier: 4.6,
    defaultTheme: 'original',
    offset: new THREE.Vector3(0.8, 0, 0),
    lightKeywords: ['strip', 'led', 'emissive_strip', 'light_strip', 'tail_strip', 'glow', 'neon', 'laser'],
    customThemes: {
      original: { name: 'Ceramic Blue', color: new THREE.Color(0x1a3a5c), metalness: 0.94, roughness: 0.10, clearcoat: 1.0, envMapIntensity: 2.8 },
      p1: { name: 'Sports Red', color: new THREE.Color(0xd90429), metalness: 0.92, roughness: 0.11, clearcoat: 1.0, envMapIntensity: 2.7 },
      p2: { name: 'Electric Blue', color: new THREE.Color(0x0077b6), metalness: 0.90, roughness: 0.12, clearcoat: 1.0, envMapIntensity: 2.6 },
      p3: { name: 'Vibrant Orange', color: new THREE.Color(0xff6600), metalness: 0.90, roughness: 0.12, clearcoat: 1.0, envMapIntensity: 2.6 }
    }
  }
,
  'bugatti': {
    name: 'Bugatti Hypercar',
    path: './assets/bugatti_.glb',
    scaleMultiplier: 4.5,
    defaultTheme: 'original',
    offset: new THREE.Vector3(0.8, 0, 0),
    lightKeywords: ['strip', 'led', 'emissive', 'glow', 'neon', 'laser', 'light', 'lamp'],
    customThemes: {
      original: { name: 'Original', color: new THREE.Color(0x334155), metalness: 0.96, roughness: 0.10, clearcoat: 1.0, envMapIntensity: 2.8 },
      p1: { name: 'Midnight Blue', color: new THREE.Color(0x0f172a), metalness: 0.94, roughness: 0.12, clearcoat: 1.0, envMapIntensity: 2.8 },
      p2: { name: 'Carbon Apex', color: new THREE.Color(0x1e293b), metalness: 0.90, roughness: 0.15, clearcoat: 1.0, envMapIntensity: 2.8 },
      p3: { name: 'Vibrant Orange', color: new THREE.Color(0xff6600), metalness: 0.92, roughness: 0.11, clearcoat: 1.0, envMapIntensity: 2.7 }
    }
  }
,
  'ferrari': {
    name: 'Ferrari Hypercar',
    path: './assets/ferrari_.glb',
    scaleMultiplier: 4.5,
    defaultTheme: 'original',
    offset: new THREE.Vector3(0.8, 0, 0),
    lightKeywords: ['strip', 'led', 'emissive', 'glow', 'neon', 'laser', 'light', 'lamp'],
    customThemes: {
      original: { name: 'Rosso Corsa', color: new THREE.Color(0xd90429), metalness: 0.95, roughness: 0.08, clearcoat: 1.0, envMapIntensity: 2.8 },
      p1: { name: 'Giallo Modena', color: new THREE.Color(0xffb703), metalness: 0.94, roughness: 0.10, clearcoat: 1.0, envMapIntensity: 2.8 },
      p2: { name: 'Nero Daytona', color: new THREE.Color(0x111111), metalness: 0.92, roughness: 0.12, clearcoat: 1.0, envMapIntensity: 2.8 },
      p3: { name: 'Bianco Avus', color: new THREE.Color(0xf8f9fa), metalness: 0.90, roughness: 0.10, clearcoat: 1.0, envMapIntensity: 2.6 }
    }
  }
};