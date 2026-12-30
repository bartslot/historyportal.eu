// Preview server for the Colosseum on the lesson map (PR 165). Not shipped; remove tmp-review/ before merge.
// Run from the repo root: cp tmp-review/colosseum/coast-cities.pmtiles public/map-detail/coast.pmtiles
//                         npx vite --config tmp-review/colosseum/vite.config.js   → http://localhost:5197/
import { defineConfig } from 'vite'
import { resolve } from 'node:path'
// appType mpa: a file that is not there answers 404, as the real site does. The usual answer (this page, with 200) reached MapLibre as a
// broken tile: the bare "Error" lines in the console, one for each mountain tile without mountains
export default defineConfig({ appType: 'mpa', root: resolve(import.meta.dirname), publicDir: resolve(import.meta.dirname, '../../public'), server: { port: 5197, strictPort: true, fs: { allow: [resolve(import.meta.dirname, '../..')] } } })
