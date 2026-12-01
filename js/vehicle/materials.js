(function (app) {
  'use strict';

  const ACCENT = 0xff5b1f;
  const HIGHLIGHT_TINT = 0.2;
  const HIGHLIGHT_GLOW = 0.3;
  const FADE_STRENGTH = 0.86;

  // Below this opacity a material stops writing depth, so parts behind it show through.
  const DEPTH_WRITE_MIN_OPACITY = 0.5;

  const HEADLIGHT_GLOW = 3.2;
  const TAIL_LIGHT_GLOW = 1.8;

  function physicalMaterial(options) {
    const material = new THREE.MeshPhysicalMaterial({ transparent: true, ...options });

    // Remembered so highlighting and fading can always start from the original look.
    material.userData.base = {
      color: material.color.clone(),
      emissive: material.emissive.clone(),
      emissiveIntensity: material.emissiveIntensity,
      opacity: material.opacity,
    };
    return material;
  }

  function createMaterialSet() {
    return {
      paint: physicalMaterial({
        color: 0x4f5838,
        roughness: 0.5,
        metalness: 0.05,
        clearcoat: 0.35,
        clearcoatRoughness: 0.4,
      }),
      trim: physicalMaterial({ color: 0x18191b, roughness: 0.68 }),
      rubber: physicalMaterial({ color: 0x111213, roughness: 0.93 }),
      rim: physicalMaterial({ color: 0x2f322d, roughness: 0.42, metalness: 0.55 }),
      steel: physicalMaterial({ color: 0xbfc3c8, roughness: 0.25, metalness: 1 }),
      darkSteel: physicalMaterial({ color: 0x3b3e43, roughness: 0.42, metalness: 0.8 }),
      aluminium: physicalMaterial({ color: 0xa3a9b0, roughness: 0.38, metalness: 0.9 }),
      frame: physicalMaterial({ color: 0x1c1d1f, roughness: 0.55, metalness: 0.35 }),
      glass: physicalMaterial({
        color: 0x0b1014,
        roughness: 0.03,
        metalness: 0.2,
        opacity: 0.92,
        side: THREE.DoubleSide,
      }),
      lens: physicalMaterial({
        color: 0xf2efe6,
        roughness: 0.04,
        emissive: 0xfff0c8,
        emissiveIntensity: 0.45,
      }),
      red: physicalMaterial({
        color: 0x8c1611,
        roughness: 0.18,
        emissive: 0x5a0400,
        emissiveIntensity: 0.5,
      }),
      amber: physicalMaterial({ color: 0xd98a1c, roughness: 0.2, emissive: 0x3a2000 }),
      seat: physicalMaterial({ color: 0x2c2b28, roughness: 0.88 }),
      hose: physicalMaterial({ color: 0x151617, roughness: 0.6 }),
      wood: physicalMaterial({
        color: 0xb98b5e,
        roughness: 0.55,
        clearcoat: 0.25,
        clearcoatRoughness: 0.5,
      }),
      mat: physicalMaterial({ color: 0x222427, roughness: 0.95 }),
    };
  }

  // Each assembly gets its own copies, so one can be highlighted while the rest fade.
  app.createMaterials = function () {
    return {
      chassis: createMaterialSet(),
      engine: createMaterialSet(),
      wheels: createMaterialSet(),
      body: createMaterialSet(),
      drivetrain: createMaterialSet(),
      cabin: createMaterialSet(),
      table: createMaterialSet(),
    };
  };

  // Every option ranges from 0 to 1.
  app.updateMaterialSet = function (materials, options) {
    const { highlight, fade, headlights, tailLights, envIntensity } = options;
    const accent = new THREE.Color(ACCENT);

    Object.values(materials).forEach((material) => {
      const { base } = material.userData;
      material.color.copy(base.color).lerp(accent, highlight * HIGHLIGHT_TINT);
      material.emissive.copy(base.emissive).lerp(accent, highlight * HIGHLIGHT_GLOW);
      material.opacity = base.opacity * (1 - fade * FADE_STRENGTH);
      material.depthWrite = material.opacity > DEPTH_WRITE_MIN_OPACITY;
      material.envMapIntensity = envIntensity;
    });

    const { lens, red } = materials;
    lens.emissiveIntensity = lens.userData.base.emissiveIntensity + headlights * HEADLIGHT_GLOW;
    red.emissiveIntensity = red.userData.base.emissiveIntensity + tailLights * TAIL_LIGHT_GLOW;
  };
})((window.Portfolio = window.Portfolio || {}));
