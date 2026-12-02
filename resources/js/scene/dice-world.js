/**
 * The die's 3D world for dice-roll.js: a transparent Babylon scene over the stage, Havok physics, one bone
 * d6 (public/dice, made by tools/dice/make-d6.py) and an invisible table the size of the stage with a low
 * fence just inside its edges, so the die always lands in view. @planarally/dice throws it and reads the
 * face that ends on top.
 *
 * Loaded on the first roll only: Babylon, Havok's wasm (about 2 MB) and the die cost nothing until then.
 */
import { DiceThrower } from '@planarally/dice/3d'
import { rollString, SYSTEMS } from '@planarally/dice/core'
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera.js'
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight.js'
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight.js'
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color.js'
import { Matrix, Vector3 } from '@babylonjs/core/Maths/math.vector.js'
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder.js'
import { PhysicsAggregate, PhysicsShapeType } from '@babylonjs/core/Physics/index.js'

// The fence stands this far inside the stage's edge. The die's top face is 1.4 above the table, so perspective draws
// it about 9% further out than where it lies: at 1 a die against the fence touched the stage's edge (tester 12-02).
const FENCE_INSET = 2
const FENCE_H = 12
const SETTLE_TIMEOUT_MS = 10_000

const vec = ([x, y, z]) => new Vector3(x, y, z)

export async function createDiceWorld (canvas, { meshUrl, halfH, fov }) {
  const thrower = new DiceThrower({
    canvas,
    antialias: true,
    clearAfter: -1,               // the die stays until the player clears it
    timeout: SETTLE_TIMEOUT_MS,   // a die that never settles rejects; dice-roll.js then shows the number alone
    engineOptions: { alpha: true, premultipliedAlpha: false },
  })
  const { scene } = thrower
  const engine = scene.getEngine()
  engine.setHardwareScalingLevel(1 / (globalThis.devicePixelRatio || 1))   // sharp on a retina board
  scene.clearColor = new Color4(0, 0, 0, 0)

  await thrower.loadPhysics()
  await thrower.loadMeshes(meshUrl)
  const { DX3 } = await SYSTEMS.DX3()

  // Straight down at the table; +z is the top of the screen.
  const camera = new FreeCamera('dice-camera', new Vector3(0, halfH / Math.tan(fov / 2), 0), scene)
  camera.fov = fov
  camera.upVector = new Vector3(0, 0, 1)
  camera.setTarget(Vector3.Zero())
  // Bright and warm, so the bone reads as bone on the board and not as grey plastic; the warm bounce from
  // below keeps the side faces from going dark.
  const sky = new HemisphericLight('dice-sky', new Vector3(0, 1, 0), scene)
  sky.intensity = 1.3
  sky.groundColor = new Color3(0.62, 0.56, 0.48)
  new DirectionalLight('dice-sun', new Vector3(-0.3, -1, 0.4), scene).intensity = 0.7

  let fence = []
  let halfW = halfH

  /** The table and its fence for the stage's current shape. */
  function build () {
    fence.forEach(a => { a.dispose(); a.transformNode.dispose() })
    halfW = halfH * engine.getAspectRatio(camera)
    const table = MeshBuilder.CreateGround('dice-table', { width: 2 * halfW, height: 2 * halfH }, scene)
    const walls = [
      [2, 2 * halfH, halfW + 1 - FENCE_INSET, 0], [2, 2 * halfH, -(halfW + 1 - FENCE_INSET), 0],
      [2 * halfW, 2, 0, halfH + 1 - FENCE_INSET], [2 * halfW, 2, 0, -(halfH + 1 - FENCE_INSET)],
    ].map(([width, depth, x, z], i) => {
      const wall = MeshBuilder.CreateBox(`dice-wall-${i}`, { width, depth, height: FENCE_H }, scene)
      wall.position = new Vector3(x, FENCE_H / 2, z)
      return wall
    })
    fence = [table, ...walls].map(mesh => {
      mesh.isVisible = false
      return new PhysicsAggregate(mesh, PhysicsShapeType.BOX, { mass: 0, friction: 0.7, restitution: 0.4 }, scene)
    })
  }

  /** Where a mesh lies on the canvas, as fractions of its width and height. */
  function project (mesh) {
    const w = engine.getRenderWidth()
    const h = engine.getRenderHeight()
    const p = Vector3.Project(mesh.getAbsolutePosition(), Matrix.IdentityReadOnly, scene.getTransformMatrix(), camera.viewport.toGlobal(w, h))
    return { x: p.x / w, y: p.y / h }
  }

  return {
    /** Throw one d6; makeVectors(halfW, halfH) gives its start and spin. Resolves to { value, x, y }. */
    async throwOne (makeVectors) {
      thrower.removeAll()
      const v = makeVectors(halfW, halfH)
      const before = new Set(scene.meshes)
      const roll = await rollString('1d6', DX3, {
        thrower,
        d100Mode: 100,
        dieDefaults: { physics: () => ({ position: vec(v.position), linear: vec(v.linear), angular: vec(v.angular) }) },
      })
      const die = scene.meshes.find(m => !before.has(m))
      return { value: Number(roll.result), ...(die ? project(die) : { x: 0.5, y: 0.5 }) }
    },
    clear () {
      thrower.removeAll()
      scene.render()   // an empty frame, so the next show does not flash the old die
    },
    start () {
      engine.stopRenderLoop()
      engine.runRenderLoop(() => scene.render())
    },
    stop () { engine.stopRenderLoop() },
    resize () {
      engine.resize()
      build()
    },
    dispose () { engine.dispose() },
  }
}
