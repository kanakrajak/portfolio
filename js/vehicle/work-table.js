(function (app) {
  'use strict';

  const { ALONG_X, cylinder, mesh, rod, roundedBox } = app.geometry;

  // The ergonomic work table from the Project chapter. It stands beside the vehicle.
  app.buildWorkTable = function ({ darkSteel, mat, red, steel, trim, wood }) {
    const table = new app.Part('table', [0, 0, 0]);

    table.add(
      { title: 'Work surface', description: "Ergonomic work table, Kanak's project" },
      mesh(roundedBox(1.5, 0.05, 0.8, 0.03, 0.015), wood, [0, 0.95, 0])
    );
    table.add(
      { title: 'Front edge', description: 'Rounded so the forearms rest without pressure' },
      mesh(roundedBox(1.5, 0.035, 0.05, 0.015, 0.01), trim, [0, 0.935, 0.41])
    );

    [-0.6, 0.6].forEach((x) => {
      table.add(
        { title: 'Telescopic leg', description: 'Height-adjustable for different operators' },
        mesh(roundedBox(0.08, 0.48, 0.08, 0.015, 0.008), darkSteel, [x, 0.29, 0]),
        mesh(roundedBox(0.06, 0.42, 0.06, 0.012, 0.006), steel, [x, 0.7, 0])
      );
      table.add(
        { title: 'Foot', description: 'Wide base for stability' },
        mesh(roundedBox(0.08, 0.05, 0.72, 0.02, 0.01), darkSteel, [x, 0.025, 0])
      );
      table.add(
        { title: 'Top support' },
        mesh(roundedBox(0.06, 0.04, 0.7, 0.015, 0.008), darkSteel, [x, 0.91, 0])
      );
      table.addPlain(mesh(cylinder(0.018, 0.018, 0.03, 12), red, [x + 0.05, 0.5, 0], ALONG_X));
    });

    table.add(
      { title: 'Cross brace', description: 'Keeps the frame rigid' },
      rod([-0.6, 0.42, -0.22], [0.6, 0.42, -0.22], 0.022, darkSteel)
    );
    table.add(
      { title: 'Footrest', description: 'Supports posture during long tasks' },
      mesh(roundedBox(1.0, 0.03, 0.22, 0.01, 0.006), mat, [0, 0.18, 0.18], [0.3, 0, 0])
    );
    table.add(
      {
        title: 'Anti-fatigue mat',
        description: 'Cushions the floor where the operator stands',
      },
      mesh(roundedBox(1.6, 0.02, 0.8, 0.02, 0.008), mat, [0, 0.012, 0.95])
    );
    table.add(
      { title: 'Height control' },
      mesh(roundedBox(0.14, 0.05, 0.08, 0.02, 0.01), trim, [0.6, 0.93, 0.42])
    );

    table.group.position.set(-0.5, 0, 3.1);
    return table.group;
  };
})((window.Portfolio = window.Portfolio || {}));
