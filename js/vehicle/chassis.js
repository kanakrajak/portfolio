(function (app) {
  'use strict';

  const { ALONG_X, cylinder, mesh, rod, roundedBox } = app.geometry;

  app.buildChassis = function (materials) {
    const { frame, steel } = materials;
    const chassis = new app.Part('chassis', [0, -0.08, 0]);

    [-0.42, 0.42].forEach((z) => {
      chassis.add(
        {
          title: 'Ladder frame',
          description: 'Boxed steel rails that carry every other assembly',
        },
        mesh(roundedBox(4.15, 0.16, 0.08, 0.02, 0.01), frame, [0, 0.66, z])
      );
    });

    [-1.95, -1.05, -0.1, 0.85, 1.85].forEach((x) => {
      chassis.add(
        { title: 'Crossmember', description: 'Ties the two frame rails together' },
        mesh(roundedBox(0.08, 0.1, 0.84, 0.02, 0.01), frame, [x, 0.66, 0])
      );
    });

    chassis.add(
      { title: 'Fuel tank', description: 'Mounted between the rear frame rails' },
      mesh(roundedBox(0.72, 0.28, 0.62, 0.06, 0.03), frame, [-1.5, 0.52, 0])
    );

    chassis.add(
      { title: 'Silencer', description: 'Exhaust muffler' },
      mesh(cylinder(0.09, 0.09, 0.62), steel, [-0.75, 0.5, 0.3], ALONG_X)
    );

    chassis.add(
      { title: 'Exhaust pipe', description: 'Runs under the floor to the rear' },
      rod([0.9, 0.55, 0.3], [-0.44, 0.52, 0.3], 0.028, steel),
      rod([-1.06, 0.5, 0.3], [-2.15, 0.5, 0.32], 0.03, steel)
    );

    return [chassis];
  };
})((window.Portfolio = window.Portfolio || {}));
