(function (app) {
  'use strict';

  const TEXTURE_SIZE = 512;

  // Draws a round gradient that fades out towards the edge. Stops are [offset, color].
  function radialTexture(innerRadius, stops) {
    const center = TEXTURE_SIZE / 2;
    const canvas = document.createElement('canvas');
    canvas.width = TEXTURE_SIZE;
    canvas.height = TEXTURE_SIZE;

    const context = canvas.getContext('2d');
    const gradient = context.createRadialGradient(
      center,
      center,
      innerRadius,
      center,
      center,
      center
    );
    stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
    context.fillStyle = gradient;
    context.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);

    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  }

  function floorPlane(width, depth, height, material) {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = height;
    return plane;
  }

  // Used if RoomEnvironment fails to load: a grey room with four softboxes.
  function createFallbackRoom() {
    const room = new THREE.Scene();
    room.add(
      new THREE.Mesh(
        new THREE.BoxGeometry(40, 40, 40),
        new THREE.MeshBasicMaterial({ color: 0x9a9ea5, side: THREE.BackSide })
      )
    );

    const softboxes = [
      { position: [0, 16, 0], size: [22, 8], brightness: 2.2 },
      { position: [-16, 6, 6], size: [4, 14], brightness: 1.4 },
      { position: [16, 6, -4], size: [4, 14], brightness: 1.6 },
      { position: [0, 4, -16], size: [20, 3], brightness: 0.8 },
    ];
    softboxes.forEach(({ position, size, brightness }) => {
      const softbox = new THREE.Mesh(
        new THREE.PlaneGeometry(...size),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(1, 1, 1).multiplyScalar(brightness),
          side: THREE.DoubleSide,
        })
      );
      softbox.position.set(...position);
      softbox.lookAt(0, 0, 0);
      room.add(softbox);
    });

    return room;
  }

  function createEnvironment(renderer) {
    const room = THREE.RoomEnvironment ? new THREE.RoomEnvironment() : createFallbackRoom();
    return new THREE.PMREMGenerator(renderer).fromScene(room, 0.04).texture;
  }

  function createRenderer(container) {
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);
    return renderer;
  }

  function createSun() {
    const sun = new THREE.DirectionalLight(0xffffff, 2.1);
    sun.position.set(4, 9, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.radius = 4;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.02;
    Object.assign(sun.shadow.camera, {
      left: -10,
      right: 12,
      top: 10,
      bottom: -10,
      near: 1,
      far: 34,
    });
    return sun;
  }

  function createGarageLamp() {
    const lamp = new THREE.SpotLight(0xfff3e0, 0, 24, 0.5, 0.75, 1.2);
    lamp.position.set(0, 9.5, 0.5);
    lamp.target.position.set(0, 0, 0);
    lamp.castShadow = true;
    lamp.shadow.mapSize.set(1024, 1024);
    return lamp;
  }

  // Pool of light on the floor around the vehicle.
  function createLightPool() {
    const material = new THREE.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      map: radialTexture(0, [
        [0, 'rgba(255, 255, 255, 0.95)'],
        [0.5, 'rgba(244, 245, 247, 0.6)'],
        [1, 'rgba(232, 234, 237, 0)'],
      ]),
    });
    return floorPlane(18, 18, 0, material);
  }

  // Invisible floor that only shows the shadows cast on it.
  function createShadowCatcher() {
    const floor = floorPlane(40, 40, 0.001, new THREE.ShadowMaterial({ opacity: 0.3 }));
    floor.receiveShadow = true;
    return floor;
  }

  // Soft dark patch directly under the vehicle.
  function createContactShadow() {
    const material = new THREE.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      opacity: 0.75,
      map: radialTexture(30, [
        [0, 'rgba(10, 12, 14, 0.75)'],
        [0.6, 'rgba(10, 12, 14, 0.25)'],
        [1, 'rgba(10, 12, 14, 0)'],
      ]),
    });
    return floorPlane(5.6, 2.9, 0.002, material);
  }

  // The renderer, lights and floor that the vehicle is shown in.
  app.createStudio = function (container) {
    const renderer = createRenderer(container);
    const scene = new THREE.Scene();
    scene.environment = createEnvironment(renderer);

    const ambient = new THREE.HemisphereLight(0xffffff, 0xaeb3ba, 0.35);
    const sun = createSun();
    const fill = new THREE.DirectionalLight(0xdfe6ff, 0.5);
    fill.position.set(-6, 4, -5);
    const lamp = createGarageLamp();
    scene.add(ambient, sun, fill, lamp, lamp.target);

    const lightPool = createLightPool();
    const contactShadow = createContactShadow();
    scene.add(lightPool, createShadowCatcher(), contactShadow);

    // night: 0 = day, 1 = night, or anything in between.
    function setNight(night) {
      renderer.toneMappingExposure = 1 - 0.3 * night;
      sun.intensity = 2.1 * (1 - 0.9 * night);
      ambient.intensity = 0.35 * (1 - 0.75 * night);
      fill.intensity = 0.5 * (1 - 0.5 * night);
      lamp.intensity = 2.4 * night;
      lightPool.material.color.setScalar(1 - 0.86 * night);
    }

    function updateContactShadow({ x, night, exploded }) {
      contactShadow.position.x = x;
      contactShadow.material.opacity = (0.75 - 0.25 * night) * (1 - exploded * 0.6);
    }

    return { renderer, scene, setNight, updateContactShadow };
  };
})((window.Portfolio = window.Portfolio || {}));
