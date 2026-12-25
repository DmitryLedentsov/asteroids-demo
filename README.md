# VOID / SIGNAL

Procedural wireframe space combat demo, built with plain HTML, JavaScript and Canvas 2D. No framework, bundler, server-side game logic or image assets.

## Play

Clone the repository and open `index.html` in a browser, or serve it locally:

```sh
python3 -m http.server 8080
```

Open http://localhost:8080. The physics library is vendored, so play does not require an internet connection.

## Controls

| Key | Action |
| --- | --- |
| W / Up | Thrust |
| A / D or Left / Right | Turn |
| S / Down | Active braking |
| Space | Fire |
| Shift | Afterburner |
| Mouse wheel | Tactical zoom |
| Escape | Pause |
| SFX button | Toggle synthesized sound |

Touch controls appear on coarse-pointer devices.

## Sectors

- **Cinder Belt:** mineral debris and seven hostiles, two allied ships.
- **Pelagic Reach:** sparse icy debris and eleven faster hostiles, three allies.
- **The Red Silence:** wreckage and fourteen hostiles including heavy gunships, four allies.
- **Capital Assault:** nine allied ships, twelve escorts and an AI-controlled 82-unit carrier with four destructible turret modules. Disable the turrets to remove most of the hull's damage resistance, then destroy the carrier.

Eliminate all hostiles on patrol maps; destroy the carrier in Capital Assault. The sector selector also lets you start any map directly.

## Implementation

- **Physics:** Planck.js (Box2D port), zero gravity, dynamic polygon fixtures, forces and impulses, projectile CCD, category/mask filtering, deferred body destruction and a fixed 60 Hz simulation. Rendering interpolates previous/current poses.
- **Camera:** separately damped velocity look-ahead, small dead zone, frame-rate-independent exponential position smoothing, wide tactical framing, manual zoom, subtle speed-dependent zoom, world bounds and restrained impact shake. At 1280×720 the pilot hull is about 16 pixels long at default zoom.
- **Art:** black background, unfilled polygon hulls and rocks, three depth layers of parallax star points, circular exhaust and projectile particles, geometric shockwaves and fading world-space motion trails. No raster scenery, texture maps, polygon fills or image drawing. Based on the supplied geometric Asteroids HTML reference.
- **AI:** three ship classes with different speed, acceleration, health, weapons and turning response; target lead, obstacle avoidance and approach/orbit behavior; allied and hostile bots select opposing ships independently. The carrier uses compound polygon fixtures, slow propulsion and independently aimed turrets.
- **UI:** sector menu, hull and boost bars, radar, off-screen enemy markers, score, pause and retry.

Inspired by the physics architecture of [the original Java Asteroids project](https://github.com/DmitryLedentsov/asteroids), rather than a port of its presentation or rules.

## Verification

Run the headless simulation smoke test with Node.js:

```sh
node tests/smoke.cjs
```

This runs the actual bundled Planck library with a stub Canvas/DOM, exercises all sectors, collision damage, boost, cleanup and completion states. It is not a browser screenshot or a visual quality test.

## Third-party code

`vendor/planck.min.js`: Planck.js 1.6.0, upstream source commit [35cc371](https://github.com/piqnt/planck.js/commit/35cc371a711cf8d312efa0d9fe0050a4fa789e69). MIT license in `vendor/PLANCK-LICENSE.txt`.
