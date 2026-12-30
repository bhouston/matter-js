/**
* The `Matter.Bounds` module contains methods for creating and manipulating axis-aligned bounding boxes (AABB).
*
* @class Bounds
*/

/** @import { Vec, Box } from '../../test/VerifyScriptTypes.js' */

var Bounds = {};

module.exports = Bounds;

(function() {

    /**
     * Creates a new axis-aligned bounding box (AABB) for the given vertices.
     * @method create
     * @param {vertices} vertices
     * @return {bounds} A new bounds object
     */
    Bounds.create = function(vertices) {
        var bounds = { 
            min: { x: 0, y: 0 }, 
            max: { x: 0, y: 0 }
        };

        if (vertices)
            Bounds.update(bounds, vertices);
        
        return bounds;
    };

    /**
     * Updates bounds using the given vertices and extends the bounds given a velocity.
     * @method update
     * @param {bounds} bounds
     * @param {vertices} vertices
     * @param {vector} velocity
     */
    Bounds.update = function(bounds, vertices, velocity) {
        bounds.min.x = Infinity;
        bounds.max.x = -Infinity;
        bounds.min.y = Infinity;
        bounds.max.y = -Infinity;

        for (var i = 0; i < vertices.length; i++) {
            boundsInclude(bounds, vertices[i]);
        }
        
        if (velocity) {
            boundsExtend(bounds, velocity);
        }
    };

    Bounds.contains = boundsContains;

    Bounds.overlaps = boundsOverlaps;

    Bounds.translate = boundsTranslate;

    Bounds.shift = boundsShift;
    
})();

/**
 * Grows the bounds as far as needed to contain the given vertex.
 * @param {Box} bounds
 * @param {Vec} vertex
 * @return {void}
 * @requires bounds.min !== bounds.max && bounds.min !== vertex && bounds.max !== vertex
 * @requires !Number.isNaN(vertex.x) && !Number.isNaN(vertex.y)
 * @requires !Number.isNaN(bounds.min.x) && !Number.isNaN(bounds.min.y) && !Number.isNaN(bounds.max.x) && !Number.isNaN(bounds.max.y)
 * @ensures bounds.min.x <= vertex.x && vertex.x <= bounds.max.x
 * @ensures bounds.min.y <= vertex.y && vertex.y <= bounds.max.y
 * @ensures bounds.min.x === old(bounds.min.x) || (bounds.min.x < old(bounds.min.x) && bounds.min.x === vertex.x)
 * @ensures bounds.max.x === old(bounds.max.x) || (bounds.max.x > old(bounds.max.x) && bounds.max.x === vertex.x)
 * @ensures bounds.min.y === old(bounds.min.y) || (bounds.min.y < old(bounds.min.y) && bounds.min.y === vertex.y)
 * @ensures bounds.max.y === old(bounds.max.y) || (bounds.max.y > old(bounds.max.y) && bounds.max.y === vertex.y)
 */
function boundsInclude(bounds, vertex) {
    if (vertex.x > bounds.max.x) bounds.max.x = vertex.x;
    if (vertex.x < bounds.min.x) bounds.min.x = vertex.x;
    if (vertex.y > bounds.max.y) bounds.max.y = vertex.y;
    if (vertex.y < bounds.min.y) bounds.min.y = vertex.y;
}

/**
 * Extends the bounds in the direction of the given velocity.
 * @param {Box} bounds
 * @param {Vec} velocity
 * @return {void}
 * @requires bounds.min !== bounds.max && bounds.min !== velocity && bounds.max !== velocity
 * @requires Number.isFinite(velocity.x) && Number.isFinite(velocity.y)
 * @requires !Number.isNaN(bounds.min.x) && !Number.isNaN(bounds.min.y) && !Number.isNaN(bounds.max.x) && !Number.isNaN(bounds.max.y)
 * @ensures implies(velocity.x > 0, bounds.min.x === old(bounds.min.x) && bounds.max.x === old(bounds.max.x) + velocity.x)
 * @ensures implies(velocity.y > 0, bounds.min.y === old(bounds.min.y) && bounds.max.y === old(bounds.max.y) + velocity.y)
 * @ensures implies(velocity.x <= 0, bounds.max.x === old(bounds.max.x) && bounds.min.x === old(bounds.min.x) + velocity.x)
 * @ensures implies(velocity.y <= 0, bounds.max.y === old(bounds.max.y) && bounds.min.y === old(bounds.min.y) + velocity.y)
 */
function boundsExtend(bounds, velocity) {
    if (velocity.x > 0) {
        bounds.max.x += velocity.x;
    } else {
        bounds.min.x += velocity.x;
    }

    if (velocity.y > 0) {
        bounds.max.y += velocity.y;
    } else {
        bounds.min.y += velocity.y;
    }
}

/**
 * Returns true if the bounds contains the given point.
 * @method contains
 * @param {{min: {x: number, y: number}, max: {x: number, y: number}}} bounds
 * @param {{x: number, y: number}} point
 * @return {boolean} True if the bounds contain the point, otherwise false
 * @ensures implies(result, bounds.min.x <= point.x && point.x <= bounds.max.x && bounds.min.y <= point.y && point.y <= bounds.max.y)
 * @ensures implies(point.x < bounds.min.x || point.x > bounds.max.x || point.y < bounds.min.y || point.y > bounds.max.y, !result)
 * @ensures implies(bounds.min.x <= bounds.max.x && bounds.min.y <= bounds.max.y && point.x === bounds.max.x && point.y === bounds.max.y, result)
 */
function boundsContains(bounds, point) {
    return point.x >= bounds.min.x && point.x <= bounds.max.x 
           && point.y >= bounds.min.y && point.y <= bounds.max.y;
}

/**
 * Returns true if the two bounds intersect.
 * @method overlaps
 * @param {{min: {x: number, y: number}, max: {x: number, y: number}}} boundsA
 * @param {{min: {x: number, y: number}, max: {x: number, y: number}}} boundsB
 * @return {boolean} True if the bounds overlap, otherwise false
 * @ensures result === (boundsB.min.x <= boundsA.max.x && boundsB.max.x >= boundsA.min.x && boundsB.max.y >= boundsA.min.y && boundsB.min.y <= boundsA.max.y)
 * @ensures implies(boundsA.max.x < boundsB.min.x || boundsB.max.x < boundsA.min.x || boundsA.max.y < boundsB.min.y || boundsB.max.y < boundsA.min.y, !result)
 */
function boundsOverlaps(boundsA, boundsB) {
    return (boundsA.min.x <= boundsB.max.x && boundsA.max.x >= boundsB.min.x
            && boundsA.max.y >= boundsB.min.y && boundsA.min.y <= boundsB.max.y);
}

/**
 * Translates the bounds by the given vector.
 * @method translate
 * @param {Box} bounds
 * @param {Vec} vector
 * @return {void}
 * @requires bounds.min !== bounds.max
 * @requires vector !== bounds.min
 * @ensures Object.is(bounds.min.x, old(bounds.min.x) + old(vector.x)) && Object.is(bounds.max.x, old(bounds.max.x) + old(vector.x))
 * @ensures Object.is(bounds.min.y, old(bounds.min.y) + old(vector.y)) && Object.is(bounds.max.y, old(bounds.max.y) + old(vector.y))
 */
function boundsTranslate(bounds, vector) {
    bounds.min.x += vector.x;
    bounds.max.x += vector.x;
    bounds.min.y += vector.y;
    bounds.max.y += vector.y;
}

/**
 * Shifts the bounds to the given position.
 * @method shift
 * @param {Box} bounds
 * @param {Vec} position
 * @return {void}
 * @requires bounds.min !== bounds.max
 * @ensures Object.is(bounds.min.x, old(position.x)) && Object.is(bounds.min.y, old(position.y))
 * @ensures Object.is(bounds.max.x, old(position.x) + (old(bounds.max.x) - old(bounds.min.x)))
 * @ensures Object.is(bounds.max.y, old(position.y) + (old(bounds.max.y) - old(bounds.min.y)))
 */
function boundsShift(bounds, position) {
    var deltaX = bounds.max.x - bounds.min.x,
        deltaY = bounds.max.y - bounds.min.y;
        
    bounds.min.x = position.x;
    bounds.max.x = position.x + deltaX;
    bounds.min.y = position.y;
    bounds.max.y = position.y + deltaY;
}
