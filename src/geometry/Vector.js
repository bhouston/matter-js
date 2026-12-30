/**
* The `Matter.Vector` module contains methods for creating and manipulating vectors.
* Vectors are the basis of all the geometry related operations in the engine.
* A `Matter.Vector` object is of the form `{ x: 0, y: 0 }`.
*
* See the included usage [examples](https://github.com/liabru/matter-js/tree/master/examples).
*
* @class Vector
*/

// TODO: consider params for reusing vector objects

var Vector = {};

module.exports = Vector;

(function() {

    Vector.create = vectorCreate;

    Vector.clone = vectorClone;

    Vector.magnitude = vectorMagnitude;

    Vector.magnitudeSquared = vectorMagnitudeSquared;

    /**
     * Rotates the vector about (0, 0) by specified angle.
     * @method rotate
     * @param {vector} vector
     * @param {number} angle
     * @param {vector} [output]
     * @return {vector} The vector rotated about (0, 0)
     */
    Vector.rotate = function(vector, angle, output) {
        if (!output) output = {};
        return vectorRotate(vector, angle, output);
    };

    /**
     * Rotates the vector about a specified point by specified angle.
     * @method rotateAbout
     * @param {vector} vector
     * @param {number} angle
     * @param {vector} point
     * @param {vector} [output]
     * @return {vector} A new vector rotated about the point
     */
    Vector.rotateAbout = function(vector, angle, point, output) {
        if (!output) output = {};
        return vectorRotateAbout(vector, angle, point, output);
    };

    Vector.normalise = vectorNormalise;

    Vector.dot = vectorDot;

    Vector.cross = vectorCross;

    Vector.cross3 = vectorCross3;

    /**
     * Adds the two vectors.
     * @method add
     * @param {vector} vectorA
     * @param {vector} vectorB
     * @param {vector} [output]
     * @return {vector} A new vector of vectorA and vectorB added
     */
    Vector.add = function(vectorA, vectorB, output) {
        if (!output) output = {};
        return vectorAdd(vectorA, vectorB, output);
    };

    /**
     * Subtracts the two vectors.
     * @method sub
     * @param {vector} vectorA
     * @param {vector} vectorB
     * @param {vector} [output]
     * @return {vector} A new vector of vectorA and vectorB subtracted
     */
    Vector.sub = function(vectorA, vectorB, output) {
        if (!output) output = {};
        return vectorSub(vectorA, vectorB, output);
    };

    Vector.mult = vectorMult;

    Vector.div = vectorDiv;

    Vector.perp = vectorPerp;

    Vector.neg = vectorNeg;

    Vector.angle = vectorAngle;

    /**
     * Temporary vector pool (not thread-safe).
     * @property _temp
     * @type {vector[]}
     * @private
     */
    Vector._temp = [
        Vector.create(), Vector.create(), 
        Vector.create(), Vector.create(), 
        Vector.create(), Vector.create()
    ];

})();

/**
 * Creates a new vector.
 * @method create
 * @param {number} [x]
 * @param {number} [y]
 * @return {{x: number, y: number}} A new vector
 */
function vectorCreate(x, y) {
    return { x: x || 0, y: y || 0 };
}

/**
 * Returns a new vector with `x` and `y` copied from the given `vector`.
 * @method clone
 * @param {{x: number, y: number}} vector
 * @return {{x: number, y: number}} A new cloned vector
 */
function vectorClone(vector) {
    return { x: vector.x, y: vector.y };
}

/**
 * Returns the magnitude (length) of a vector.
 * @method magnitude
 * @param {{x: number, y: number}} vector
 * @return {number} The magnitude of the vector
 */
function vectorMagnitude(vector) {
    return Math.sqrt((vector.x * vector.x) + (vector.y * vector.y));
}

/**
 * Returns the magnitude (length) of a vector (therefore saving a `sqrt` operation).
 * @method magnitudeSquared
 * @param {{x: number, y: number}} vector
 * @return {number} The squared magnitude of the vector
 */
function vectorMagnitudeSquared(vector) {
    return (vector.x * vector.x) + (vector.y * vector.y);
}

/**
 * Writes `vector` rotated about (0, 0) to `output`, which can be `vector` itself.
 * @param {Vec} vector
 * @param {number} angle
 * @param {Vec} output
 * @return {Vec} The vector rotated about (0, 0)
 */
function vectorRotate(vector, angle, output) {
    var cos = Math.cos(angle), sin = Math.sin(angle);
    var x = vector.x * cos - vector.y * sin;
    output.y = vector.x * sin + vector.y * cos;
    output.x = x;
    return output;
}

/**
 * Writes `vector` rotated about `point` to `output`, which can be `vector` or `point` itself.
 * @param {Vec} vector
 * @param {number} angle
 * @param {Vec} point
 * @param {Vec} output
 * @return {Vec} A new vector rotated about the point
 */
function vectorRotateAbout(vector, angle, point, output) {
    var cos = Math.cos(angle), sin = Math.sin(angle);
    var x = point.x + ((vector.x - point.x) * cos - (vector.y - point.y) * sin);
    output.y = point.y + ((vector.x - point.x) * sin + (vector.y - point.y) * cos);
    output.x = x;
    return output;
}

/**
 * Returns the dot-product of two vectors.
 * @method dot
 * @param {{x: number, y: number}} vectorA
 * @param {{x: number, y: number}} vectorB
 * @return {number} The dot product of the two vectors
 */
function vectorDot(vectorA, vectorB) {
    return (vectorA.x * vectorB.x) + (vectorA.y * vectorB.y);
}

/**
 * Returns the cross-product of two vectors.
 * @method cross
 * @param {{x: number, y: number}} vectorA
 * @param {{x: number, y: number}} vectorB
 * @return {number} The cross product of the two vectors
 */
function vectorCross(vectorA, vectorB) {
    return (vectorA.x * vectorB.y) - (vectorA.y * vectorB.x);
}

/**
 * Returns the cross-product of three vectors.
 * @method cross3
 * @param {{x: number, y: number}} vectorA
 * @param {{x: number, y: number}} vectorB
 * @param {{x: number, y: number}} vectorC
 * @return {number} The cross product of the three vectors
 */
function vectorCross3(vectorA, vectorB, vectorC) {
    return (vectorB.x - vectorA.x) * (vectorC.y - vectorA.y) - (vectorB.y - vectorA.y) * (vectorC.x - vectorA.x);
}

/**
 * Writes the sum to `output`, which can be `vectorA` or `vectorB` itself.
 * @param {Vec} vectorA
 * @param {Vec} vectorB
 * @param {Vec} output
 * @return {Vec} A new vector of vectorA and vectorB added
 */
function vectorAdd(vectorA, vectorB, output) {
    output.x = vectorA.x + vectorB.x;
    output.y = vectorA.y + vectorB.y;
    return output;
}

/**
 * Writes the difference to `output`, which can be `vectorA` or `vectorB` itself.
 * @param {Vec} vectorA
 * @param {Vec} vectorB
 * @param {Vec} output
 * @return {Vec} A new vector of vectorA and vectorB subtracted
 */
function vectorSub(vectorA, vectorB, output) {
    output.x = vectorA.x - vectorB.x;
    output.y = vectorA.y - vectorB.y;
    return output;
}

/**
 * Multiplies a vector and a scalar.
 * @method mult
 * @param {{x: number, y: number}} vector
 * @param {number} scalar
 * @return {{x: number, y: number}} A new vector multiplied by scalar
 */
function vectorMult(vector, scalar) {
    return { x: vector.x * scalar, y: vector.y * scalar };
}

/**
 * Divides a vector and a scalar.
 * @method div
 * @param {{x: number, y: number}} vector
 * @param {number} scalar
 * @return {{x: number, y: number}} A new vector divided by scalar
 */
function vectorDiv(vector, scalar) {
    return { x: vector.x / scalar, y: vector.y / scalar };
}

/**
 * Returns the perpendicular vector. Set `negate` to true for the perpendicular in the opposite direction.
 * @method perp
 * @param {{x: number, y: number}} vector
 * @param {boolean} [negate]
 * @return {{x: number, y: number}} The perpendicular vector
 */
function vectorPerp(vector, negate) {
    var sign = negate === true ? -1 : 1;
    return { x: sign * -vector.y, y: sign * vector.x };
}

/**
 * Negates both components of a vector such that it points in the opposite direction.
 * @method neg
 * @param {{x: number, y: number}} vector
 * @return {{x: number, y: number}} The negated vector
 */
function vectorNeg(vector) {
    return { x: -vector.x, y: -vector.y };
}

/**
 * Returns the angle between the vector `vectorB - vectorA` and the x-axis in radians.
 * @method angle
 * @param {{x: number, y: number}} vectorA
 * @param {{x: number, y: number}} vectorB
 * @return {number} The angle in radians
 */
function vectorAngle(vectorA, vectorB) {
    return Math.atan2(vectorB.y - vectorA.y, vectorB.x - vectorA.x);
}

/**
 * Normalises a vector (such that its magnitude is `1`).
 * @method normalise
 * @param {{x: number, y: number}} vector
 * @return {{x: number, y: number}} A new vector normalised
 */
function vectorNormalise(vector) {
    var magnitude = vectorMagnitude(vector);
    if (magnitude === 0)
        return { x: 0, y: 0 };
    return { x: vector.x / magnitude, y: vector.y / magnitude };
}
