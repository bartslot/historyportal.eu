---
type: plan
project: historyportal
topic: rome-market
status: draft
related: [history-lines, character-bones, 3d-pipeline/rig-and-face]
---

# Rome, AD 210 · Direct a living market

**Build target** [Local street preview](http://localhost:5197/?lookTest=street) · **Prepared** 21 December 2026 · **Scope** One interactive scene for the existing map, local development only.

**The first minute**  
Click **Fly to market**. Italy fills the screen. The camera descends past the Colosseum, picks out a striped awning and settles behind Arissa. A porter passes between her and the fruit seller. The awning lifts, her cloak catches the same gust and a little dust moves along the paving. Type **buy groceries**. She yields to the porter, joins the queue, looks at the seller and takes a basket. Type **walk to the right**. She turns, walks with the basket and stops with both feet planted. The market keeps going while the director thinks.

**The first proof** is an uninterrupted shot of that purchase at a measured frame rate. Run the entire scene on Bart's Mac this week. Train nothing. Keep an honest compatibility mode for WebGL-only devices. A trained neural model must visibly affect the live world for the neural milestone to pass. A chat classifier alone does not count.

## 1 · Handoff to the Claude Opus 5.5 lead

Use the following as the opening brief for the coding session.

> Lead the Rome market build in the existing History Portal street preview. Read the local project rules, this plan and the current diff. Run the companion preflight. Establish the base and frame budget first. Create one integration branch and five non-overlapping worker branches from the same contract commit. Run the independent tasks below concurrently where available. Keep the current Rome preview, foliage work and local media safe. Merge and test after each playable milestone. Run the acceptance script in section 9 with the real Arissa, report the measured results and show the scene at port 5197. Keep unresolved neural or physical failures visible in the report. Do not train models, publish, push, deploy or send local assets to a service.

### Working locations and ownership

| Item | Location or rule |
|---|---|
| Canonical Git checkout | `/Users/bartslot/BartsAutomation/BartsDev/apps/historyportal.eu`. Its current branch may lack the preview. |
| Working preview inspected | `/private/tmp/colosseum-preview`, Step 12 plus foliage, commit `51a227fd7d68fd51a70174711f7ff02039abdeea`. Recheck before branching. |
| Existing draft | [City Builder plan](https://github.com/bartslot/historyportal.eu/blob/195472378e3b91dbdc91be1f644504a57f9a1818/tmp-review/rome-plan/city-builder-plan-astra.md). Retain its camera regressions and History Lines artwork. |
| Character source | `/Users/bartslot/BartsMedia/3d-pipeline/Rome200AD/Characters/Arissa.fbx`. Preserve the source. |
| Proposed memory destination | `/Users/bartslot/BartsAutomation/BartsDev/memory/historyportal/topics/rome-market/plan.md`. This draft is supplied separately. Check for an existing topic before filing, preserve decisions and register the topic in the project index. |

**[verified]** During planning the active preview advanced from `8b090af2d` to `51a227fd7`. The latter includes the previously uncommitted changes in `street-scene.js`, `foliage.js` and `__tests__/foliage.test.js`. The site passed again on that revision. Record HEAD and status at start and finish. Never reset, stash or overwrite those edits. Use a separate Git worktree for integration, based on the latest agreed preview commit. If the foliage work is still in progress, work adjacent to it. Reconcile with its owner before touching overlapping code. Test on a free alternate port first. Only the lead integrates the reviewed changes into the preview served on 5197. Preserve its existing process and HMR where possible. If it is occupied by a different checkout, keep it running and report the alternate URL until the integration can be applied safely.

**Preflight** · From the directory containing the two supplied files, run the following. Both arguments are optional and default to the inspected paths. It uses the checkout's existing dependencies. It reads local files without serving the FBX, writing files or invoking Blender.

```sh
node rome-market-preflight.mjs /private/tmp/colosseum-preview /Users/bartslot/BartsMedia/3d-pipeline/Rome200AD/Characters/Arissa.fbx
```

Record the output with baseline captures. A changed SHA or mesh name requires inspection. A site collision requires reselection before props are placed.

### Parallel ownership

All new module paths below start at `resources/js/timemap/market/`. The lead owns shared contracts, dependency manifests, harness markup, the existing map code and final merge. Each worker owns tests alongside their modules. Keep code reusable outside `tmp-review`, which is temporary.

| Owner | Files and output | Can start with | Merge proof |
|---|---|---|---|
| Lead · integration and profiling | `index.js`, `contracts.js`, `metrics.js`, `camera.js`, existing map and preview adapters | Current street preview | Baseline, flight, pause, recovery and no leaking listeners |
| A · place and light | `place/`, `market-layout.json`, stalls, spawn areas, visible ground and collision footprints | Fixed local coordinates | Empty site with readable Colosseum, three working stall positions, no street obstruction |
| B · Arissa and motion | `actors/`, local asset converter, skeleton adapter, contact and gesture tests | FBX, flat test floor, route samples | Walk, turn, stop, pick up and carry a basket without rig separation |
| C · population | `simulation/`, actions, schedules, routes, queue and inventory | Layout schema and capsule actors | Headless seeded purchase, cancellation, congestion and recovery |
| D · neural physics and environment | `physics/`, model manifests, shared wind, awning, cloak, dust, solver telemetry | Hanging cloth strip, prerecorded joint transforms | Pretrained inference moves visible vertices, plus a working physical fallback |
| E · director and scenario tests | `director/`, `scenarios/`, accessible controls, input parser, replay and browser tests | Mock command receiver and event stream | Typed commands change the simulated world and produce truthful receipts |

Lead establishes schemas and fixtures before splitting. A provides the actual collision layout to C. B supplies animated attachment transforms and swept limb shapes to D. C owns actor position and transaction state. E observes them. Only the lead changes the render loop. If a specialist blocks, continue with their fixture and keep the affected milestone open.

## 2 · The place, the camera and the drawing

**[verified]** The Step 12 plan contains 2,868 lots and 1,017 trees. A 34 × 22 m rectangle centred at **[12.49091, 41.89032]** in longitude, latitude order lies inside the source polygon “Colosseum square and Meta Sudans”. The preflight found no overlap with plan lots, landmark or keep-out polygons, generated street area or tree origins. The landmark centre lies about 117 m away on bearing 97.1°. This is a plausible staging area. There is no claim that these specific stalls existed there. **[unverified]** Ground slope, tree crowns, surface clearances and live sight lines still need inspection.

**Coordinate contract.** Work in metres, +X east, +Y up, +Z south. The market origin is the centre above. Use the existing street group's `userData.local` conversion to place one root and inverse-project samples for the same elevation function used by the city. Subtract the city's base elevation exactly once. Use a shared surface for collision and rendering. Check four corners, each stall foot, both entry lanes and each foot plant against the loaded ground. Missing height data keeps the camera overhead until it resolves or reports an error.

| Local [x, z] in metres | Staging fixture |
|---|---|
| [−4, 0] | Arissa faces east. Keep an unobstructed strip along z for first left and right tests. |
| [3, −4] | Fruit stall. Counter faces west. Vendor stands behind it. Pickup at [1.8, −4]. |
| [6, 4] | Bread stall with a second service queue. |
| [−1, 7] | Basket stand, visually distinctive red cloth. |
| [−13, −7], [13, 7] | Entry and exit zones. Add off-camera approach paths and test their clearance. |
| z near 0 | Main through route. Keep the sight line east to the arches and leave space to pass a stopped shopper. |

Use the same layout records for props, navigation obstacles, approach points, queue spacing, service targets, shadow anchors and item sockets. Let A adjust these proposed coordinates after live checks. Model a period-inspired market with timber, linen, baskets, pottery, figs and bread. Vary faces, proportions and activity. Keep Arissa distinct. Her Mixamo outfit is a prototype costume. Hide the weapon mesh. Review the costume before representing it as a reconstruction.

**Flight** · Keep **Far** and **Fly to the Colosseum**. Add **Fly to market** beside them on the street preview. Explicitly set year 210 for market mode, preserve the previous year, camera and FOV for exit. The existing harness defaults to 100. Do not silently show this market in every year.

1. Begin preloading on button focus or press. In about four seconds fly to a district overview showing the oval and square. Hold there if the terrain, actor or layout is pending.
2. Descend over the western square in about three seconds. Use a waypoint clear of walls and canopies. Recheck clearance along the sampled path, cancel on user camera input and offer Resume.
3. Settle facing east, with Arissa at the left third and produce to the right of her. Preserve the bottom 10% for direction. Keep the arches visible in at least the establishing frame. Track her softly only when she leaves the safe frame. Respect reduced motion.
4. **[verified]** Street mode currently caps map zoom at 21 and pitch at 80°. First measure the resulting pixel height. Aim for 25–40% of the usable frame in the purchase shot. If the cap prevents this, introduce a market-only closer camera with its own restored limits, test terrain, near plane and precision, and reuse the exact same scene transforms. Never scale the actor to fake a close-up.

**History Lines** · Match Rome's existing wash, sun, haze and paper. Give foreground figures a clear outside contour and a few short parallel strokes in shadow. Attach hatching to the moving surface. Fade tiny strokes before they shimmer. Let sun and eye direction determine the readable face of a fold. A gust first lifts the awning's loose edge, then passes through Arissa's cloak and a small cluster of leaves. Let the cloth settle between gusts. Keep the transaction legible when the porter crosses the scene.

## 3 · One world and one clock

**[verified]** Entry is `tmp-review/colosseum/index.html` through `renderLessonMap` in `resources/js/lesson-map.js`. Three.js shares the MapLibre GL context in `resources/js/timemap/map-landmarks.js`. The current street group can be disposed and rebuilt when real terrain arrives. Its visibility is switched while drawing landmarks. A second canvas or parallel camera would invite alignment errors.

- Load market modules only on request under the street flag. The existing city, far map and lessons must work with market disabled. Pass a market adapter explicitly from the preview. Keep `window.__cityStats` as a diagnostic only.
- Attach the market root for the **street pass**, before its render, using the existing city projection and depth. Detach the root before city disposal and reattach after a rebuild. Keep logical state independent of render objects. Preserve landmark occlusion and use the owning renderer's state reset.
- Drive the simulation once per presented map frame from one monotonic clock. Start with fixed 1/60 s physical steps, 30 Hz movement planning, 2 Hz goal decisions plus immediate events. Interpolate visible poses. Cap catch-up at four steps, record dropped time, pause on hidden tabs and reset the accumulator on return. A neural solver may require smaller internal substeps. Never wait synchronously for it.
- Schedule `map.triggerRepaint()` while the market is active. Stop on exit, cancel obsolete loads by scene generation ID, release model resources, dispose only owned assets and restore map controls. Handle device loss and late results without duplicating actors.
- Use this order within a simulation step. Consume validated commands, select tasks, reserve services, find routes, adjust velocity, integrate and constrain the body, solve foot and hand targets, update cloth anchors and effects, then commit interaction events. Render the last complete state.

### Shared contract, owned by the lead

```ts
type XZ = readonly [number, number]
type Command =
  | { kind: 'walk', actor: string, delta: XZ }
  | { kind: 'buy', actor: string, item: 'groceries' | 'bread' | 'figs' }
  | { kind: 'spawn', count: number }
  | { kind: 'stop', actor: string }
  | { kind: 'wind', strength: 'calm' | 'breeze' | 'gust' }
  | { kind: 'reset', seed: number }
type Envelope = { id: string, scene: number, tick: number, command: Command }
type Receipt = { id: string, tick: number, state: 'accepted' | 'running' |
  'completed' | 'cancelled' | 'failed', reason?: string }
type Stall = { id: string, footprint: XZ[], queue: XZ[], pickup: XZ,
  seller: XZ, stock: Record<string,number>, handoffHeightM: number }
```

The world exposes `enqueue(envelope)`, `step(dt)`, `snapshot()`, `subscribe(listener)` and `dispose()`. Validate external input at runtime. Reject stale generations and duplicate IDs. Record the seed, ordered commands, resolved movement vectors, asset revisions and significant events. Replay asserts equivalent task outcomes within tolerances, not identical GPU pixels.

## 4 · The director lives in the bottom 10%

In market mode reserve a band of 10dvh, safe-area aware, with a translucent warm paper background. Use a single visible line with **Arissa ▾**, a labelled text input, **Send**, **Stop** and a compact action status. Example placeholder “Walk to the right, buy groceries, add 5 people”. Show the last receipt just above the band. Open earlier messages on demand. On small screens collapse history and the selector first, and allow minimum accessible control heights if 10% is too short. Adjust the visible viewport when the keyboard opens.

Enter submits, Escape dismisses history or exits input focus. The visible Stop button cancels the selected actor's task. Gate map keyboard shortcuts while typing. Do not steal focus on each repaint. Use polite live status announcements. Show failures and suggested commands. Keep animation and FPS independent of UI typing.

| Typed input | Execution contract |
|---|---|
| Walk to the right | Default to Arissa. Resolve +3 m along the camera's right vector projected onto the ground at submission. Stop at a reachable safe point or report a blocked path. |
| Walk to the left | Use the opposite vector. With a fixed camera and an unobstructed route this reverses the first walk. |
| Buy groceries | Claim one bundle, join the fruit queue, wait, accept a basket and leave with it. Explain out-of-stock or blocked cases. |
| Add people / add 5 people | Default three. Accept integers 1–12 per request up to a proposed 40-person ambient cap. Report the exact accepted count. Spawn at clear entry zones and walk in. |
| Stop / wind gust / reset market | Decelerate and release reservations, trigger one travelling gust, or restore the original seed and stock respectively. |

Begin with a case-insensitive, bounded grammar for these commands and common synonyms. Support comma- or “then”-separated actions in sequence, with Stop always immediate. Validate the whole sequence first. A new individual movement order replaces the selected actor's existing task and issues a cancellation receipt. Reject unknown, contradictory, negative and ambiguous commands without changing state. Never execute arbitrary JavaScript or expose the shell. Echo text safely.

**Optional semantic language layer.** If paraphrases are needed, rank approved intents with a local pretrained sentence encoder in a worker on submit. Keep quantities and left/right explicit. Ask for clarification on uncertain matches. Store the validated command for replay. Nothing here needs a token stream in the animation loop.

## 5 · People who finish what they start

Start with Arissa and 18 ambient people, including three sellers, two porters, eight shoppers, three passers-by and two people conversing. Use a seeded world clock, distinct appearances and staggered arrivals. Avoid repeating Arissa's face throughout the crowd. New arrivals need an assigned goal, destination and exit condition. Track one inspectable record per person with role, current goal, target, progress, reservation, next decision and last failure.

| Role | Action choices | Visible result |
|---|---|---|
| Seller | Arrange, offer, serve, request stock, rest | A basket changes hands and the stall loses one bundle. |
| Shopper | Browse, compare, queue, buy, leave | A buyer departs with goods or chooses another stall. |
| Porter | Collect stock, carry, deliver, return | Restocks a stall from a finite reserve and walks more slowly under load. |
| Neighbour | Approach, greet, converse, step aside, resume | Two agents face one another without blocking a queue. |
| Passer-by | Cross, pause, inspect, exit | Moves between gateways and yields at a busy junction. |

Select among feasible tasks by need, role, walking cost, queue length and recent repetition. Commit for a minimum interval unless blocked, directed or interrupted by an event. Use a small walkable grid or navmesh with obstacles expanded by each agent's radius. Follow a route with local velocity avoidance, acceleration limits and swept collision checks. Sample ahead for steps and slopes. Use a spatial hash and stable tie-breaks. After two seconds without progress, replan or yield. After repeated failure, release the claim and issue an explicit failure. Keep the hero in view during recovery.

**Purchase invariant.** Reserve stock and a queue slot without decrementing physical stock. The seller and buyer must be at the correct sockets, facing one another, hands within the allowed reach. A single transaction ID commits inventory and basket ownership together. Before commit, cancellation releases everything. After commit, cancellation keeps the purchased item. Never duplicate a basket or allow negative stock. Show the receipt only after the actual transfer.

## 6 · Arissa, movement and the pretrained experiment

**[verified]** The local Three.js FBX loader returned four separate skeleton objects, each with 73 bones in the same order and matching inverse bind matrices. The single 0.033 s clip had zero changing tracks. There are seven dedicated cloak bones. The file is a rigged pose. A walking performance must come from another source.

| Mesh | Triangles | Use |
|---|---:|---|
| arissaBody_Geo | 4,214 | Primary body, about 176.58 raw height units |
| arissaSkirt_Geo | 756 | Skinned waistband with free lower edge |
| arissaCloak_Geo | 2,352 | Wind response with shoulder anchors |
| arissaWeapons_Geo | 1,648 | Hidden for the market |

**Character preparation.** Work on a private derived asset. Validate units against a 1.77 m reference, bind pose, handedness, soles and forward axis. Verify all embedded textures visually. Bind the visible surfaces to one authoritative pose after checking bind spaces, or copy transforms by name if required. Test a bent knee and a full turn before adding fabric. Hide weapons and inspect for exposed gaps. Keep the raw FBX outside public and Git. Serve only the designated derivative through a local preview route. Never expose the media directory. Use a compatible local import path if Blender cannot start. The Three.js preflight worked without texture decoding.

**Movement baseline.** Use a continuous speed-driven gait, grounded stance feet, pelvis adjustment, gaze, hand targets and a carry constraint. Root displacement belongs to navigation. Retarget in local bind space with hip height and stride normalisation. Let the arm solve the final centimetres and lock the basket to the hand only at contact. Prioritise a readable weight shift when stopping or turning. No requirement for a catalogue of clip transitions.

**Neural movement trial.** In parallel, try pretrained [NVIDIA MotionBricks SOMA](https://huggingface.co/nvidia/MotionBricks) for the approach, stop and reach. Use authored endpoint poses and previous poses as context. Map SOMA to Mixamo, preserve joint limits and reproject contacts. Its stock TensorRT demo requires NVIDIA hardware. On this Mac first evaluate ONNX CPU or a reviewed [community CPU implementation](https://github.com/localai-org/motion-bricks.cpp) off the render thread. A locally generated, cached performance is useful for the shot but must be labelled baked. Only label it live if changed targets cause new inference while running. Keep an inference buffer and drop late results. Do not bundle the separate evaluation-only BONES sample motions. Verify terms and provenance of every input.

**Neural world milestone this week.** Start with a visible, pinned awning so the experiment is independent of Arissa's retargeting. Use one travelling wind field and run a pretrained NeDO deformation step during the scene. The same solver can then drive a hanging stall banner or Arissa's cloak where timings allow. The model proposes displacements. Apply collision constraints and update history with the accepted state. Do not use a model as the sole clipping test.

1. Reproduce the [authors' WebGPU example](https://ankachan.github.io/nedo-demos/) for capability checks. Evaluate [NeDO-Web-Sim](https://github.com/scottstts/NeDO-Web-Sim) as a third-party candidate. Check the actual pinned code, model terms, checksum, dependency versions and local loading before adopting. No automatic remote code or model fetch on the lesson path.
2. Keep MapLibre on WebGL. Use asynchronous WebGPU compute with a bounded readback ring. Keep the last complete state during a miss and count its age. Verify coordinate alignment, latency and contact on camera turns. Avoid waiting on readback inside the map callback.
3. Compare identical gusts with the physical baseline and the pretrained solver. Verify a nonzero inference count, changed vertex positions, stable anchors and plausible settling. Record model ID, actual solver, readback lag, cost and failures. A successful demo on a separate page does not pass.
4. For Arissa use a low-resolution garment surface, skin attachments, swept leg and pelvis capsules, gravity, bending, damping and wind. Map it to the visible surface without stretching UV seams. Use existing cloak bones or a physical mesh as the final driver for a region, never both. Keep a physical XPBD fallback for cloak, skirt and awning. Add pooled ground dust on heel strikes and moving leaves with drag. No training this week.
5. On a device without WebGPU or if the model misses its budget, display **Physics · XPBD** with the reason in details. Keep live fabric and the director working. Missing weights or a broken bridge leaves the neural acceptance test open. Measure a second neural behaviour on the hero before claiming neural locomotion.

## 7 · Performance comes first

Put a small always-visible readout in the upper right, outside the director band. Example display values are **31 FPS · 19 people · NeDO live**. Count completed map render events, once per frame, over the trailing second. Update text four times per second. On a static map show Idle after the last sample expires. Never count unrelated animation callbacks as rendered frames.

Expand to show median and p95 frame interval, stall count over 100 ms, actor counts by detail tier, city and market draw calls and triangles, inference steps, readback age, contact errors and quality tier. Label CPU timings accurately. Report GPU time only with supported asynchronous non-disjoint measurements. A shared Three.js counter is not the entire MapLibre workload.

**Proposed targets, unmeasured.** At 1366 × 768 and device pixel ratio 1 on an entry-level 4 GB Chromebook, aim for a median interval ≤33.3 ms and p95 ≤50 ms over 60 s of continuous movement. Separately test native Mac settings. Record device, resolution, backing buffer, browser, hardware acceleration, cold loads and warmed runs. A Mac result cannot sign off Chromebook performance. Check visible long stalls during flight separately.

- Capture identical runs for current Rome, market geometry only, 18 ambient actors, live physics, neural simulation, then 30 and 40 ambient actors. Compare the same camera and seed. First isolate the dominant cost by disabling one subsystem at a time.
- The previous Step 11 experiment reduced submitted triangles by about 19.5% in an isolated eight-view test. Remeasure Step 12 before claiming any gain. Cull on the CPU before detailed generation, include a conservative turning margin, and test the ink batches separately. The existing 40 m refresh threshold can miss new visibility after rotation.
- Select LOD by projected size and importance. Instance repeated crates, awning supports and background actor parts after visibility selection. Keep queue and transaction state even when a character is culled. Use simplified district meshes behind the shot. Preserve hero hands, foot contact and wind movement when reducing distant ink, shadow detail, particle fill or resolution.
- Do not launch a full city rewrite. Split city-wide per-house texture rows into tiles before exceeding device dimensions when enlarging the city. That expansion is outside this market milestone.

## 8 · Integration order

| Gate | What Bart can see | What the lead verifies |
|---|---|---|
| 0 · Measure | Original street preview with FPS | Baseline recording, preflight, year and camera restoration |
| 1 · Place | Fly to market, three stalls and Arissa at correct scale | Camera route with usable horizon, stable ground and consistent depth |
| 2 · Direct | Left, right and stop drive the real rig | World displacement, planted feet and cancellation validated |
| 3 · Trade | A purchase progresses while other people pursue goals | One basket, one stock change, queues and exits remain functional |
| 4 · Life | Awning, cloak, skirt, dust and visible seller response | Side-by-side live neural and conventional runs with actual model telemetry |
| 5 · Classroom | Stable uninterrupted shot and repeatable stress run | Evidence by device, explicit failure list, no independent demo substituted for the market |

This week finish the integrated scene and pretrained test on available hardware. Next week use the render PC, if available, to compare the same SOMA targets and richer motion generation against the Mac recording. Begin with inference and retargeting. Training is a separate future decision. Keep the arena crowd, full carriage simulation and city-wide schedules out of this first acceptance test.

## 9 · Acceptance script and failure tests

Use seed 210 and a fixed camera during movement assertions. Start with Arissa plus 18 ambient actors. Re-run each scenario from reset. Trigger the next command from observed state, not a timer.

| Action | Required evidence |
|---|---|
| Open street, choose Fly to market | The same map descends past the Colosseum. FPS stays visible. Arissa and the stalls stand on loaded ground. |
| Walk to the right, then walk to the left | On a free lane the starting-camera right projection changes by +3 m then −3 m within 0.2 m. Turn camera 90° and repeat. |
| Buy groceries | Observe route, queue, reach and transfer. Seller stock decreases by one, Arissa receives exactly one bundle. No success while waiting. |
| Add 5 people | Ambient count rises from 18 to 23 in an isolated fixture with exits held. Five new IDs have feasible goals. Normal mode also reports concurrent departures. |
| Wind gust, then wind calm | Awning and cloak deform, recover and settle. Capture inference counters, vertex displacement, time and fallback reason. |
| Stop during a purchase, then repeat after transfer | Pending claims release. Completed goods stay owned. No stuck seller or duplicate item. |
| Unknown order, negative count, huge count, repeated Enter | Explain rejected input. No silent spawn, unintended fallback action or duplicate execution. |
| Deny WebGPU, delay model response, remove a stall, block queue | No frozen map or unresolved task. Explicit fallback and clean recovery. |
| Exit and re-enter ten times, change year, hide and resume tab | No duplicate HUDs, detached simulation loops, growing live buffer counts or time jumps. Original Far and Colosseum buttons still work. |

**Physical acceptance** · Start with proposed tolerances of ≤3 cm stance-foot slide on dry paving per planted interval, ≤5 cm item-to-hand separation at transfer and no sustained visible garment penetration deeper than 1 cm for over 100 ms. Measure in world metres and inspect slow motion from two angles. Test turn, step, gust, stationary recovery and a crowded crossing. Report failures even when frame rate passes. These are engineering checks for plausible contact, not a claim of exact physics.

**Deliver from the coding session** · Return the working URL, exact commit and local diffs, before/after frames, a continuous 60 s capture, scenario receipts, performance table, model revision and solver mode, remaining defects and a one-step way to disable the feature. Retain the original Rome view. Keep evidence local.

## 10 · Research translated into engineering choices

| Source | Application and limit |
|---|---|
| [Rockstar Games, Making the Believable Horses of Red Dead Redemption II, GDC 2021](https://media.gdcvault.com/GDC%2B2021/making_horses_gdc2021.pdf) | Borrow ground sensing, avoidance and terrain-dependent speed for the porter. This is a public technical talk about horses. The GTA VI reference describes an intended impression of purposeful life. |
| [NVIDIA, Trace and Pace](https://research.nvidia.com/labs/toronto-ai/trace-pace/) and [ORCA](https://gamma-web.iacs.umd.edu/ORCA/) | Separate destination planning from physical tracking. Use local avoidance plus recovery. Test queue bottlenecks independently. |
| [Johansson, 2013](https://research.chalmers.se/en/publication/173349) and [Dudash, Animated Crowd Rendering](https://developer.nvidia.com/gpugems/gpugems3/part-i-geometry/chapter-2-animated-crowd-rendering) | Cull before instancing and share repeated animation data. Different engines and hardware require fresh measurements. |
| [Praun et al., Real-Time Hatching](https://gfx.cs.princeton.edu/proj/hatching/) | Preserve stroke coherence across distance, scale and motion. |
| [NeDO paper, algorithm 1 and figure 32](https://zhoujingyu.com/nedo.pdf) and [Small Steps in Physics Simulation](https://diglib.eg.org/bitstream/handle/10.1145/3309486-3340247/02-14-macklin.pdf) | Keep geometric collision protection around learned updates. Compare substepping and contact errors under an identical clock. |
| [NVIDIA MotionBricks](https://github.com/NVlabs/motionbricks) and [ONNX Runtime Web](https://onnxruntime.ai/docs/tutorials/web/ep-webgpu.html) | Evaluate pretrained pose generation and CPU versus GPU overhead. ONNX availability alone does not establish a usable browser runtime. |

## Open questions for reviewers

1. Can the current camera keep the handoff readable at both laptop and narrow viewport sizes while preserving the map's depth and terrain?
2. Which cost dominates the target device at 18 and 40 ambient actors, and what is the measured benefit of neural simulation over XPBD in this shot?
3. Can the Mixamo costume pass historical art review after the weapon mesh is removed, or does Arissa need a purpose-built garment before classroom use?
