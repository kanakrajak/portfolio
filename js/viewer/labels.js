(function (app) {
  'use strict';

  const MIN_VISIBLE_OPACITY = 0.02;

  // Where each label points, relative to the first part of its assembly.
  const ANCHORS = {
    chassis: [-1.75, 0.75, 0.45],
    engine: [1.5, 1.36, 0.3],
    wheels: [1.3, 0.8, 0.98],
    body: [-1, 1.3, 0.9],
    drivetrain: [-1.3, 0.5, 0.62],
    cabin: [-0.22, 1.12, 0.42],
    table: [0.55, 0.98, 0.3],
  };

  function createAnchor(parent, position) {
    const anchor = new THREE.Object3D();
    anchor.position.set(...position);
    parent.add(anchor);
    return anchor;
  }

  // Keeps the HTML part labels pinned to points on the 3D model.
  app.createLabels = function (vehicle, table) {
    const point = new THREE.Vector3();

    const labels = Object.entries(ANCHORS).map(([assembly, position]) => {
      const parent = assembly === 'table' ? table : vehicle.findAssembly(assembly);
      return {
        assembly,
        element: document.querySelector(`.part-label[data-assembly="${assembly}"]`),
        anchor: createAnchor(parent, position),
      };
    });

    // getOpacity receives an assembly name and returns 0 to 1.
    function update(camera, getOpacity) {
      labels.forEach(({ assembly, element, anchor }) => {
        const opacity = getOpacity(assembly);
        if (opacity < MIN_VISIBLE_OPACITY) {
          element.style.opacity = 0;
          return;
        }

        anchor.getWorldPosition(point).project(camera);
        const x = ((point.x + 1) / 2) * window.innerWidth;
        const y = ((1 - point.y) / 2) * window.innerHeight;
        element.style.opacity = opacity.toFixed(2);
        element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
    }

    return { update };
  };
})((window.Portfolio = window.Portfolio || {}));
