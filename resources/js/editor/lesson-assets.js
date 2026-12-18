/**
 * The bottom dock's Assets tab, "In this lesson" (bart's mockup, 2026-12-18): x-data="lessonAssets()" in
 * resources/views/livewire/wizard/lesson-assets.blade.php. Lists come from App\Livewire\Wizard\LessonAssets; the
 * search, type and scene filters, the size slider, the list view and "View all" run here.
 */

export const TYPES = ['backdrop', 'character', 'vessel', 'prop']

/** How wide a tile is at size 1 (px), and how tall for its width: a backdrop is a wide plate, a figure tall. */
const TILE = { backdrop: [227, 0.555], character: [164, 0.84], vessel: [189, 0.65], prop: [164, 0.84] }
export const SCALES = [0.7, 0.85, 1, 1.25, 1.55]
const GAP = 12

/** Columns and tile height for a section `width` px wide. */
export function columns (type, width, size = 2) {
  const [base, ratio] = TILE[type] ?? TILE.prop
  const n = Math.max(2, Math.round((width + GAP) / (base * (SCALES[size] ?? 1))))
  const h = Math.round(Math.min(210, Math.max(72, ((width - (n - 1) * GAP) / n) * ratio)))
  return { n, h }
}

/**
 * The items on show. `scope`: '' every scene, 'current', 'unused' (on the shelf, in no scene) or a scene id.
 * @param {Array<{key:string,name:string,type:string,scenes:number[]}>} items
 */
export function filterItems (items, { q = '', type = '', scope = '', current = null } = {}) {
  const term = q.trim().toLowerCase()
  return items.filter((a) => (!type || a.type === type)
    && (!scope || (scope === 'unused' ? a.scenes.length === 0 : a.scenes.includes(Number(scope === 'current' ? current : scope))))
    && (!term || `${a.name} ${a.style ?? ''}`.toLowerCase().includes(term)))
}

/**
 * Sections in type order, each with the items it shows: one row until "View all", unless a filter is on (then all).
 */
export function sections (items, { width = 900, size = 2, list = false, filtered = false, expanded = [] } = {}) {
  return TYPES.map((type) => {
    const all = items.filter((a) => a.type === type)
    const { n, h } = columns(type, width, size)
    const limited = !list && !filtered && all.length > n
    const open = expanded.includes(type)
    return { type, all, n, h, limited, open, shown: limited && !open ? all.slice(0, n) : all }
  })
}

/** The scenes an asset can be placed in, by what it is and what the scene draws with. */
export function targets (item, scenes) {
  if (!item) return []
  const free = scenes.filter((s) => !item.scenes.includes(s.id))
  const p = item.place ?? {}
  if (p.kind === 'stage') return item.type === 'backdrop' ? [] : free.filter((s) => s.kind === 'stage25d' && s.bundle === p.bundle)
  return free.filter((s) => s.kind !== 'stage25d')
}

/** Wait for one window event, or give up after `ms`. */
const once = (name, ms) => new Promise((resolve) => {
  const done = (e) => { clearTimeout(t); window.removeEventListener(name, done); resolve(e ?? null) }
  const t = setTimeout(done, ms)
  window.addEventListener(name, done)
})

export function lessonAssets (labels = {}) {
  return {
    items: [],
    scenes: [],
    requests: [],
    loaded: false,
    q: '',
    type: '',
    scope: '',
    size: 2,
    mode: 'grid',
    expanded: [],
    width: 900,
    inspecting: null,
    target: '',
    busy: false,
    // Browse library
    lib: { filters: null, q: '', era: '', style: '', results: [], picks: [], loading: false },
    // Generate art
    gen: { type: 'backdrop', ref: '', prompt: '' },
    importBusy: false,
    _poll: null,

    init () {
      try { Object.assign(this, JSON.parse(localStorage.getItem('lessonAssets.view') || '{}')) } catch (_) {}
      // The dock is rebuilt on every scene change (script-editor's wire:key), and this with it: the filters live on.
      try { Object.assign(this, JSON.parse(sessionStorage.getItem('lessonAssets.filters') || '{}')) } catch (_) {}
      this.$watch(() => JSON.stringify({ q: this.q, type: this.type, scope: this.scope, expanded: this.expanded }),
        (v) => sessionStorage.setItem('lessonAssets.filters', v))
      const ro = new ResizeObserver(() => { this.width = this.$refs.main?.clientWidth || this.width })
      this.$nextTick(() => this.$refs.main && ro.observe(this.$refs.main))
      // Listed once the tab is on screen: a hidden dock asks the server nothing.
      const visible = () => window.Alpine?.store('view')?.bottomTab === 'icons' && window.Alpine.store('view').assetsView !== 'library'
      if (visible()) this.load()
      else this.$watch(visible, (on) => { if (on && !this.loaded) this.load() })
      // A scene changed under us (layers added, removed, another scene opened): list again, once things settle.
      let t
      const later = () => { clearTimeout(t); t = setTimeout(() => this.load(), 600) }
      const ifLoaded = () => { if (this.loaded) later() }
      window.addEventListener('objscene-changed', ifLoaded)
      window.addEventListener('stage25d-synced', ifLoaded)
      window.addEventListener('keydown', (e) => {
        if (e.key !== '/' || e.metaKey || e.ctrlKey || window.__isTypingTarget?.(e.target)) return
        if (!this.$el.offsetParent || document.querySelector('dialog[open]')) return
        e.preventDefault()
        this.$refs.search?.focus()
      })
      this.$watch(() => [this.size, this.mode], () => localStorage.setItem('lessonAssets.view', JSON.stringify({ size: this.size, mode: this.mode })))
    },

    async load () {
      const [data, requests] = await Promise.all([this.$wire.assets(), this.$wire.requests()])
      this.items = data.items
      this.scenes = data.scenes
      this.setRequests(requests)
      this.loaded = true
    },

    setRequests (requests) {
      const wasBusy = this.requests.filter((r) => r.status !== 'failed').map((r) => r.id)
      this.requests = requests
      const busy = requests.some((r) => r.status !== 'failed')
      clearTimeout(this._poll)
      if (busy) this._poll = setTimeout(async () => this.setRequests(await this.$wire.requests()), 6000)
      // one finished: its picture is on the shelf now
      if (wasBusy.some((id) => !requests.find((r) => r.id === id && r.status !== 'failed'))) this.load()
    },

    get current () { return window.__objScene?.sceneId ?? this.$wire.$parent?.selectedSceneId ?? null },
    get filtered () { return !!(this.q.trim() || this.type || this.scope) },
    get shown () { return filterItems(this.items, { q: this.q, type: this.type, scope: this.scope, current: this.current }) },
    get groups () {
      return sections(this.shown, { width: this.width, size: Number(this.size), list: this.mode === 'list', filtered: this.filtered, expanded: this.expanded })
        .filter((g) => g.all.length || this.requestsOf(g.type).length)
        // a picture being painted takes a place in the first row
        .map((g) => (g.limited && !g.open ? { ...g, shown: g.all.slice(0, Math.max(1, g.n - this.requestsOf(g.type).length)) } : g))
    },
    requestsOf (type) { return this.filtered ? [] : this.requests.filter((r) => r.type === type) },
    toggle (type) { this.expanded = this.expanded.includes(type) ? this.expanded.filter((t) => t !== type) : [...this.expanded, type] },
    clear () { this.q = ''; this.type = ''; this.scope = ''; this.expanded = [] },
    sceneLabel (id) { return this.scenes.find((s) => s.id === id)?.label ?? '' },
    usedLabel (a) { const n = a.scenes.length; return n === 1 ? labels.oneScene : (labels.scenes ?? ':n').replace(':n', n) },

    /** What a tile carries when dragged onto the stage: the same as the library's own tiles. */
    drag (e, a) {
      const p = a.place ?? {}
      if (p.kind === 'stage') e.dataTransfer.setData('application/x-lp-stage25d', p.id)
      else if (p.kind === 'svg' && a.type !== 'backdrop') e.dataTransfer.setData('application/x-lp-icon', String(p.id))
      else { e.preventDefault(); return }
      e.dataTransfer.effectAllowed = 'copy'
    },

    inspect (a) {
      this.inspecting = a
      const t = targets(a, this.scenes)
      this.target = String((t.find((s) => s.id === this.current) ?? t[0])?.id ?? '')
      this.$refs.inspect.showModal()
    },
    get targets () { return targets(this.inspecting, this.scenes) },

    async goTo (id) {
      document.querySelectorAll('dialog[open]').forEach((d) => d.close())
      await this.$wire.$parent.selectScene(id)
    },

    /**
     * Place in scene: a backdrop is set on the server, a figure or prop goes in the way the library puts it in. The
     * scene change rebuilds the dock (and this tab), so everything this tab still has to do happens before it.
     */
    async place () {
      const a = this.inspecting
      const id = Number(this.target)
      if (!a || !id || this.busy) return
      this.busy = true
      const p = a.place ?? {}
      const wire = this.$wire.$parent
      try {
        if (a.type === 'backdrop' && p.kind !== 'stage' && !(await this.$wire.setBackdrop(id, a.key))) return
        this.$refs.inspect.close()
        this.toast(labels.placed.replace(':scene', this.sceneLabel(id)))
        if (p.kind === 'stage') {
          const synced = once('stage25d-synced', 8000)
          await wire.selectScene(id)
          if (window.__stage25d?.sceneId !== id) await synced
          window.__stage25d?.addLayer?.(p.id)
        } else {
          await wire.selectScene(id)
          if (a.type !== 'backdrop') window.Livewire.dispatch('svg-asset:attach', { assetId: p.id })
        }
      } finally { this.busy = false }
    },

    async remove (a) {
      await this.$wire.removeFromLesson(a.key)
      this.$refs.inspect.close()
      this.load()
    },

    // ── Browse library ──────────────────────────────────────────────────────────────
    async openLibrary () {
      this.lib.picks = []
      this.$refs.library.showModal()
      if (!this.lib.filters) {
        this.lib.filters = await this.$wire.libraryFilters()
        this.lib.era = this.lib.filters.era
        this.lib.style = this.lib.filters.styles[0]?.[0] ?? ''
      }
      this.search()
    },
    async search () {
      this.lib.loading = true
      const at = (this._search = (this._search ?? 0) + 1)
      const rows = await this.$wire.library(this.lib.q, this.lib.era, this.lib.style)
      if (at === this._search) { this.lib.results = rows; this.lib.loading = false }
    },
    pick (key) { this.lib.picks = this.lib.picks.includes(key) ? this.lib.picks.filter((k) => k !== key) : [...this.lib.picks, key] },
    async addPicks () {
      const n = await this.$wire.addToLesson(this.lib.picks)
      this.$refs.library.close()
      await this.load()
      this.clear()
      this.scope = 'unused'
      this.toast(n === 1 ? labels.addedOne : labels.added.replace(':n', n))
    },

    // ── Import ──────────────────────────────────────────────────────────────────────
    async doImport () {
      if (this.importBusy) return
      this.importBusy = true
      try {
        const key = await this.$wire.import()
        if (!key) return
        this.$refs.import.close()
        await this.load()
        this.clear()
        this.scope = 'unused'
        this.toast(labels.addedOne)
      } finally { this.importBusy = false }
    },

    // ── Generate art ────────────────────────────────────────────────────────────────
    openGenerate (from = null) {
      document.querySelectorAll('dialog[open]').forEach((d) => d.close())
      this.gen.type = from?.type ?? (this.type || 'backdrop')
      this.gen.ref = from?.key ?? ''
      this.gen.prompt = ''
      this.$refs.generate.showModal()
    },
    get refs () { return this.items.filter((a) => a.type === this.gen.type && a.style === 'History Lines') },
    get refItem () { return this.items.find((a) => a.key === this.gen.ref) ?? null },
    async generate () {
      if (this.gen.prompt.trim().length < 3) return
      const id = await this.$wire.generate(this.gen.type, this.gen.prompt, this.gen.ref || null)
      if (!id) return
      this.$refs.generate.close()
      this.clear()
      this.setRequests(await this.$wire.requests())
      this.toast(labels.painting)
    },
    async dismiss (r) { await this.$wire.dismissRequest(r.id); this.setRequests(await this.$wire.requests()) },

    toast (message) { window.dispatchEvent(new CustomEvent('toast', { detail: { message, type: 'success' } })) },
  }
}
