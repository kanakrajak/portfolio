(function (app) {
  'use strict';

  const DRAG_SENSITIVITY = 0.008;
  const CLICK_TOLERANCE_PX = 6;
  const HOVER_INTERVAL_MS = 90;
  const TOOLTIP_DURATION_MS = 4200;
  const TOOLTIP_MARGIN_X = 150;
  const TOOLTIP_MARGIN_TOP = 120;

  // Parts faded below this opacity can't be clicked.
  const MIN_PICKABLE_OPACITY = 0.4;

  const ASSEMBLY_NAMES = {
    chassis: 'Frame · Education',
    engine: 'Engine · Skills',
    wheels: 'Wheels · Vehicle Factory',
    body: 'Body · Ordnance Factory',
    drivetrain: 'Drivetrain · Railways',
    cabin: 'Cabin · Project',
    table: 'Project · Ergonomic table',
  };

  function createTooltip() {
    const element = document.getElementById('part-tooltip');
    const titleElement = element.querySelector('b');
    const descriptionElement = element.querySelector('p');
    const assemblyElement = element.querySelector('small');
    let hideTimer = null;

    const hide = () => element.classList.remove('is-visible');

    function show({ spec, assembly }, x, y) {
      const { title, description } = spec || { title: 'Part', description: '' };
      titleElement.textContent = title;
      descriptionElement.textContent = description;
      descriptionElement.style.display = description ? '' : 'none';
      assemblyElement.textContent = ASSEMBLY_NAMES[assembly] || '';

      const left = app.clamp(x, TOOLTIP_MARGIN_X, window.innerWidth - TOOLTIP_MARGIN_X);
      element.style.left = `${left}px`;
      element.style.top = `${Math.max(TOOLTIP_MARGIN_TOP, y)}px`;
      element.classList.add('is-visible');

      clearTimeout(hideTimer);
      hideTimer = setTimeout(hide, TOOLTIP_DURATION_MS);
    }

    return { show, hide, isVisible: () => element.classList.contains('is-visible') };
  }

  // Walks up from a mesh to find its tooltip text and the assembly it belongs to.
  function identify(object) {
    let spec = null;
    let assembly = null;
    for (let node = object; node; node = node.parent) {
      spec = spec || node.userData.spec;
      assembly = assembly || node.userData.assembly;
    }
    return spec || assembly ? { spec, assembly } : null;
  }

  // Returns a function that finds the part under a point on the screen.
  function createPicker(camera, vehicle, table) {
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    return function pick(x, y) {
      pointer.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);

      const targets = table.visible ? [vehicle.root, table] : [vehicle.root];
      for (const { object } of raycaster.intersectObjects(targets, true)) {
        if (object.material.opacity < MIN_PICKABLE_OPACITY) continue;

        const part = identify(object);
        if (part) return part;
      }
      return null;
    };
  }

  // Drag to turn the vehicle, click a part to inspect it.
  app.createControls = function ({ canvas, camera, vehicle, table, lenis }) {
    const tooltip = createTooltip();
    const pick = createPicker(camera, vehicle, table);

    let yaw = 0;
    let yawVelocity = 0;
    let isDragging = false;
    let dragDistance = 0;
    let lastX = 0;
    let lastHoverCheck = 0;

    canvas.addEventListener('pointerdown', (event) => {
      isDragging = true;
      dragDistance = 0;
      lastX = event.clientX;
      canvas.classList.add('is-dragging');
      tooltip.hide();
    });

    window.addEventListener('pointermove', (event) => {
      if (isDragging) {
        const deltaX = event.clientX - lastX;
        lastX = event.clientX;
        dragDistance += Math.abs(deltaX);
        yaw += deltaX * DRAG_SENSITIVITY;
        yawVelocity = deltaX * 0.4;
        return;
      }

      if (event.target !== canvas || event.pointerType !== 'mouse') return;

      // Raycasting is expensive, so hover checks are throttled.
      const now = performance.now();
      if (now - lastHoverCheck > HOVER_INTERVAL_MS) {
        lastHoverCheck = now;
        canvas.classList.toggle('is-over-part', Boolean(pick(event.clientX, event.clientY)));
      }
    });

    window.addEventListener('pointerup', (event) => {
      if (!isDragging) return;
      isDragging = false;
      canvas.classList.remove('is-dragging');

      if (dragDistance < CLICK_TOLERANCE_PX && event.target === canvas) {
        const part = pick(event.clientX, event.clientY);
        if (part) tooltip.show(part, event.clientX, event.clientY);
      }
    });

    if (lenis) {
      lenis.on('scroll', () => {
        if (tooltip.isVisible() && Math.abs(lenis.velocity || 0) > 2) tooltip.hide();
      });
    }

    // Returns the extra turn the visitor has added. After a drag the vehicle coasts
    // for a moment, then eases back to the chapter's pose unless it is spinning freely.
    function updateYaw(deltaTime, isSpinningFreely) {
      if (!isDragging) {
        yawVelocity *= Math.pow(0.05, deltaTime);
        yaw += yawVelocity * deltaTime * 0.02;
        if (!isSpinningFreely) yaw *= Math.pow(0.4, deltaTime);
      }
      return yaw;
    }

    return { updateYaw };
  };
})((window.Portfolio = window.Portfolio || {}));
