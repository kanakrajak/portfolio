(function (app) {
  'use strict';

  const { ALONG_X, ALONG_Z, cylinder, mesh, roundedBox, tube } = app.geometry;

  const CYLINDER_COUNT = 4;
  const VALVE_COVER_RIBS = 5;
  const FAN_BLADES = 7;

  function addBlock(engine, { aluminium, darkSteel, trim }) {
    engine.add(
      { title: 'Engine block', description: 'Cast aluminium, inline four-cylinder' },
      mesh(roundedBox(0.64, 0.38, 0.46, 0.04, 0.02), aluminium, [1.45, 0.93, 0])
    );
    engine.add(
      { title: 'Oil sump' },
      mesh(roundedBox(0.6, 0.12, 0.4, 0.03, 0.02), darkSteel, [1.45, 0.69, 0])
    );
    engine.add(
      { title: 'Cylinder head' },
      mesh(roundedBox(0.66, 0.12, 0.42, 0.03, 0.02), aluminium, [1.45, 1.18, 0])
    );
    engine.add(
      { title: 'Valve cover' },
      mesh(roundedBox(0.62, 0.1, 0.34, 0.04, 0.02), trim, [1.45, 1.28, 0])
    );

    for (let i = 0; i < VALVE_COVER_RIBS; i++) {
      engine.add(
        { title: 'Valve cover' },
        mesh(roundedBox(0.02, 0.02, 0.3, 0.008, 0.004), trim, [1.21 + i * 0.12, 1.34, 0])
      );
    }
  }

  function addIntakeAndExhaust(engine, { aluminium, darkSteel, trim }) {
    for (let i = 0; i < CYLINDER_COUNT; i++) {
      const x = 1.24 + i * 0.14;

      const intakePath = [
        [x, 1.2, 0.21],
        [x, 1.26, 0.3],
        [x, 1.31, 0.36],
      ];
      engine.add({ title: 'Intake runner' }, tube(intakePath, 0.025, aluminium, 12));

      const exhaustPath = [
        [x, 1.12, -0.21],
        [x, 1.04, -0.3],
        [x - 0.05, 0.92, -0.33],
      ];
      engine.add({ title: 'Exhaust manifold' }, tube(exhaustPath, 0.025, darkSteel, 12));
    }

    engine.add(
      { title: 'Intake plenum' },
      mesh(cylinder(0.06, 0.06, 0.66, 20), aluminium, [1.45, 1.31, 0.38], ALONG_X)
    );
    engine.add(
      { title: 'Air filter' },
      mesh(cylinder(0.12, 0.12, 0.28, 28), trim, [1.18, 1.3, -0.4], ALONG_Z)
    );
  }

  function addAccessories(engine, { aluminium, darkSteel }) {
    engine.add(
      { title: 'Alternator' },
      mesh(cylinder(0.07, 0.07, 0.12, 20), aluminium, [1.83, 1.02, 0.18], ALONG_X)
    );

    const pulleys = [
      { radius: 0.09, y: 0.82, z: 0 },
      { radius: 0.07, y: 1.12, z: 0 },
      { radius: 0.06, y: 0.98, z: -0.16 },
    ];
    pulleys.forEach(({ radius, y, z }) => {
      engine.add(
        { title: 'Pulley', description: 'Belt drive for the engine accessories' },
        mesh(cylinder(radius, radius, 0.03), darkSteel, [1.79, y, z], ALONG_X)
      );
    });
  }

  function addCooling(engine, { darkSteel, hose, trim }) {
    engine.add(
      { title: 'Fan hub' },
      mesh(cylinder(0.05, 0.05, 0.04, 16), darkSteel, [1.88, 1.05, 0], ALONG_X)
    );

    for (let i = 0; i < FAN_BLADES; i++) {
      const angle = (i / FAN_BLADES) * Math.PI * 2;
      const blade = mesh(
        roundedBox(0.012, 0.16, 0.06, 0.005, 0.003),
        trim,
        [1.9, 1.05 + Math.cos(angle) * 0.1, Math.sin(angle) * 0.1],
        [-angle, 0, 0]
      );
      blade.rotateY(0.35);
      engine.add({ title: 'Cooling fan' }, blade);
    }

    engine.add(
      { title: 'Radiator', description: 'Cools the engine coolant' },
      mesh(roundedBox(0.06, 0.52, 0.76, 0.02, 0.01), darkSteel, [2.0, 1.02, 0])
    );

    const hosePath = [
      [1.97, 1.22, 0.25],
      [1.85, 1.28, 0.22],
      [1.7, 1.24, 0.15],
    ];
    engine.add({ title: 'Coolant hose' }, tube(hosePath, 0.025, hose, 16));
  }

  app.buildEngine = function (materials) {
    const engine = new app.Part('engine', [0.25, 1.15, 0]);
    addBlock(engine, materials);
    addIntakeAndExhaust(engine, materials);
    addAccessories(engine, materials);
    addCooling(engine, materials);
    return [engine];
  };
})((window.Portfolio = window.Portfolio || {}));
