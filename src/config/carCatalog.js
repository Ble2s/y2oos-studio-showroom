/**
 * CarCatalog - Config-driven vehicle registry for Y2OOS Studio
 * Mapped with verified brand, model, and shortLabel for UI docking.
 */
import * as THREE from 'three';

export const carCatalog = {
  'vision-gt': {
    brand: 'Concept',
    model: 'Vision GT',
    shortLabel: 'GT',
    subtitle: 'Pure Electric Hyper-Concept',
    path: './assets/concept_car.glb',
    scaleMultiplier: 4.5,
    defaultTheme: 'original',
    offset: new THREE.Vector3(0.8, 0, 0),
    lightKeywords: ['strip', 'led', 'emissive_strip', 'light_strip', 'tail_strip', 'glow', 'neon', 'laser'],
    specs: { hp: '1,500 HP', topSpeed: '350 km/h', accel: '1.9 s', engine: 'Quad Electric Motors' },
    description: 'A futuristic vision of aerodynamic purity and extreme electric torque, combining active aero flaps with a driver-centric minimalist cockpit.',
    customThemes: {
      original: { name: 'Original', color: new THREE.Color(0xd4d8df), metalness: 0.96, roughness: 0.08, clearcoat: 1.0, envMapIntensity: 2.8 },
      p1: { name: 'Scheme 1', color: new THREE.Color(0x132742), metalness: 0.94, roughness: 0.10, clearcoat: 1.0, envMapIntensity: 2.8 },
      p2: { name: 'Scheme 2', color: new THREE.Color(0x423522), metalness: 0.92, roughness: 0.11, clearcoat: 1.0, envMapIntensity: 2.8 },
      p3: { name: 'Scheme 3', color: new THREE.Color(0xe2e6ec), metalness: 0.90, roughness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.03, envMapIntensity: 2.6 }
    }
  },
  'lamborghini': {
    brand: 'Lamborghini',
    model: 'Revuelto',
    shortLabel: 'REVUELTO',
    subtitle: 'V12 High Performance Electrified Vehicle',
    path: './assets/Lamborghini.glb',
    scaleMultiplier: 4.5,
    defaultTheme: 'original',
    offset: new THREE.Vector3(0.8, 0, 0),
    lightKeywords: ['strip', 'led', 'emissive', 'glow', 'neon', 'laser', 'light', 'lamp'],
    specs: { hp: '1,015 HP', topSpeed: '350 km/h', accel: '2.5 s', engine: '6.5L V12 + Tri-Motor Hybrid' },
    description: 'The revolutionary V12 plug-in hybrid HPEV supercar, pioneering a new era of Lamborghini design, aerospace carbon architecture, and thunderous performance.',
    customThemes: {
      original: { name: 'Giallo Orion', color: new THREE.Color(0xffb703), metalness: 0.95, roughness: 0.08, clearcoat: 1.0, envMapIntensity: 2.8 },
      p1: { name: 'Arancio Borealis', color: new THREE.Color(0xff6600), metalness: 0.94, roughness: 0.10, clearcoat: 1.0, envMapIntensity: 2.8 },
      p2: { name: 'Nero Noctis', color: new THREE.Color(0x111111), metalness: 0.92, roughness: 0.12, clearcoat: 1.0, envMapIntensity: 2.8 },
      p3: { name: 'Rosso Mars', color: new THREE.Color(0xd90429), metalness: 0.90, roughness: 0.10, clearcoat: 1.0, envMapIntensity: 2.6 }
    }
  },
  'audi-r8': {
    brand: 'Audi',
    model: 'R8',
    shortLabel: 'R8',
    subtitle: 'Iconic V10 Supercar Legend',
    path: './assets/R8.glb',
    scaleMultiplier: 4.5,
    defaultTheme: 'original',
    offset: new THREE.Vector3(0.8, 0, 0),
    lightKeywords: ['strip', 'led', 'emissive', 'glow', 'neon', 'laser', 'light', 'lamp'],
    specs: { hp: '620 HP', topSpeed: '331 km/h', accel: '3.1 s', engine: '5.2L FSI Naturally Aspirated V10' },
    description: 'A masterpiece of everyday usability meets mid-engine race track pedigree, featuring iconic sideblades and legendary Quattro all-wheel traction.',
    customThemes: {
      original: { name: 'Daytona Grey', color: new THREE.Color(0x334155), metalness: 0.95, roughness: 0.08, clearcoat: 1.0, envMapIntensity: 2.8 },
      p1: { name: 'Dynamic Red', color: new THREE.Color(0xd90429), metalness: 0.94, roughness: 0.10, clearcoat: 1.0, envMapIntensity: 2.8 },
      p2: { name: 'Ibis White', color: new THREE.Color(0xf8f9fa), metalness: 0.90, roughness: 0.10, clearcoat: 1.0, envMapIntensity: 2.6 },
      p3: { name: 'Vibrant Yellow', color: new THREE.Color(0xffb703), metalness: 0.92, roughness: 0.11, clearcoat: 1.0, envMapIntensity: 2.7 }
    }
  },
  'bugatti': {
    brand: 'Bugatti',
    model: 'Tourbillon',
    shortLabel: 'TOURBILLON',
    subtitle: 'V16 Hybrid Hypercar Masterpiece',
    path: './assets/bugatti_.glb',
    scaleMultiplier: 4.5,
    defaultTheme: 'original',
    offset: new THREE.Vector3(0.8, 0, 0),
    lightKeywords: ['strip', 'led', 'emissive', 'glow', 'neon', 'laser', 'light', 'lamp'],
    specs: { hp: '1,800 HP', topSpeed: '445 km/h', accel: '2.0 s', engine: '8.3L V16 Naturally Aspirated + 3 Motors' },
    description: 'The breathtaking successor to the Chiron, featuring an exquisite mechanical skeleton instrument cluster and an all-new naturally aspirated V16 hybrid powertrain.',
    customThemes: {
      original: { name: 'Bugatti French Blue', color: new THREE.Color(0x2563eb), metalness: 0.96, roughness: 0.10, clearcoat: 1.0, envMapIntensity: 2.8 },
      p1: { name: 'Midnight Carbon', color: new THREE.Color(0x0f172a), metalness: 0.94, roughness: 0.12, clearcoat: 1.0, envMapIntensity: 2.8 },
      p2: { name: 'Nocturne Black', color: new THREE.Color(0x111111), metalness: 0.90, roughness: 0.15, clearcoat: 1.0, envMapIntensity: 2.8 },
      p3: { name: 'Vibrant Orange', color: new THREE.Color(0xff6600), metalness: 0.92, roughness: 0.11, clearcoat: 1.0, envMapIntensity: 2.7 }
    }
  },
  'ferrari': {
    brand: 'Ferrari',
    model: 'Roma',
    shortLabel: 'ROMA',
    subtitle: 'Timeless Italian Gran Turismo',
    path: './assets/ferrari_.glb',
    scaleMultiplier: 4.5,
    defaultTheme: 'original',
    offset: new THREE.Vector3(0.8, 0, 0),
    lightKeywords: ['strip', 'led', 'emissive', 'glow', 'neon', 'laser', 'light', 'lamp'],
    specs: { hp: '620 HP', topSpeed: '320 km/h', accel: '3.4 s', engine: '3.9L Twin-Turbocharged V8' },
    description: 'A contemporary representation of carefree 1950s and 60s Rome lifestyle, embodying refined proportions, sophisticated elegance, and uncompromised performance.',
    customThemes: {
      original: { name: 'Rosso Corsa', color: new THREE.Color(0xd90429), metalness: 0.95, roughness: 0.08, clearcoat: 1.0, envMapIntensity: 2.8 },
      p1: { name: 'Giallo Modena', color: new THREE.Color(0xffb703), metalness: 0.94, roughness: 0.10, clearcoat: 1.0, envMapIntensity: 2.8 },
      p2: { name: 'Nero Daytona', color: new THREE.Color(0x111111), metalness: 0.92, roughness: 0.12, clearcoat: 1.0, envMapIntensity: 2.8 },
      p3: { name: 'Bianco Avus', color: new THREE.Color(0xf8f9fa), metalness: 0.90, roughness: 0.10, clearcoat: 1.0, envMapIntensity: 2.6 }
    }
  },
  'pagani': {
    brand: 'Pagani',
    model: 'Zonda',
    shortLabel: 'ZONDA',
    subtitle: 'Legendary V12 Hypercar Icon',
    path: './assets/Pagni.glb',
    scaleMultiplier: 4.5,
    defaultTheme: 'original',
    offset: new THREE.Vector3(0.8, 0, 0),
    lightKeywords: ['strip', 'led', 'emissive', 'glow', 'neon', 'laser', 'light', 'lamp'],
    specs: { hp: '760 HP', topSpeed: '350 km/h', accel: '2.6 s', engine: '7.3L AMG Naturally Aspirated V12' },
    description: 'An immortal carbon-fiber masterpiece created by Horacio Pagani, celebrated for its iconic quad central exhaust pipes and spine-tingling AMG V12 acoustic roar.',
    customThemes: {
      original: { name: 'Titanium Carbon', color: new THREE.Color(0x2b2d42), metalness: 0.96, roughness: 0.08, clearcoat: 1.0, envMapIntensity: 2.8 },
      p1: { name: 'Rosso Dubai', color: new THREE.Color(0xd90429), metalness: 0.94, roughness: 0.10, clearcoat: 1.0, envMapIntensity: 2.8 },
      p2: { name: 'Bianco Benny', color: new THREE.Color(0xf8f9fa), metalness: 0.90, roughness: 0.10, clearcoat: 1.0, envMapIntensity: 2.6 },
      p3: { name: 'Gold Aero', color: new THREE.Color(0xffb703), metalness: 0.92, roughness: 0.11, clearcoat: 1.0, envMapIntensity: 2.7 }
    }
  },
  'koenigsegg': {
    brand: 'Koenigsegg',
    model: 'Gemera',
    shortLabel: 'GEMERA',
    subtitle: 'World’s First Mega-GT',
    path: './assets/koenigsegg.glb',
    scaleMultiplier: 4.5,
    defaultTheme: 'original',
    offset: new THREE.Vector3(0.8, 0, 0),
    lightKeywords: ['strip', 'led', 'emissive', 'glow', 'neon', 'laser', 'light', 'lamp'],
    specs: { hp: '2,300 HP', topSpeed: '400 km/h', accel: '1.9 s', engine: '2.0L Tiny Friendly Giant V8 / 3-Cylinder + E-Motors' },
    description: 'The revolutionary four-seater megacar combining family utility with mind-bending 2,300 horsepower output and innovative frictionless direct-drive technology.',
    customThemes: {
      original: { name: 'Ghost White', color: new THREE.Color(0xf8f9fa), metalness: 0.92, roughness: 0.09, clearcoat: 1.0, envMapIntensity: 2.8 },
      p1: { name: 'Carbon Raw', color: new THREE.Color(0x111111), metalness: 0.96, roughness: 0.12, clearcoat: 1.0, envMapIntensity: 2.8 },
      p2: { name: 'Apple Green', color: new THREE.Color(0x38b000), metalness: 0.94, roughness: 0.10, clearcoat: 1.0, envMapIntensity: 2.8 },
      p3: { name: 'Sunburst Orange', color: new THREE.Color(0xff6600), metalness: 0.90, roughness: 0.11, clearcoat: 1.0, envMapIntensity: 2.7 }
    }
  }
};
