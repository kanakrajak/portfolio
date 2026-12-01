(function (app) {
  'use strict';

  // Attaches the text shown in the tooltip when an object is clicked.
  app.describe = function (object, title, description = '') {
    object.userData.spec = { title, description };
    return object;
  };

  // A rigid piece of the vehicle: its objects move together in the exploded view.
  app.Part = class Part {
    constructor(assembly, explodeOffset) {
      this.group = new THREE.Group();
      this.group.userData.assembly = assembly;
      this.explodeOffset = new THREE.Vector3(...explodeOffset);
    }

    // Adds objects that share one tooltip.
    add({ title, description }, ...objects) {
      objects.forEach((object) => app.describe(object, title, description));
      return this.addPlain(...objects);
    }

    // Adds objects without a tooltip of their own.
    addPlain(...objects) {
      this.group.add(...objects);
      return this;
    }

    explode(amount) {
      this.group.position.copy(this.explodeOffset).multiplyScalar(amount);
    }
  };
})((window.Portfolio = window.Portfolio || {}));
