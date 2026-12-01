(function (app) {
  'use strict';

  const { mesh, rod, roundedBox } = app.geometry;

  function buildSteeringWheel(material) {
    const wheel = mesh(new THREE.TorusGeometry(0.17, 0.02, 10, 36), material, [0.17, 1.56, 0.38]);
    wheel.rotation.set(0, Math.PI / 2, 0);
    wheel.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), 0.5);
    return wheel;
  }

  app.buildCabin = function (materials) {
    const { darkSteel, seat, trim } = materials;
    const cabin = new app.Part('cabin', [0, 0.35, 0]);

    cabin.add(
      { title: 'Cabin floor', description: 'Flat floor pan' },
      mesh(roundedBox(2.6, 0.04, 1.56, 0.02, 0.01), trim, [-0.62, 0.82, 0])
    );

    [-0.38, 0.38].forEach((z) => {
      const cushion = roundedBox(0.5, 0.13, 0.48, 0.05, 0.03);
      const backrest = roundedBox(0.12, 0.62, 0.48, 0.05, 0.03);
      const headrest = roundedBox(0.1, 0.16, 0.3, 0.04, 0.02);

      cabin.add(
        { title: 'Seat', description: 'Cushion, backrest and headrest set for posture and reach' },
        mesh(cushion, seat, [-0.22, 0.97, z]),
        mesh(backrest, seat, [-0.5, 1.32, z], [0, 0, 0.14]),
        mesh(headrest, seat, [-0.56, 1.72, z], [0, 0, 0.1])
      );
    });

    cabin.add(
      { title: 'Rear bench', description: 'Second-row seating' },
      mesh(roundedBox(0.5, 0.13, 1.3, 0.05, 0.03), seat, [-1.38, 0.97, 0]),
      mesh(roundedBox(0.12, 0.55, 1.3, 0.05, 0.03), seat, [-1.64, 1.28, 0], [0, 0, 0.12])
    );

    cabin.add(
      { title: 'Dashboard', description: "Controls kept inside the driver's easy reach zone" },
      mesh(roundedBox(0.3, 0.26, 1.56, 0.05, 0.03), trim, [0.5, 1.36, 0])
    );

    cabin.add(
      { title: 'Steering column' },
      rod([0.42, 1.4, 0.38], [0.18, 1.55, 0.38], 0.025, darkSteel)
    );

    cabin.add(
      { title: 'Steering wheel', description: 'Angled for a relaxed arm position' },
      buildSteeringWheel(trim)
    );

    cabin.add({ title: 'Gear lever' }, rod([0.08, 0.86, 0], [0.02, 1.05, 0], 0.015, darkSteel));

    return [cabin];
  };
})((window.Portfolio = window.Portfolio || {}));
