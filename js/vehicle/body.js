(function (app) {
  'use strict';

  const { ALONG_X, ALONG_Z, cylinder, extrude, mesh, polygon, rod, roundedBox, tube } =
    app.geometry;

  const SIDES = [-1, 1];
  const AXLE_POSITIONS = [-1.3, 1.3];
  const GRILLE_SLATS = 7;
  const RACK_BARS = 6;

  // Side profile of the lower body, with the wheel arches cut out.
  function createTubProfile() {
    const archRadius = 0.5;
    const archAngle = 0.547;

    const shape = new THREE.Shape();
    shape.moveTo(-2.05, 0.66);
    shape.lineTo(-1.727, 0.66);
    shape.absarc(-1.3, 0.4, archRadius, Math.PI - archAngle, archAngle, true);
    shape.lineTo(0.873, 0.66);
    shape.absarc(1.3, 0.4, archRadius, Math.PI - archAngle, archAngle, true);
    shape.lineTo(2.08, 0.66);
    shape.lineTo(2.12, 1.16);
    shape.lineTo(2.05, 1.22);
    shape.lineTo(0.8, 1.26);
    shape.lineTo(0.78, 1.3);
    shape.lineTo(-2.02, 1.3);
    shape.lineTo(-2.07, 1.24);
    shape.closePath();
    return shape;
  }

  function createFlareProfile() {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, 0.565, 0.42, Math.PI - 0.42, false);
    shape.absarc(0, 0, 0.5, Math.PI - 0.42, 0.42, true);
    shape.closePath();
    return shape;
  }

  function buildLowerBody({ amber, paint, red, trim }) {
    const part = new app.Part('body', [0, 1.25, 0]);

    part.add(
      { title: 'Lower body', description: 'Steel tub with cut wheel arches' },
      mesh(extrude(createTubProfile(), 1.72, 0.04), paint)
    );

    const flare = createFlareProfile();
    AXLE_POSITIONS.forEach((x) => {
      [1, -1].forEach((side) => {
        part.add(
          { title: 'Fender flare', description: 'Covers the wider off-road tyres' },
          mesh(extrude(flare, 0.16, 0.015), trim, [x, 0.4, side * 0.87])
        );
      });
    });

    SIDES.forEach((side) => {
      part.add(
        { title: 'Rock slider', description: 'Protects the sills off-road' },
        mesh(roundedBox(1.6, 0.08, 0.06, 0.02, 0.01), trim, [0, 0.7, side * 0.88])
      );
    });

    part.add(
      { title: 'Front bumper' },
      mesh(roundedBox(0.18, 0.2, 1.92, 0.04, 0.02), trim, [2.24, 0.66, 0])
    );
    part.add(
      { title: 'Rear bumper' },
      mesh(roundedBox(0.16, 0.18, 1.82, 0.04, 0.02), trim, [-2.17, 0.68, 0])
    );

    const bullBarHoop = [
      [2.34, 0.66, -0.62],
      [2.4, 1.0, -0.58],
      [2.42, 1.1, -0.3],
      [2.42, 1.1, 0.3],
      [2.4, 1.0, 0.58],
      [2.34, 0.66, 0.62],
    ];
    const bullBarUpright = [
      [2.42, 0.66, 0],
      [2.43, 1.08, 0],
    ];
    part.add(
      { title: 'Bull bar', description: 'Tubular front protection' },
      tube(bullBarHoop, 0.03, trim, 64),
      tube(bullBarUpright, 0.022, trim, 4)
    );

    [-0.6, 0.6].forEach((z) => {
      part.add(
        { title: 'Tow hook', description: 'Recovery point' },
        mesh(new THREE.TorusGeometry(0.05, 0.014, 8, 20), red, [2.34, 0.56, z], [0, Math.PI / 2, 0])
      );
    });

    SIDES.forEach((side) => {
      part.add(
        { title: 'Tail light' },
        mesh(roundedBox(0.03, 0.18, 0.09, 0.01, 0.006), red, [-2.12, 1.02, side * 0.76])
      );
      part.add(
        { title: 'Rear indicator' },
        mesh(roundedBox(0.03, 0.06, 0.09, 0.01, 0.006), amber, [-2.12, 0.88, side * 0.76])
      );
    });

    return part;
  }

  function createHeadlight(side) {
    const light = new THREE.SpotLight(0xfff1d6, 0, 16, 0.42, 0.65, 1.3);
    light.position.set(2.26, 0.98, side * 0.64);
    light.target.position.set(9, 0.1, side * 1.1);
    return light;
  }

  // Visible cone of light in front of a headlight. Its tip sits on the lens.
  function createBeam(side) {
    const cone = new THREE.ConeGeometry(0.95, 6, 28, 1, true);
    cone.translate(0, -3, 0);
    cone.rotateZ(Math.PI / 2);

    const beam = new THREE.Mesh(
      cone,
      new THREE.MeshBasicMaterial({
        color: 0xffe7b8,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    beam.position.set(2.26, 0.98, side * 0.64);
    beam.rotation.z = -0.05;
    return beam;
  }

  function buildFrontPanel({ amber, lens, paint, trim }) {
    const part = new app.Part('body', [1.15, 1.25, 0]);
    const headlights = [];
    const beams = [];
    const grille = { title: 'Grille', description: 'Lets air through to the radiator' };

    part.add(grille, mesh(roundedBox(0.06, 0.46, 1.02, 0.02, 0.01), trim, [2.19, 0.93, 0]));
    for (let i = 0; i < GRILLE_SLATS; i++) {
      const position = [2.22, 0.93, -0.36 + i * 0.12];
      part.add(grille, mesh(roundedBox(0.05, 0.38, 0.04, 0.01, 0.006), paint, position));
    }

    SIDES.forEach((side) => {
      const z = side * 0.64;
      part.add(
        { title: 'Headlight' },
        mesh(cylinder(0.115, 0.115, 0.07, 32), trim, [2.19, 0.98, z], ALONG_X)
      );
      part.add(
        { title: 'Headlight', description: 'Round sealed-beam lamp' },
        mesh(cylinder(0.098, 0.098, 0.02, 32), lens, [2.23, 0.98, z], ALONG_X)
      );
      part.add(
        { title: 'Indicator' },
        mesh(roundedBox(0.03, 0.06, 0.1, 0.01, 0.006), amber, [2.18, 0.8, z])
      );

      const headlight = createHeadlight(side);
      const beam = createBeam(side);
      part.addPlain(headlight, headlight.target, beam);
      headlights.push(headlight);
      beams.push(beam);
    });

    return { part, headlights, beams };
  }

  function addWindows(part, { glass, trim }) {
    const frontWindow = polygon([
      [0.62, 1.4],
      [0.52, 1.86],
      [-0.42, 1.88],
      [-0.42, 1.4],
    ]);
    const rearWindow = polygon([
      [-0.58, 1.4],
      [-0.58, 1.89],
      [-1.86, 1.91],
      [-1.86, 1.4],
    ]);

    SIDES.forEach((side) => {
      [frontWindow, rearWindow].forEach((shape) => {
        const pane = new THREE.Mesh(new THREE.ShapeGeometry(shape), glass);
        pane.position.z = side * 0.836;
        part.add({ title: 'Side window' }, pane);
      });
    });

    const windscreen = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 0.58), glass);
    windscreen.position.set(0.685, 1.64, 0);
    windscreen.rotation.set(0, Math.PI / 2, 0);
    windscreen.rotateOnWorldAxis(new THREE.Vector3(0, 0, 1), 0.21);
    part.add({ title: 'Windscreen' }, windscreen);

    const tailgateWindow = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.46), glass);
    tailgateWindow.position.set(-2.065, 1.66, 0);
    tailgateWindow.rotation.y = -Math.PI / 2;
    part.add({ title: 'Rear window' }, tailgateWindow);

    [-0.3, 0.3].forEach((z) => {
      part.add(
        { title: 'Wiper' },
        rod([0.71, 1.33, z - 0.25], [0.69, 1.4, z + 0.18], 0.008, trim, 6)
      );
    });
  }

  function buildUpperBody(materials) {
    const { paint, trim } = materials;
    const part = new app.Part('body', [0, 1.95, 0]);

    const shell = polygon([
      [-2.02, 1.3],
      [0.7, 1.3],
      [0.56, 1.96],
      [-1.98, 1.99],
    ]);
    part.add(
      { title: 'Cabin shell', description: 'Upper body around the crew' },
      mesh(extrude(shell, 1.66, 0.04), paint)
    );

    addWindows(part, materials);

    SIDES.forEach((side) => {
      part.add(
        { title: 'Mirror' },
        rod([0.6, 1.55, side * 0.83], [0.6, 1.6, side * 1.0], 0.014, trim, 8),
        mesh(roundedBox(0.05, 0.15, 0.2, 0.03, 0.015), trim, [0.6, 1.62, side * 1.06])
      );
    });

    const snorkelPath = [
      [1.05, 1.05, -0.94],
      [0.74, 1.22, -0.96],
      [0.64, 1.6, -0.96],
      [0.6, 2.05, -0.93],
    ];
    part.add(
      { title: 'Snorkel', description: 'Raised air intake for water crossings' },
      tube(snorkelPath, 0.042, trim, 40),
      mesh(roundedBox(0.16, 0.12, 0.12, 0.03, 0.02), trim, [0.62, 2.1, -0.93])
    );

    return part;
  }

  function buildRoofRack({ trim }) {
    const pieces = [];

    [-0.7, 0.7].forEach((z) => {
      pieces.push(mesh(cylinder(0.02, 0.02, 2.5, 10), trim, [-0.68, 2.1, z], ALONG_X));
    });

    for (let i = 0; i < RACK_BARS; i++) {
      const position = [-1.88 + i * 0.48, 2.1, 0];
      pieces.push(mesh(cylinder(0.016, 0.016, 1.4, 8), trim, position, ALONG_Z));
    }

    [-1.9, 0.5].forEach((x) => {
      [-0.7, 0.7].forEach((z) => {
        pieces.push(mesh(roundedBox(0.06, 0.1, 0.06, 0.02, 0.01), trim, [x, 2.04, z]));
      });
    });

    return new app.Part('body', [0, 2.65, 0]).add(
      { title: 'Roof rack', description: 'Load bars for kit and spares' },
      ...pieces
    );
  }

  function buildBonnet({ paint, trim }) {
    return new app.Part('body', [0.3, 2.3, 0])
      .add(
        { title: 'Bonnet', description: 'Opens for engine access' },
        mesh(roundedBox(1.3, 0.05, 1.62, 0.025, 0.015), paint, [1.43, 1.335, 0], [0, 0, -0.03])
      )
      .add(
        { title: 'Bonnet vent' },
        mesh(roundedBox(0.5, 0.025, 0.3, 0.02, 0.01), trim, [1.2, 1.37, -0.35])
      );
  }

  function buildDoor(x, width, side, { paint, trim }) {
    const handleX = x - width / 2 + 0.2;
    const hingeX = x + width / 2 - 0.06;
    const door = new app.Part('body', [0, 0.55, side * 1.35]);

    door.add(
      { title: 'Door', description: 'Steel door panel' },
      mesh(roundedBox(width, 0.56, 0.035, 0.03, 0.012), paint, [x, 0.99, side * 0.885])
    );
    door.add(
      { title: 'Door handle' },
      mesh(roundedBox(0.13, 0.03, 0.03, 0.012, 0.006), trim, [handleX, 1.16, side * 0.91])
    );
    [1.14, 0.84].forEach((y) => {
      door.add(
        { title: 'Door hinge' },
        mesh(roundedBox(0.06, 0.05, 0.03, 0.01, 0.006), trim, [hingeX, y, side * 0.905])
      );
    });

    return door;
  }

  // Also returns the headlights and their beams so the viewer can switch them on.
  app.buildBody = function (materials) {
    const front = buildFrontPanel(materials);

    const doors = SIDES.flatMap((side) => [
      buildDoor(0.08, 0.98, side, materials),
      buildDoor(-1.14, 0.98, side, materials),
    ]);

    return {
      parts: [
        buildLowerBody(materials),
        front.part,
        buildUpperBody(materials),
        buildRoofRack(materials),
        buildBonnet(materials),
        ...doors,
      ],
      headlights: front.headlights,
      beams: front.beams,
    };
  };
})((window.Portfolio = window.Portfolio || {}));
