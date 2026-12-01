(function (app) {
  'use strict';

  // One keyframe per chapter; the viewer blends between neighbours as you scroll.
  //
  //   camera, target  camera position and the point it looks at
  //   exploded        1 = parts pulled apart, 0 = assembled
  //   spin            1 = the vehicle turns on its own
  //   labels          1 = show every assembly label
  //   highlight       assembly to light up while the others fade
  //   table           1 = show the ergonomic work table
  //   lights          1 = headlights on
  //   drive           1 = the vehicle has driven off
  const KEYFRAMES = [
    // Intro
    { camera: [6.2, 2.3, 7.1], target: [0, 0.95, 0], spin: 1 },
    // Teardown
    { camera: [8.6, 5.4, 9.2], target: [0, 1.7, 0], exploded: 1, labels: 1 },
    // Frame: education
    { camera: [4.4, 7.4, 5.4], target: [-0.3, 0.6, 0], exploded: 1, highlight: 'chassis' },
    // Engine: skills
    { camera: [4.9, 3.5, 3.4], target: [1.6, 2.1, 0], exploded: 1, highlight: 'engine' },
    // Wheels: Vehicle Factory
    { camera: [3.6, 1.3, 6.6], target: [1.3, 0.5, 1.7], exploded: 1, highlight: 'wheels' },
    // Body: Ordnance Factory
    { camera: [-5.8, 5.6, 6.4], target: [0, 2.6, 0.4], exploded: 1, highlight: 'body' },
    // Drivetrain: Railways
    { camera: [-4.8, 1.5, -5.4], target: [-0.4, 0.45, 0], exploded: 1, highlight: 'drivetrain' },
    // Cabin: ergonomic table project
    { camera: [-1.4, 4.4, 8.8], target: [-0.5, 1, 1.6], exploded: 1, highlight: 'cabin', table: 1 },
    // Assembled: contact
    { camera: [-6.4, 2.1, 6.9], target: [0, 0.95, 0], lights: 1 },
    // Drives off
    { camera: [-5.4, 2.4, 7.6], target: [3.6, 0.9, 0], lights: 1, drive: 1 },
  ];

  // Blends the two keyframes either side of a chapter progress value.
  app.sampleKeyframes = function (progress) {
    const last = KEYFRAMES.length - 1;
    const index = app.clamp(Math.floor(progress), 0, last);
    const from = KEYFRAMES[index];
    const to = KEYFRAMES[Math.min(last, index + 1)];
    const t = app.smoothstep(app.clamp(progress - index, 0, 1));

    const blend = (key) => app.lerp(from[key] || 0, to[key] || 0, t);
    const blendPoint = (key) => from[key].map((value, axis) => app.lerp(value, to[key][axis], t));
    const highlightOf = (assembly) =>
      (from.highlight === assembly ? 1 - t : 0) + (to.highlight === assembly ? t : 0);

    return {
      camera: blendPoint('camera'),
      target: blendPoint('target'),
      exploded: app.smoothstep(blend('exploded')),
      spin: blend('spin'),
      labels: blend('labels'),
      table: app.smoothstep(blend('table')),
      lights: blend('lights'),
      drive: app.smoothstep(blend('drive')),
      highlightOf,
      anyHighlight: (from.highlight ? 1 - t : 0) + (to.highlight ? t : 0),
    };
  };
})((window.Portfolio = window.Portfolio || {}));
