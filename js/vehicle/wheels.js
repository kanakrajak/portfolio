(function (app) {
  'use strict';

  const { ALONG_Z, cylinder, extrude, lathe, mesh, roundedBox } = app.geometry;
  const { describe } = app;

  const TYRE_PROFILE = [
    [0.265, -0.12],
    [0.33, -0.128],
    [0.37, -0.122],
    [0.392, -0.1],
    [0.4, -0.06],
    [0.4, 0.06],
    [0.392, 0.1],
    [0.37, 0.122],
    [0.33, 0.128],
    [0.265, 0.12],
  ];

  const RIM_PROFILE = [
    [0.255, -0.11],
    [0.285, -0.112],
    [0.29, -0.095],
    [0.262, -0.07],
    [0.262, 0.07],
    [0.29, 0.095],
    [0.285, 0.112],
    [0.255, 0.11],
  ];

  const LUGS_PER_ROW = 30;
  const STUD_COUNT = 6;
  const FULL_TURN = Math.PI * 2;

  function circularHole(x, y, radius) {
    const hole = new THREE.Path();
    hole.absarc(x, y, radius, 0, FULL_TURN, true);
    return hole;
  }

  function createWheelDisc() {
    const disc = new THREE.Shape();
    disc.absarc(0, 0, 0.264, 0, FULL_TURN, false);

    for (let i = 0; i < STUD_COUNT; i++) {
      const angle = (i / STUD_COUNT) * FULL_TURN;
      disc.holes.push(circularHole(Math.cos(angle) * 0.17, Math.sin(angle) * 0.17, 0.034));
    }
    disc.holes.push(circularHole(0, 0, 0.055));

    return extrude(disc, 0.022, 0.006);
  }

  function createGeometries() {
    return {
      tyre: lathe(TYRE_PROFILE, 72),
      rim: lathe(RIM_PROFILE, 56),
      disc: createWheelDisc(),
      lug: roundedBox(0.085, 0.042, 0.1, 0.015, 0.008),
      nut: cylinder(0.013, 0.013, 0.03, 6),
    };
  }

  // Two rows of tread blocks, offset by half a block and angled opposite ways.
  function createTread(geometry, material) {
    const tread = new THREE.InstancedMesh(geometry, material, LUGS_PER_ROW * 2);
    const placer = new THREE.Object3D();

    for (let row = 0; row < 2; row++) {
      const isOuter = row === 1;
      for (let i = 0; i < LUGS_PER_ROW; i++) {
        const angle = ((i + (isOuter ? 0.5 : 0)) / LUGS_PER_ROW) * FULL_TURN;
        placer.position.set(
          Math.cos(angle) * 0.415,
          Math.sin(angle) * 0.415,
          isOuter ? 0.058 : -0.058
        );
        placer.rotation.set(0, 0, angle - Math.PI / 2);
        placer.rotateY(isOuter ? 0.28 : -0.28);
        placer.updateMatrix();
        tread.setMatrixAt(row * LUGS_PER_ROW + i, placer.matrix);
      }
    }

    tread.castShadow = true;
    return tread;
  }

  function createWheel(geometries, { darkSteel, rim, rubber, steel }) {
    const { tyre, rim: rimGeometry, disc, lug, nut } = geometries;
    const wheel = new THREE.Group();

    wheel.add(
      describe(
        mesh(tyre, rubber, [0, 0, 0], ALONG_Z),
        'Off-road tyre',
        'All-terrain tread for mud, sand and rock'
      ),
      describe(createTread(lug, rubber), 'Tread blocks', 'Staggered lugs for grip off-road'),
      describe(mesh(rimGeometry, rim, [0, 0, 0], ALONG_Z), 'Steel wheel', 'Six-stud steel rim'),
      describe(mesh(disc, rim, [0, 0, 0.045]), 'Steel wheel', 'Six-stud steel rim'),
      describe(mesh(cylinder(0.07, 0.08, 0.06), darkSteel, [0, 0, 0.08], ALONG_Z), 'Hub cap'),
      describe(
        mesh(cylinder(0.16, 0.16, 0.05, 32), darkSteel, [0, 0, -0.06], ALONG_Z),
        'Brake drum'
      )
    );

    for (let i = 0; i < STUD_COUNT; i++) {
      const angle = (i / STUD_COUNT) * FULL_TURN + Math.PI / 6;
      const position = [Math.cos(angle) * 0.1, Math.sin(angle) * 0.1, 0.07];
      wheel.add(describe(mesh(nut, steel, position, ALONG_Z), 'Wheel nut'));
    }

    return wheel;
  }

  // Also returns the four road wheels so the viewer can roll them.
  app.buildWheels = function (materials) {
    const geometries = createGeometries();
    const parts = [];
    const roadWheels = [];

    [1.3, -1.3].forEach((x) => {
      [1, -1].forEach((side) => {
        const wheel = createWheel(geometries, materials);
        wheel.position.set(x, 0.4, side * 0.78);
        if (side < 0) wheel.rotation.y = Math.PI;

        roadWheels.push({ wheel, side });
        parts.push(new app.Part('wheels', [0, 0, side * 1.25]).addPlain(wheel));
      });
    });

    const spare = createWheel(geometries, materials);
    spare.position.set(-2.24, 1.16, 0);
    spare.rotation.y = -Math.PI / 2;
    parts.push(
      new app.Part('wheels', [-1.1, 0.2, 0]).add(
        { title: 'Spare wheel', description: 'Carried on the rear door' },
        spare
      )
    );

    return { parts, roadWheels };
  };
})((window.Portfolio = window.Portfolio || {}));
