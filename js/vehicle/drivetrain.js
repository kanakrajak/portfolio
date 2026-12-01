(function (app) {
  'use strict';

  const { ALONG_X, ALONG_Z, coil, cylinder, mesh, rod, roundedBox } = app.geometry;

  const FRONT_AXLE_X = 1.3;
  const REAR_AXLE_X = -1.3;

  function addAxle(part, x, materials) {
    const { darkSteel, red, steel, trim } = materials;

    // Covers and dampers sit on the side of the axle facing the middle of the vehicle.
    const inward = x > 0 ? -1 : 1;

    part.add(
      { title: 'Beam axle', description: 'Live axle carrying the wheels' },
      mesh(cylinder(0.05, 0.05, 1.42, 20), darkSteel, [x, 0.4, 0], ALONG_Z)
    );

    const differential = mesh(new THREE.SphereGeometry(0.15, 28, 18), darkSteel, [x, 0.4, -0.08]);
    differential.scale.set(1, 0.9, 1.15);
    part.add(
      {
        title: 'Differential',
        description: 'Lets left and right wheels turn at different speeds',
      },
      differential
    );

    part.add(
      { title: 'Differential cover' },
      mesh(cylinder(0.1, 0.1, 0.03, 28), darkSteel, [x + inward * 0.1, 0.4, -0.08], ALONG_X)
    );

    [-1, 1].forEach((side) => {
      part.add(
        { title: 'Wheel hub' },
        mesh(cylinder(0.085, 0.085, 0.12, 20), darkSteel, [x, 0.4, side * 0.64], ALONG_Z)
      );

      part.add(
        { title: 'Brake disc' },
        mesh(cylinder(0.16, 0.16, 0.022, 32), steel, [x, 0.4, side * 0.66], ALONG_Z)
      );

      const spring = new THREE.Mesh(coil(0.075, 0.2, 5.5, 0.013), red);
      spring.position.set(x, 0.45, side * 0.42);
      spring.castShadow = true;
      part.add(
        { title: 'Coil spring', description: 'Suspension spring between axle and frame' },
        spring
      );

      const upperMount = [x + inward * 0.24, 0.66, side * 0.46];
      part.add(
        { title: 'Shock absorber', description: 'Damps spring movement over rough ground' },
        rod([x + inward * 0.16, 0.42, side * 0.5], upperMount, 0.022, steel),
        rod([x + inward * 0.2, 0.52, side * 0.49], upperMount, 0.032, trim)
      );
    });
  }

  function buildRearAxle(materials) {
    const part = new app.Part('drivetrain', [-0.9, -0.02, 0]);
    addAxle(part, REAR_AXLE_X, materials);
    return part.add(
      { title: 'Rear propeller shaft', description: 'Carries drive to the rear axle' },
      rod([-1.15, 0.4, -0.08], [-0.28, 0.56, 0], 0.035, materials.steel)
    );
  }

  function buildFrontAxle(materials) {
    const part = new app.Part('drivetrain', [0.9, -0.02, 0]);
    addAxle(part, FRONT_AXLE_X, materials);
    return part.add(
      { title: 'Front propeller shaft', description: 'Carries drive to the front axle' },
      rod([1.15, 0.4, -0.08], [0.1, 0.56, 0], 0.035, materials.steel)
    );
  }

  function buildTransmission({ aluminium, trim }) {
    return new app.Part('drivetrain', [0, 0.95, 0])
      .add(
        { title: 'Gearbox', description: 'Manual transmission' },
        mesh(roundedBox(0.56, 0.28, 0.3, 0.05, 0.03), aluminium, [0.5, 0.74, 0])
      )
      .add(
        {
          title: 'Transfer case',
          description: 'Splits power between front and rear axles (4x4)',
        },
        mesh(roundedBox(0.3, 0.3, 0.36, 0.05, 0.03), aluminium, [0.06, 0.62, 0])
      )
      .addPlain(mesh(cylinder(0.05, 0.05, 0.12, 16), trim, [0.3, 0.92, 0]));
  }

  app.buildDrivetrain = function (materials) {
    return [buildRearAxle(materials), buildFrontAxle(materials), buildTransmission(materials)];
  };
})((window.Portfolio = window.Portfolio || {}));
