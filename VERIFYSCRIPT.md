# VerifyScript contracts

This branch adds [VerifyScript](https://verifyscript.org) contracts to the arithmetic, geometry and state changes of Matter.js.

```sh
pnpm verify
```

The check verifies 76 functions with no diagnostics. It takes several minutes.

VerifyScript does not support CommonJS modules, but `--isolated` checks a top-level function on its own. The branch therefore moves methods and calculations to named functions at the end of the same file, such as `vectorAdd` for `Vector.add`. The public methods use them. State of a module, such as `Body._baseDelta`, becomes a parameter.

The contracts cover:

- vectors, bounds and vertices, also when the output object is one of the inputs
- velocities, forces, mass and inertia of a body
- impulses of contacts, collision filters and sleeping bodies
- constraint end points, version ranges of plugins and the seeded random generator

`test/VerifyScriptTypes.js` declares the shapes of the objects that the contracts name. Only comments refer to it.

A `@requires` clause that names an unusual limit, such as `vector !== bounds.min`, marks input for which the code does not keep its promise.
