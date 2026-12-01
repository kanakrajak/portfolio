(function (app) {
  'use strict';

  const MOBILE_MAX_WIDTH = 760;
  const MAX_FRAME_SECONDS = 0.05;
  const SCROLL_FOLLOW_SPEED = app.prefersReducedMotion ? 30 : 3.2;
  const NIGHT_FADE_SPEED = 2.5;
  const SPIN_SPEED = 0.16;
  const DRIVE_OFF_DISTANCE = 7.5;
  const HEADLIGHT_INTENSITY = 3.2;

  // Eases a value towards its target by a fraction of the remaining distance.
  function approach(value, target, speed, deltaTime) {
    return value + (target - value) * Math.min(1, deltaTime * speed);
  }

  // Wraps a positive angle to the range -PI to PI.
  function wrapAngle(angle) {
    return ((angle + Math.PI) % (Math.PI * 2)) - Math.PI;
  }

  // Matches the canvas to the window and shifts the view clear of the cards:
  // the vehicle sits to their right on desktop and above them on phones.
  function fitToWindow(camera, renderer) {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const isMobile = width < MOBILE_MAX_WIDTH;

    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.fov = isMobile ? 44 : 30;

    if (isMobile) {
      camera.setViewOffset(width, height, 0, height * 0.2, width, height);
    } else {
      camera.setViewOffset(width, height, -width * 0.19, 0, width, height);
    }
    camera.updateProjectionMatrix();
  }

  // Builds the scene and runs the render loop. Throws if WebGL is unavailable.
  app.startViewer = function ({ lenis, chapters, theme }) {
    const studio = app.createStudio(document.getElementById('stage'));
    const { renderer, scene } = studio;
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);

    const materials = app.createMaterials();
    const vehicle = app.createVehicle(materials);
    const table = app.buildWorkTable(materials.table);
    scene.add(vehicle.root, table);

    const labels = app.createLabels(vehicle, table);
    const controls = app.createControls({
      canvas: renderer.domElement,
      camera,
      vehicle,
      table,
      lenis,
    });

    window.addEventListener('resize', () => fitToWindow(camera, renderer));
    fitToWindow(camera, renderer);

    const clock = new THREE.Clock();
    let progress = 0;
    let night = theme.isNight() ? 1 : 0;
    let spin = 0;

    function updateLighting(headlights) {
      studio.setNight(night);
      vehicle.headlights.forEach((light) => {
        light.intensity = headlights * HEADLIGHT_INTENSITY;
      });
      vehicle.beams.forEach((beam) => {
        beam.material.opacity = headlights * (0.035 + 0.11 * night);
      });
    }

    function updateVehicle(pose, deltaTime) {
      if (!app.prefersReducedMotion) spin += deltaTime * SPIN_SPEED;

      const yaw = controls.updateYaw(deltaTime, pose.spin > 0.5);
      const distance = pose.drive * DRIVE_OFF_DISTANCE;

      vehicle.root.rotation.y = wrapAngle(spin) * pose.spin + yaw;
      vehicle.driveTo(distance);
      vehicle.explode(pose.exploded);
      studio.updateContactShadow({ x: distance, night, exploded: pose.exploded });
    }

    // The table rises through the floor and turns into place.
    function updateTable(pose) {
      table.visible = pose.table > 0.01;
      table.position.y = -1.4 * (1 - pose.table);
      table.rotation.y = 0.6 * (1 - pose.table);
    }

    function updateMaterials(pose, headlights) {
      Object.entries(materials).forEach(([assembly, materialSet]) => {
        const isTable = assembly === 'table';
        const highlight = isTable ? pose.table * 0.6 : pose.highlightOf(assembly);

        app.updateMaterialSet(materialSet, {
          highlight,
          fade: isTable ? 0 : pose.anyHighlight * (1 - highlight),
          headlights,
          tailLights: assembly === 'body' ? headlights : 0,
          envIntensity: 1 - 0.65 * night,
        });
      });
    }

    function getLabelOpacity(pose, assembly) {
      if (assembly === 'table') return pose.table;
      return Math.max(pose.labels, pose.highlightOf(assembly));
    }

    function renderFrame() {
      requestAnimationFrame(renderFrame);
      const deltaTime = Math.min(MAX_FRAME_SECONDS, clock.getDelta());

      progress = approach(progress, chapters.getProgress(), SCROLL_FOLLOW_SPEED, deltaTime);
      night = approach(night, theme.isNight() ? 1 : 0, NIGHT_FADE_SPEED, deltaTime);
      chapters.highlightNav(progress);

      const pose = app.sampleKeyframes(progress);
      const headlights = Math.max(pose.lights, night);
      camera.position.set(...pose.camera);
      camera.lookAt(...pose.target);

      updateLighting(headlights);
      updateVehicle(pose, deltaTime);
      updateTable(pose);
      updateMaterials(pose, headlights);

      renderer.render(scene, camera);
      labels.update(camera, (assembly) => getLabelOpacity(pose, assembly));
    }

    renderFrame();
  };
})((window.Portfolio = window.Portfolio || {}));
