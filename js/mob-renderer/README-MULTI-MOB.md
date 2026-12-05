# Multi-Mob Renderer (Version B)

- `version-b/model.js` now exposes `createZombieModel()` and `createSkeletonModel()`.
- UV atlases are per mob in `uv-atlas.js`; do not assume all texture sheets share dimensions.
- Skeleton uses its own 64x32 texture and a narrow-limb humanoid configuration.
- `mob-registry.js` records per-mob metadata for future additions. It is not yet wired into the main Mob page.

## Test
Run the project through Live Server and open `functionality/mob-test-skeleton.html`.

This is the first portability test of the renderer, not a claim that all mobs are supported. Creeper and Spider need their own UV/layout definitions before they are added.
