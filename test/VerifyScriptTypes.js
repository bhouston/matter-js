/**
 * The shapes of the plain objects that the contracts in `src` describe.
 * Only comments refer to these classes. No code creates them.
 */

export class Vec {
    constructor() {
        this.x = 0;
        this.y = 0;
    }
}

export class Box {
    constructor() {
        /** @type {Vec} */
        this.min = new Vec();
        /** @type {Vec} */
        this.max = new Vec();
    }
}

export class MaterialShape {
    constructor() {
        this.inverseMass = 0;
        this.friction = 0;
        this.frictionStatic = 0;
        this.restitution = 0;
        this.slop = 0;
    }
}

export class PairShape extends MaterialShape {
    constructor() {
        super();
        /** @type {boolean} */
        this.isActive = true;
        this.timeUpdated = 0;
        this.contactCount = 0;
    }
}

export class ContactShape {
    constructor() {
        this.normalImpulse = 0;
        this.tangentImpulse = 0;
    }
}

export class BodyShape {
    constructor() {
        /** @type {boolean} */
        this.isStatic = false;
        /** @type {boolean} */
        this.isSleeping = false;
        this.angle = 0;
        this.anglePrev = 0;
        this.angularVelocity = 0;
        this.angularSpeed = 0;
        this.speed = 0;
        this.motion = 0;
        this.sleepCounter = 0;
        this.sleepThreshold = 0;
        this.torque = 0;
        this.mass = 0;
        this.inverseMass = 0;
        this.inertia = 0;
        this.inverseInertia = 0;
        this.density = 0;
        this.area = 0;
        this.deltaTime = 0;
        /** @type {Vec} */
        this.position = new Vec();
        /** @type {Vec} */
        this.positionPrev = new Vec();
        /** @type {Vec} */
        this.positionImpulse = new Vec();
        /** @type {Vec} */
        this.velocity = new Vec();
        /** @type {Vec} */
        this.force = new Vec();
    }
}

export class MouseShape {
    constructor() {
        /** @type {Vec} */
        this.absolute = new Vec();
        /** @type {Vec} */
        this.position = new Vec();
        /** @type {Vec} */
        this.offset = new Vec();
        /** @type {Vec} */
        this.scale = new Vec();
    }
}
