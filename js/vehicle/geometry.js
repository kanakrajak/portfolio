// Geometry and mesh helpers shared by the vehicle parts.
// Axes: +X is the front of the vehicle, +Y is up, +Z is its right-hand side.
(function (app) {
  'use strict';

  const MIN_DEPTH = 0.002;

  // Extrudes a 2D shape along Z, centred on z = 0. The depth includes the bevels.
  function extrude(shape, depth, bevel = 0.02, curveSegments = 24) {
    const innerDepth = Math.max(MIN_DEPTH, depth - 2 * bevel);
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: innerDepth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 3,
      curveSegments,
    });
    geometry.translate(0, 0, -innerDepth / 2);
    return geometry;
  }

  function roundedBox(width, height, depth, cornerRadius = 0.04, bevel = 0.02) {
    const x = width / 2 - bevel;
    const y = height / 2 - bevel;
    const r = Math.min(cornerRadius, x * 0.99, y * 0.99);

    const shape = new THREE.Shape();
    shape.moveTo(-x + r, -y);
    shape.lineTo(x - r, -y);
    shape.quadraticCurveTo(x, -y, x, -y + r);
    shape.lineTo(x, y - r);
    shape.quadraticCurveTo(x, y, x - r, y);
    shape.lineTo(-x + r, y);
    shape.quadraticCurveTo(-x, y, -x, y - r);
    shape.lineTo(-x, -y + r);
    shape.quadraticCurveTo(-x, -y, -x + r, -y);

    return extrude(shape, depth, bevel, 5);
  }

  function cylinder(radiusTop, radiusBottom, height, segments = 24) {
    return new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments);
  }

  function polygon(points) {
    const shape = new THREE.Shape();
    points.forEach(([x, y], index) => (index ? shape.lineTo(x, y) : shape.moveTo(x, y)));
    shape.closePath();
    return shape;
  }

  // Revolves a list of [radius, height] points around the Y axis.
  function lathe(profile, segments) {
    const points = profile.map(([radius, height]) => new THREE.Vector2(radius, height));
    return new THREE.LatheGeometry(points, segments);
  }

  function coil(radius, height, turns, wireRadius) {
    const helix = new THREE.Curve();
    helix.getPoint = (t, target = new THREE.Vector3()) => {
      const angle = t * Math.PI * 2 * turns;
      return target.set(Math.cos(angle) * radius, t * height, Math.sin(angle) * radius);
    };
    return new THREE.TubeGeometry(helix, 110, wireRadius, 6, false);
  }

  function mesh(geometry, material, position = [0, 0, 0], rotation = [0, 0, 0]) {
    const object = new THREE.Mesh(geometry, material);
    object.position.set(...position);
    object.rotation.set(...rotation);
    object.castShadow = true;
    object.receiveShadow = true;
    return object;
  }

  // Straight round bar between two points.
  function rod(from, to, radius, material, segments = 14) {
    const start = new THREE.Vector3(...from);
    const span = new THREE.Vector3(...to).sub(start);

    const object = new THREE.Mesh(cylinder(radius, radius, span.length(), segments), material);
    object.position.copy(start).addScaledVector(span, 0.5);
    object.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), span.normalize());
    object.castShadow = true;
    return object;
  }

  // Bent pipe running through a list of points.
  function tube(points, radius, material, segments = 48) {
    const path = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
    const object = new THREE.Mesh(
      new THREE.TubeGeometry(path, segments, radius, 10, false),
      material
    );
    object.castShadow = true;
    return object;
  }

  app.geometry = {
    // Rotations that lay an upright cylinder along the X or Z axis.
    ALONG_X: [0, 0, Math.PI / 2],
    ALONG_Z: [Math.PI / 2, 0, 0],

    extrude,
    roundedBox,
    cylinder,
    polygon,
    lathe,
    coil,
    mesh,
    rod,
    tube,
  };
})((window.Portfolio = window.Portfolio || {}));
