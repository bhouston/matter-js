/**
* The `Matter.Pair` module contains methods for creating and manipulating collision pairs.
*
* @class Pair
*/

/** @import { PairShape, MaterialShape } from '../../test/VerifyScriptTypes.js' */

var Pair = {};

module.exports = Pair;

var Contact = require('./Contact');

(function() {
    
    /**
     * Creates a pair.
     * @method create
     * @param {collision} collision
     * @param {number} timestamp
     * @return {pair} A new pair
     */
    Pair.create = function(collision, timestamp) {
        var bodyA = collision.bodyA,
            bodyB = collision.bodyB;

        var pair = {
            id: Pair.id(bodyA, bodyB),
            bodyA: bodyA,
            bodyB: bodyB,
            collision: collision,
            contacts: [Contact.create(), Contact.create()],
            contactCount: 0,
            separation: 0,
            isActive: true,
            isSensor: bodyA.isSensor || bodyB.isSensor,
            timeCreated: timestamp,
            timeUpdated: timestamp,
            inverseMass: 0,
            friction: 0,
            frictionStatic: 0,
            restitution: 0,
            slop: 0
        };

        Pair.update(pair, collision, timestamp);

        return pair;
    };

    /**
     * Updates a pair given a collision.
     * @method update
     * @param {pair} pair
     * @param {collision} collision
     * @param {number} timestamp
     */
    Pair.update = function(pair, collision, timestamp) {
        var supports = collision.supports,
            supportCount = collision.supportCount,
            contacts = pair.contacts,
            parentA = collision.parentA,
            parentB = collision.parentB;
        
        pair.isActive = true;
        pair.timeUpdated = timestamp;
        pair.collision = collision;
        pair.separation = collision.depth;
        pairCombineMaterials(pair, parentA, parentB);

        pair.contactCount = supportCount;
        collision.pair = pair;

        var supportA = supports[0],
            contactA = contacts[0],
            supportB = supports[1],
            contactB = contacts[1];

        // match contacts to supports
        if (contactB.vertex === supportA || contactA.vertex === supportB) {
            contacts[1] = contactA;
            contacts[0] = contactA = contactB;
            contactB = contacts[1];
        }

        // update contacts
        contactA.vertex = supportA;
        contactB.vertex = supportB;
    };
    
    Pair.setActive = pairSetActive;

    /**
     * Get the id for the given pair.
     * @method id
     * @param {body} bodyA
     * @param {body} bodyB
     * @return {string} Unique pairId
     */
    Pair.id = function(bodyA, bodyB) {
        return bodyA.id < bodyB.id ? bodyA.id.toString(36) + ':' + bodyB.id.toString(36) 
            : bodyB.id.toString(36) + ':' + bodyA.id.toString(36);
    };

})();

/**
 * Combines the material properties of the two bodies. The order of the bodies does not matter.
 * @param {PairShape} pair
 * @param {MaterialShape} parentA
 * @param {MaterialShape} parentB
 * @return {void}
 * @requires pair !== parentA && pair !== parentB
 * @requires !Number.isNaN(parentA.friction) && !Number.isNaN(parentB.friction)
 * @requires !Number.isNaN(parentA.frictionStatic) && !Number.isNaN(parentB.frictionStatic)
 * @requires !Number.isNaN(parentA.restitution) && !Number.isNaN(parentB.restitution)
 * @requires !Number.isNaN(parentA.slop) && !Number.isNaN(parentB.slop)
 * @ensures Object.is(pair.inverseMass, parentB.inverseMass + parentA.inverseMass)
 * @ensures pair.friction <= parentA.friction && pair.friction <= parentB.friction && (pair.friction === parentA.friction || pair.friction === parentB.friction)
 * @ensures pair.frictionStatic >= parentA.frictionStatic && pair.frictionStatic >= parentB.frictionStatic && (pair.frictionStatic === parentA.frictionStatic || pair.frictionStatic === parentB.frictionStatic)
 * @ensures pair.restitution >= parentA.restitution && pair.restitution >= parentB.restitution && (pair.restitution === parentA.restitution || pair.restitution === parentB.restitution)
 * @ensures pair.slop >= parentA.slop && pair.slop >= parentB.slop && (pair.slop === parentA.slop || pair.slop === parentB.slop)
 */
function pairCombineMaterials(pair, parentA, parentB) {
    pair.inverseMass = parentA.inverseMass + parentB.inverseMass;
    pair.friction = parentA.friction < parentB.friction ? parentA.friction : parentB.friction;
    pair.frictionStatic = parentA.frictionStatic > parentB.frictionStatic ? parentA.frictionStatic : parentB.frictionStatic;
    pair.restitution = parentA.restitution > parentB.restitution ? parentA.restitution : parentB.restitution;
    pair.slop = parentA.slop > parentB.slop ? parentA.slop : parentB.slop;
}

/**
 * Set a pair as active or inactive.
 * @method setActive
 * @param {PairShape} pair
 * @param {boolean} isActive
 * @param {number} timestamp
 * @return {void}
 * @ensures pair.isActive === isActive
 * @ensures implies(isActive, Object.is(pair.timeUpdated, timestamp) && Object.is(pair.contactCount, old(pair.contactCount)))
 * @ensures implies(!isActive, pair.contactCount === 0 && Object.is(pair.timeUpdated, old(pair.timeUpdated)))
 */
function pairSetActive(pair, isActive, timestamp) {
    if (isActive) {
        pair.isActive = true;
        pair.timeUpdated = timestamp;
    } else {
        pair.isActive = false;
        pair.contactCount = 0;
    }
}
