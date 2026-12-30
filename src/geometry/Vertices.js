/**
* The `Matter.Vertices` module contains methods for creating and manipulating sets of vertices.
* A set of vertices is an array of `Matter.Vector` with additional indexing properties inserted by `Vertices.create`.
* A `Matter.Body` maintains a set of vertices to represent the shape of the object (its convex hull).
*
* See the included usage [examples](https://github.com/liabru/matter-js/tree/master/examples).
*
* @class Vertices
*/

/** @import { Vec } from '../../test/VerifyScriptTypes.js' */

var Vertices = {};

module.exports = Vertices;

var Vector = require('../geometry/Vector');
var Common = require('../core/Common');

(function() {

    /**
     * Creates a new set of `Matter.Body` compatible vertices.
     * The `points` argument accepts an array of `Matter.Vector` points orientated around the origin `(0, 0)`, for example:
     *
     *     [{ x: 0, y: 0 }, { x: 25, y: 50 }, { x: 50, y: 0 }]
     *
     * The `Vertices.create` method returns a new array of vertices, which are similar to Matter.Vector objects,
     * but with some additional references required for efficient collision detection routines.
     *
     * Vertices must be specified in clockwise order.
     *
     * Note that the `body` argument is not optional, a `Matter.Body` reference must be provided.
     *
     * @method create
     * @param {vector[]} points
     * @param {body} body
     */
    Vertices.create = function(points, body) {
        var vertices = [];

        for (var i = 0; i < points.length; i++) {
            var point = points[i],
                vertex = {
                    x: point.x,
                    y: point.y,
                    index: i,
                    body: body,
                    isInternal: false
                };

            vertices.push(vertex);
        }

        return vertices;
    };

    /**
     * Parses a string containing ordered x y pairs separated by spaces (and optionally commas), 
     * into a `Matter.Vertices` object for the given `Matter.Body`.
     * For parsing SVG paths, see `Svg.pathToVertices`.
     * @method fromPath
     * @param {string} path
     * @param {body} body
     * @return {vertices} vertices
     */
    Vertices.fromPath = function(path, body) {
        var pathPattern = /L?\s*([-\d.e]+)[\s,]*([-\d.e]+)*/ig,
            points = [];

        path.replace(pathPattern, function(match, x, y) {
            points.push({ x: parseFloat(x), y: parseFloat(y) });
        });

        return Vertices.create(points, body);
    };

    /**
     * Returns the centre (centroid) of the set of vertices.
     * @method centre
     * @param {vertices} vertices
     * @return {vector} The centre point
     */
    Vertices.centre = function(vertices) {
        var area = Vertices.area(vertices, true),
            centre = { x: 0, y: 0 },
            cross,
            temp,
            j;

        for (var i = 0; i < vertices.length; i++) {
            j = (i + 1) % vertices.length;
            cross = Vector.cross(vertices[i], vertices[j]);
            temp = Vector.mult(Vector.add(vertices[i], vertices[j]), cross);
            centre = Vector.add(centre, temp);
        }

        return Vector.div(centre, 6 * area);
    };

    Vertices.mean = verticesMean;

    Vertices.area = verticesArea;

    /**
     * Returns the moment of inertia (second moment of area) of the set of vertices given the total mass.
     * @method inertia
     * @param {vertices} vertices
     * @param {number} mass
     * @return {number} The polygon's moment of inertia
     */
    Vertices.inertia = function(vertices, mass) {
        var numerator = 0,
            denominator = 0,
            v = vertices,
            cross,
            j;

        // find the polygon's moment of inertia, using second moment of area
        // from equations at http://www.physicsforums.com/showthread.php?t=25293
        for (var n = 0; n < v.length; n++) {
            j = (n + 1) % v.length;
            cross = Math.abs(Vector.cross(v[j], v[n]));
            numerator += cross * (Vector.dot(v[j], v[j]) + Vector.dot(v[j], v[n]) + Vector.dot(v[n], v[n]));
            denominator += cross;
        }

        return (mass / 6) * (numerator / denominator);
    };

    /**
     * Translates the set of vertices in-place.
     * @method translate
     * @param {vertices} vertices
     * @param {vector} vector
     * @param {number} scalar
     */
    Vertices.translate = function(vertices, vector, scalar) {
        scalar = typeof scalar !== 'undefined' ? scalar : 1;

        var verticesLength = vertices.length,
            translateX = vector.x * scalar,
            translateY = vector.y * scalar,
            i;
        
        for (i = 0; i < verticesLength; i++) {
            vertices[i].x += translateX;
            vertices[i].y += translateY;
        }

        return vertices;
    };

    /**
     * Rotates the set of vertices in-place.
     * @method rotate
     * @param {vertices} vertices
     * @param {number} angle
     * @param {vector} point
     */
    Vertices.rotate = function(vertices, angle, point) {
        if (angle === 0)
            return;

        var cos = Math.cos(angle),
            sin = Math.sin(angle),
            pointX = point.x,
            pointY = point.y,
            verticesLength = vertices.length,
            i;

        for (i = 0; i < verticesLength; i++) {
            verticesRotateVertex(vertices[i], cos, sin, pointX, pointY);
        }

        return vertices;
    };

    Vertices.contains = verticesContains;

    /**
     * Scales the vertices from a point (default is centre) in-place.
     * @method scale
     * @param {vertices} vertices
     * @param {number} scaleX
     * @param {number} scaleY
     * @param {vector} point
     */
    Vertices.scale = function(vertices, scaleX, scaleY, point) {
        if (scaleX === 1 && scaleY === 1)
            return vertices;

        point = point || Vertices.centre(vertices);

        for (var i = 0; i < vertices.length; i++) {
            verticesScaleVertex(vertices[i], scaleX, scaleY, point);
        }

        return vertices;
    };

    /**
     * Chamfers a set of vertices by giving them rounded corners, returns a new set of vertices.
     * The radius parameter is a single number or an array to specify the radius for each vertex.
     * @method chamfer
     * @param {vertices} vertices
     * @param {number[]} radius
     * @param {number} quality
     * @param {number} qualityMin
     * @param {number} qualityMax
     */
    Vertices.chamfer = function(vertices, radius, quality, qualityMin, qualityMax) {
        if (typeof radius === 'number') {
            radius = [radius];
        } else {
            radius = radius || [8];
        }

        // quality defaults to -1, which is auto
        quality = (typeof quality !== 'undefined') ? quality : -1;
        qualityMin = qualityMin || 2;
        qualityMax = qualityMax || 14;

        var newVertices = [];

        for (var i = 0; i < vertices.length; i++) {
            var prevVertex = vertices[i - 1 >= 0 ? i - 1 : vertices.length - 1],
                vertex = vertices[i],
                nextVertex = vertices[(i + 1) % vertices.length],
                currentRadius = radius[i < radius.length ? i : radius.length - 1];

            if (currentRadius === 0) {
                newVertices.push(vertex);
                continue;
            }

            var prevNormal = Vector.normalise({ 
                x: vertex.y - prevVertex.y, 
                y: prevVertex.x - vertex.x
            });

            var nextNormal = Vector.normalise({ 
                x: nextVertex.y - vertex.y, 
                y: vertex.x - nextVertex.x
            });

            var diagonalRadius = Math.sqrt(2 * Math.pow(currentRadius, 2)),
                radiusVector = Vector.mult(Common.clone(prevNormal), currentRadius),
                midNormal = Vector.normalise(Vector.mult(Vector.add(prevNormal, nextNormal), 0.5)),
                scaledVertex = Vector.sub(vertex, Vector.mult(midNormal, diagonalRadius));

            var precision = quality;

            if (quality === -1) {
                // automatically decide precision
                precision = Math.pow(currentRadius, 0.32) * 1.75;
            }

            precision = Common.clamp(precision, qualityMin, qualityMax);

            // use an even value for precision, more likely to reduce axes by using symmetry
            if (precision % 2 === 1)
                precision += 1;

            var alpha = Math.acos(Vector.dot(prevNormal, nextNormal)),
                theta = alpha / precision;

            for (var j = 0; j < precision; j++) {
                newVertices.push(Vector.add(Vector.rotate(radiusVector, theta * j), scaledVertex));
            }
        }

        return newVertices;
    };

    /**
     * Sorts the input vertices into clockwise order in place.
     * @method clockwiseSort
     * @param {vertices} vertices
     * @return {vertices} vertices
     */
    Vertices.clockwiseSort = function(vertices) {
        var centre = Vertices.mean(vertices);

        vertices.sort(function(vertexA, vertexB) {
            return Vector.angle(centre, vertexA) - Vector.angle(centre, vertexB);
        });

        return vertices;
    };

    /**
     * Returns true if the vertices form a convex shape (vertices must be in clockwise order).
     * @method isConvex
     * @param {vertices} vertices
     * @return {bool} `true` if the `vertices` are convex, `false` if not (or `null` if not computable).
     */
    Vertices.isConvex = function(vertices) {
        // http://paulbourke.net/geometry/polygonmesh/
        // Copyright (c) Paul Bourke (use permitted)

        var flag = 0,
            n = vertices.length,
            i,
            j,
            k,
            z;

        if (n < 3)
            return null;

        for (i = 0; i < n; i++) {
            j = (i + 1) % n;
            k = (i + 2) % n;
            z = verticesTurn(vertices[i], vertices[j], vertices[k]);

            if (z < 0) {
                flag |= 1;
            } else if (z > 0) {
                flag |= 2;
            }

            if (flag === 3) {
                return false;
            }
        }

        if (flag !== 0){
            return true;
        } else {
            return null;
        }
    };

    /**
     * Returns the convex hull of the input vertices as a new array of points.
     * @method hull
     * @param {vertices} vertices
     * @return [vertex] vertices
     */
    Vertices.hull = function(vertices) {
        // http://geomalgorithms.com/a10-_hull-1.html

        var upper = [],
            lower = [], 
            vertex,
            i;

        // sort vertices on x-axis (y-axis for ties)
        vertices = vertices.slice(0);
        vertices.sort(verticesCompare);

        // build lower hull
        for (i = 0; i < vertices.length; i += 1) {
            vertex = vertices[i];

            while (lower.length >= 2 
                   && Vector.cross3(lower[lower.length - 2], lower[lower.length - 1], vertex) <= 0) {
                lower.pop();
            }

            lower.push(vertex);
        }

        // build upper hull
        for (i = vertices.length - 1; i >= 0; i -= 1) {
            vertex = vertices[i];

            while (upper.length >= 2 
                   && Vector.cross3(upper[upper.length - 2], upper[upper.length - 1], vertex) <= 0) {
                upper.pop();
            }

            upper.push(vertex);
        }

        // concatenation of the lower and upper hulls gives the convex hull
        // omit last points because they are repeated at the beginning of the other list
        upper.pop();
        lower.pop();

        return upper.concat(lower);
    };

})();

/**
 * Returns the area of the set of vertices.
 * @method area
 * @param {readonly {x: number, y: number}[]} vertices
 * @param {boolean} [signed]
 * @return {number} The area
 * @ensures implies(signed !== true, result >= 0 || Number.isNaN(result))
 * @ensures implies(vertices.length === 0, result === 0)
 * @ensures implies(vertices.length === 3 && signed === true, Object.is(result, (0 + (vertices[2].x - vertices[0].x) * (vertices[2].y + vertices[0].y) + (vertices[0].x - vertices[1].x) * (vertices[0].y + vertices[1].y) + (vertices[1].x - vertices[2].x) * (vertices[1].y + vertices[2].y)) / 2))
 * @ensures implies(vertices.length === 3 && signed !== true, Object.is(result, Math.abs(0 + (vertices[2].x - vertices[0].x) * (vertices[2].y + vertices[0].y) + (vertices[0].x - vertices[1].x) * (vertices[0].y + vertices[1].y) + (vertices[1].x - vertices[2].x) * (vertices[1].y + vertices[2].y)) / 2))
 */
function verticesArea(vertices, signed) {
    var area = 0,
        j = vertices.length - 1;

    /**
     * @invariant 0 <= i && i <= vertices.length && j === (i === 0 ? vertices.length - 1 : i - 1) && implies(i === 0, Object.is(area, 0))
     * @invariant implies(vertices.length === 3 && i === 1, Object.is(area, 0 + (vertices[2].x - vertices[0].x) * (vertices[2].y + vertices[0].y)))
     * @invariant implies(vertices.length === 3 && i === 2, Object.is(area, 0 + (vertices[2].x - vertices[0].x) * (vertices[2].y + vertices[0].y) + (vertices[0].x - vertices[1].x) * (vertices[0].y + vertices[1].y)))
     * @invariant implies(vertices.length === 3 && i === 3, Object.is(area, 0 + (vertices[2].x - vertices[0].x) * (vertices[2].y + vertices[0].y) + (vertices[0].x - vertices[1].x) * (vertices[0].y + vertices[1].y) + (vertices[1].x - vertices[2].x) * (vertices[1].y + vertices[2].y)))
     */
    for (var i = 0; i < vertices.length; i++) {
        area += (vertices[j].x - vertices[i].x) * (vertices[j].y + vertices[i].y);
        j = i;
    }

    if (signed)
        return area / 2;

    return Math.abs(area) / 2;
}

/**
 * Returns the average (mean) of the set of vertices.
 * @method mean
 * @param {readonly {x: number, y: number}[]} vertices
 * @return {{x: number, y: number}} The average point
 * @requires vertices.length > 0
 * @ensures implies(vertices.length === 1, Object.is(result.x, (0 + vertices[0].x) / vertices.length))
 * @ensures implies(vertices.length === 1, Object.is(result.y, (0 + vertices[0].y) / vertices.length))
 */
function verticesMean(vertices) {
    var averageX = 0,
        averageY = 0;

    /**
     * @invariant 0 <= i && i <= vertices.length
     * @invariant implies(i === 0, Object.is(averageX, 0) && Object.is(averageY, 0))
     * @invariant implies(i === 1, Object.is(averageX, 0 + vertices[0].x) && Object.is(averageY, 0 + vertices[0].y))
     */
    for (var i = 0; i < vertices.length; i++) {
        averageX += vertices[i].x;
        averageY += vertices[i].y;
    }

    return { x: averageX / vertices.length, y: averageY / vertices.length };
}

/**
 * Returns `true` if the `point` is inside the set of `vertices`.
 * @method contains
 * @param {readonly {x: number, y: number}[]} vertices
 * @param {{x: number, y: number}} point
 * @return {boolean} True if the vertices contains point, otherwise false
 * @requires vertices.length > 0
 * @ensures implies((point.y - vertices[vertices.length - 1].y) * (vertices[vertices.length - 1].x - vertices[0].x) + (point.x - vertices[vertices.length - 1].x) * (vertices[0].y - vertices[vertices.length - 1].y) > 0, !result)
 * @ensures implies(vertices.length === 1 && Number.isFinite(vertices[0].x) && Number.isFinite(vertices[0].y) && point.x === vertices[0].x && point.y === vertices[0].y, result)
 */
function verticesContains(vertices, point) {
    var pointX = point.x,
        pointY = point.y,
        verticesLength = vertices.length,
        previous = verticesLength - 1;

    /**
     * @invariant 0 <= i && i <= vertices.length && previous === (i === 0 ? vertices.length - 1 : i - 1)
     * @invariant implies(i > 0, !((pointY - vertices[vertices.length - 1].y) * (vertices[vertices.length - 1].x - vertices[0].x) + (pointX - vertices[vertices.length - 1].x) * (vertices[0].y - vertices[vertices.length - 1].y) > 0))
     */
    for (var i = 0; i < verticesLength; i++) {
        if (verticesIsOutsideEdge(vertices[previous], vertices[i], pointX, pointY)) {
            return false;
        }

        previous = i;
    }

    return true;
}

/**
 * Returns `true` if a point is on the outer side of the edge from a vertex to the next one.
 * @param {{x: number, y: number}} vertex
 * @param {{x: number, y: number}} nextVertex
 * @param {number} pointX
 * @param {number} pointY
 * @return {boolean}
 * @ensures result === ((pointY - vertex.y) * (vertex.x - nextVertex.x) + (pointX - vertex.x) * (nextVertex.y - vertex.y) > 0)
 */
function verticesIsOutsideEdge(vertex, nextVertex, pointX, pointY) {
    return (pointX - vertex.x) * (nextVertex.y - vertex.y) 
        + (pointY - vertex.y) * (vertex.x - nextVertex.x) > 0;
}

/**
 * Returns the direction of the turn between two edges that share a vertex.
 * @param {{x: number, y: number}} vertexA
 * @param {{x: number, y: number}} vertexB The shared vertex
 * @param {{x: number, y: number}} vertexC
 * @return {number} Positive for a turn in one direction, negative for the other
 * @ensures Object.is(result, (vertexC.y - vertexB.y) * (vertexB.x - vertexA.x) - (vertexC.x - vertexB.x) * (vertexB.y - vertexA.y))
 */
function verticesTurn(vertexA, vertexB, vertexC) {
    return (vertexB.x - vertexA.x) * (vertexC.y - vertexB.y)
        - (vertexB.y - vertexA.y) * (vertexC.x - vertexB.x);
}

/**
 * Orders vertices on the x-axis, and on the y-axis for ties.
 * @param {{x: number, y: number}} vertexA
 * @param {{x: number, y: number}} vertexB
 * @return {number}
 * @requires Number.isFinite(vertexA.x) && Number.isFinite(vertexA.y) && Number.isFinite(vertexB.x) && Number.isFinite(vertexB.y)
 * @ensures !Number.isNaN(result)
 * @ensures implies(vertexA.x === vertexB.x, Object.is(result, vertexA.y - vertexB.y))
 * @ensures implies(vertexA.x < vertexB.x, result < 0)
 */
function verticesCompare(vertexA, vertexB) {
    var dx = vertexA.x - vertexB.x;
    return dx !== 0 ? dx : vertexA.y - vertexB.y;
}

/**
 * Rotates a vertex in-place by an angle given as its cosine and sine.
 * @param {Vec} vertex
 * @param {number} cos
 * @param {number} sin
 * @param {number} pointX
 * @param {number} pointY
 * @return {void}
 * @ensures Object.is(vertex.x, pointX + ((old(vertex.x) - pointX) * cos - (old(vertex.y) - pointY) * sin))
 * @ensures Object.is(vertex.y, pointY + ((old(vertex.x) - pointX) * sin + (old(vertex.y) - pointY) * cos))
 */
function verticesRotateVertex(vertex, cos, sin, pointX, pointY) {
    var dx = vertex.x - pointX,
        dy = vertex.y - pointY;
    vertex.x = pointX + (dx * cos - dy * sin);
    vertex.y = pointY + (dx * sin + dy * cos);
}

/**
 * Scales a vertex in-place from a point, which can be the vertex itself.
 * @param {Vec} vertex
 * @param {number} scaleX
 * @param {number} scaleY
 * @param {Vec} point
 * @return {void}
 * @ensures Object.is(vertex.x, old(point.x) + (old(vertex.x) - old(point.x)) * scaleX)
 * @ensures Object.is(vertex.y, old(point.y) + (old(vertex.y) - old(point.y)) * scaleY)
 */
function verticesScaleVertex(vertex, scaleX, scaleY, point) {
    var deltaX = vertex.x - point.x,
        deltaY = vertex.y - point.y;
    vertex.x = point.x + deltaX * scaleX;
    vertex.y = point.y + deltaY * scaleY;
}
