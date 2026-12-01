(function (app) {
  'use strict';

  const WHEEL_RADIUS = 0.4;

  // Builds the complete vehicle from its assemblies.
  app.createVehicle = function (materials) {
    const wheels = app.buildWheels(materials.wheels);
    const body = app.buildBody(materials.body);

    const parts = [
      ...app.buildChassis(materials.chassis),
      ...app.buildCabin(materials.cabin),
      ...app.buildDrivetrain(materials.drivetrain),
      ...app.buildEngine(materials.engine),
      ...wheels.parts,
      ...body.parts,
    ];

    const root = new THREE.Group();
    parts.forEach((part) => root.add(part.group));

    return {
      root,
      headlights: body.headlights,
      beams: body.beams,

      explode(amount) {
        parts.forEach((part) => part.explode(amount));
      },

      // Moves the vehicle forward, rolling the wheels to match the distance.
      driveTo(distance) {
        root.position.x = distance;
        wheels.roadWheels.forEach(({ wheel, side }) => {
          wheel.rotation.z = (-side * distance) / WHEEL_RADIUS;
        });
      },

      // First part of an assembly, used to anchor its label.
      findAssembly(assembly) {
        return root.children.find((group) => group.userData.assembly === assembly);
      },
    };
  };
})((window.Portfolio = window.Portfolio || {}));
