// Preview server for the Colosseum on the lesson map (PR 165). Not shipped; remove tmp-review/ before merge.
// Run from the repo root: cp tmp-review/colosseum/coast-italy.pmtiles public/map-detail/coast.pmtiles
//                         npx vite --config tmp-review/colosseum/vite.config.js   → http://localhost:5197/
import { defineConfig } from 'vite'
import { resolve } from 'node:path'
export default defineConfig({ root: resolve(import.meta.dirname), publicDir: resolve(import.meta.dirname, '../../public'), server: { port: 5197, strictPort: true, fs: { allow: [resolve(import.meta.dirname, '../..')] } } })
