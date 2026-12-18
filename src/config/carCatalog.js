/**
 * CarCatalog - Config-driven vehicle registry for Y2OOS Studio
 * All fields strictly in English per specification.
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
    specs: { hp: '1,500 HP (Est.)', topSpeed: '350 km/h (Est.)', accel: '1.9 s (Est.)', engine: 'Quad Electric Motors' },
    description: 'A futuristic vision of aerodynamic purity and extreme electric torque (concept estimation), combining active aero flaps with a driver-centric minimalist cockpit.',
    customThemes: {
      original: { name: 'Original', color: new THREE.Color(0xd4d8df), metalness: 0.96, roughness: 0.08, clearcoat: 1.0, envMapIntensity: 2.8 },
      p1: { name: 'Scheme 1', color: new THREE.Color(0x132742), metalness: 0.94, roughness: 0.10, clearcoat: 1.0, envMapIntensity: 2.8 },
      p2: { name: 'Scheme 2', color: new THREE.Color(0x423522), metalness: 0.92, roughness: 0.11, clearcoat: 1.0, envMapIntensity: 2.8 },
      p3: { name: 'Scheme 3', color: new THREE.Color(0xe2e6ec), metalness: 0.90, roughness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.03, envMapIntensity: 2.6 }
    }
  },
  'lamborghini': {
    brand: 'Lamborghini',
    model: 'Terzo Millennio',
    shortLabel: 'TERZO',
    subtitle: 'All-Electric Concept Hypercar',
    path: './assets/Lamborghini.glb',
    scaleMultiplier: 4.5,
    defaultTheme: 'original',
    offset: new THREE.Vector3(0.8, 0, 0),
    lightKeywords: ['strip', 'led', 'emissive', 'glow', 'neon', 'laser', 'light', 'lamp'],
    specs: { hp: 'Concept Spec', topSpeed: '350+ km/h', accel: '< 2.5 s', engine: '4x In-Wheel Motors + Supercapacitors' },
    description: 'A visionary all-electric concept hypercar developed in collaboration with MIT, featuring innovative energy-storing carbon body panels and in-wheel electric motors.',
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
    specs: { hp: '540-620 HP (Ref)', topSpeed: '318-331 km/h', accel: '3.1 - 3.5 s', engine: '5.2L FSI Naturally Aspirated V10' },
    description: 'A masterclass of mid-engine performance combining classic V10 heritage with everyday usability and iconic sideblade design.',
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
    specs: { hp: '1,800 HP', topSpeed: '380 / 445 km/h (Speed Key)', accel: '2.0 s', engine: '8.3L V16 Hybrid + 3 Motors' },
    description: 'The breathtaking successor to the Chiron, featuring an exquisite mechanical skeleton instrument cluster and a naturally aspirated V16 hybrid powertrain capable of 445 km/h with Speed Key.',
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
    specs: { hp: '760 HP (760 Spec Ref)', topSpeed: '350 km/h', accel: '2.6 s', engine: '7.3L AMG Naturally Aspirated V12' },
    description: 'An immortal carbon-fiber masterpiece (760 spec reference), celebrated for its iconic quad central exhaust pipes and spine-tingling AMG V12 acoustic roar.',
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
    specs: { hp: 'Up to 2,300 HP (HV8)', topSpeed: '400 km/h', accel: '1.9 s', engine: '2.0L TFG 3-Cyl / 5.0L V8 + Direct Drive' },
    description: 'The revolutionary four-seater megacar offering a choice of the Tiny Friendly Giant 3-cylinder or the 2,300 HP Dark Matter V8 powertrain with innovative direct-drive technology.',
    customThemes: {
      original: { name: 'Ghost White', color: new THREE.Color(0xf8f9fa), metalness: 0.92, roughness: 0.09, clearcoat: 1.0, envMapIntensity: 2.8 },
      p1: { name: 'Carbon Raw', color: new THREE.Color(0x111111), metalness: 0.96, roughness: 0.12, clearcoat: 1.0, envMapIntensity: 2.8 },
      p2: { name: 'Apple Green', color: new THREE.Color(0x38b000), metalness: 0.94, roughness: 0.10, clearcoat: 1.0, envMapIntensity: 2.8 },
      p3: { name: 'Sunburst Orange', color: new THREE.Color(0xff6600), metalness: 0.90, roughness: 0.11, clearcoat: 1.0, envMapIntensity: 2.7 }
    }
  }
};
