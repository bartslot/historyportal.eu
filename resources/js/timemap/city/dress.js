// What the people of each town wear (docs/cities/people.md: where every line comes from). Data only, as styles.js: a new town
// is a new list. One entry is one sort of person:
//   body    short (a man in a tunic to the knee) | robe (a man, to the ankle) | gown (a woman) | wrap (a woman under one great cloth)
//   share   how many of a hundred
//   wear    what is put on besides, each with its chance: hair longhair beard turban cap tallcap hood veil mantle, and a basket on the head
//   wrap    the mantle is the great cloth, head what lies over head and shoulders (none: the same cloth), tunic the gown where it falls open
//   pattern woven or sewn into the tunic, each with its chance (PATTERNS), in one of the colours of `trim`
//   tunic, mantle, head, legs, belt, shoes   the washes to choose from; belt 'none': the cloth hangs loose; legs 'bare'
const UNDYED = ['#f3ead6', '#ece0c6', '#e6d6b8'];
const WHITE = ['#fbf8f0', '#f6f0e2', '#f3ecdc'];
const EARTH = ['#c9a57c', '#b98e66', '#a98a6b', '#d8bd94'];
const LEATHER = ['#6b4a34', '#7a573d', '#5a4030'];

/** hem: a border above it. clavi: two stripes from the shoulders down. rings: stripes round. stripes: down the whole cloth, a mantle too. */
export const PATTERNS = ['plain', 'hem', 'clavi', 'rings', 'stripes'];

export const DRESS = {
  rome: { skin: ['#e8bd9a', '#dba681', '#cf9870', '#b98058'], people: [
    { body: 'short', share: 44, wear: { basket: 0.12, hair: 1, beard: 0.6, hood: 0.18, cap: 0.16, mantle: 0.2 }, tunic: [...UNDYED, ...UNDYED, '#c9a57c', '#b9705a', '#d9b27c', '#8c7a68'], head: ['#8a6a4c', '#6f5a48', '#a5745a'], mantle: ['#8a6a4c', '#6f5a48', '#a5745a'], legs: ['bare'], pattern: { clavi: 0.45, hem: 0.12 }, trim: ['#8a4a5c', '#a4473f', '#6f4a5c', '#5a4a40'] },
    { body: 'robe', share: 12, wear: { hair: 1, beard: 0.8, mantle: 1 }, tunic: WHITE, mantle: ['#fbf8f0', '#f3ecdc', '#fbf8f0', '#d8c7a6'], belt: 'none', pattern: { clavi: 0.6 }, trim: ['#8a4a5c', '#a4473f', '#6f4a5c'] },
    { body: 'gown', share: 44, wear: { basket: 0.08, longhair: 0.5, veil: 0.6, mantle: 0.55 }, tunic: ['#f3ead6', '#c8705a', '#d6a94f', '#8fa07c', '#a4707c', '#8fa6b8', '#e6cf9c'], head: ['#f6efe0', '#c98a6a', '#d9b27c', '#8fa07c'], mantle: ['#a4574b', '#d6a94f', '#f1e6d0', '#7f8f9c', '#8a6a78'], pattern: { hem: 0.35, clavi: 0.15 }, trim: ['#a4574b', '#6f4a6c', '#d6a94f', '#f3ead6'] },
  ] },
  constantinople: { skin: ['#e6b794', '#dba681', '#cf9870'], people: [
    { body: 'short', share: 44, wear: { basket: 0.06, hair: 1, beard: 0.4, mantle: 0.3 }, tunic: [...UNDYED, '#c96f55', '#d9a05a', '#7f9fb5', '#9aae7c'], mantle: ['#a5745a', '#6f7f8c', '#b98e66', '#8a9470'], legs: ['#a98a6b', '#8c7a68', '#c9b08c'], pattern: { hem: 0.45, clavi: 0.25 }, trim: ['#8d4a5c', '#d6a94f', '#5f7f99'] },
    { body: 'robe', share: 14, wear: { hair: 1, beard: 0.7, mantle: 0.9 }, tunic: WHITE, mantle: ['#8d5a68', '#f1e6d0', '#7a6a88', '#e3c48e', '#6f8494'], pattern: { hem: 0.5, clavi: 0.3 }, trim: ['#8d4a6c', '#d6a94f'] },
    { body: 'gown', share: 42, wear: { veil: 1, mantle: 0.35 }, tunic: ['#c8705a', '#8fa6b8', '#d8ae62', '#a9b48a', '#e7d3ae'], head: ['#f6efe0', '#a45f58', '#7c8ea2', '#8a6a86'], mantle: ['#8d4a5c', '#7c8ea2'], pattern: { hem: 0.5, clavi: 0.2 }, trim: ['#d6a94f', '#f3ead6', '#6f4a6c'] },
  ] },
  cordoba: { skin: ['#e6b794', '#d9a47c', '#c78e66'], people: [
    { body: 'robe', share: 34, wear: { hair: 0.75, beard: 0.7, cap: 0.35, mantle: 0.25 }, tunic: [...WHITE, '#d9c08e', '#8fa9b8', '#b9695a'], head: ['#f6efe0', '#b9584c', '#6f8a78'], mantle: ['#f3ecdc', '#7a5e4c', '#8c4f46'], pattern: { hem: 0.3, rings: 0.1 }, trim: ['#b9584c', '#5f7d6e', '#d9b566'] },
    { body: 'robe', share: 10, wear: { turban: 1, beard: 0.9, mantle: 0.6 }, tunic: WHITE, head: WHITE, mantle: ['#5f7d6e', '#a4574b', '#d9b566'] },
    { body: 'short', share: 24, wear: { basket: 0.1, hair: 1, beard: 0.5, cap: 0.25 }, tunic: [...UNDYED, ...EARTH], legs: ['bare', '#e6d6b8'], head: ['#c9a57c', '#b9584c'] },
    { body: 'gown', share: 20, wear: { veil: 1 }, tunic: ['#b9584c', '#5f8f8a', '#d6a94f', '#7f8fb0', '#f3ecdc'], head: ['#fbf8f0', '#e7cfa0', '#8fa9b8'], pattern: { hem: 0.35, rings: 0.12 }, trim: ['#d6a94f', '#f3ecdc'] },
    { body: 'wrap', share: 12, tunic: ['#b9584c', '#5f8f8a', '#d6a94f', '#7f8fb0'], mantle: [...WHITE, '#d8c7a6'], pattern: { stripes: 0.1 }, trim: ['#b98e66', '#8fa9b8'] },
  ] },
  paris: { skin: ['#f0c8aa', '#e8bb9a', '#dfae8c'], people: [
    { body: 'short', share: 42, wear: { basket: 0.05, hood: 0.6, hair: 1, cap: 0.2, beard: 0.25 }, tunic: ['#8a5f4a', '#5f7f99', '#7f8f5c', '#b05a4a', '#c9a57c', '#8d8478'], head: ['#a4473f', '#4f6f8a', '#6f7a4c', '#7a6a5c'], legs: ['#6a6259', '#a4473f', '#4f6f8a', '#8c7a50'] },
    { body: 'robe', share: 13, wear: { hood: 0.7, hair: 1, cap: 0.3 }, tunic: ['#5d5a63', '#7b3f45', '#3f566e', '#6b5a48'], head: ['#7b3f45', '#3a3a42'], pattern: { hem: 0.3 }, trim: ['#b9a88c', '#8c7a68'] },
    { body: 'gown', share: 45, wear: { veil: 0.85, longhair: 0.15, mantle: 0.12 }, tunic: ['#5f7f99', '#a4574b', '#7f8f5c', '#b98e66', '#8a6a78', '#c9b08c'], head: WHITE, mantle: ['#6b5a48', '#4f5f74'], pattern: { hem: 0.22 }, trim: ['#d6b25c', '#e6dcc8', '#7b3f45'] },
  ] },
  alexandria: { skin: ['#dba47c', '#c78d64', '#b27a54', '#e4b48e'], people: [
    { body: 'short', share: 46, wear: { basket: 0.16, hair: 1, beard: 0.35, cap: 0.18, mantle: 0.18 }, tunic: [...WHITE, ...UNDYED, '#d99a78', '#b9c48e', '#c9a57c', '#8fa6b8'], head: ['#c9a57c', '#b98e66', '#a45f58'], mantle: ['#a5745a', '#8a6a4c', '#7f8f9c', '#d9b27c'], legs: ['bare'], belt: EARTH, pattern: { clavi: 0.5, hem: 0.1 }, trim: ['#8d5a78', '#a4473f', '#4f5f74'] },
    { body: 'robe', share: 14, wear: { hair: 1, beard: 0.7, mantle: 1 }, tunic: WHITE, mantle: ['#fbf8f0', '#f1e6d0', '#e3c48e'], belt: 'none', pattern: { clavi: 0.6 }, trim: ['#8d5a78', '#a4473f'] },
    { body: 'gown', share: 40, wear: { basket: 0.1, longhair: 0.5, veil: 0.5, mantle: 0.6 }, tunic: ['#fbf8f0', '#c8705a', '#8d5a78', '#93a86c', '#dcae62', '#ece0c6'], head: WHITE, mantle: ['#f6efe0', '#a45f78', '#8fa6b8'], pattern: { clavi: 0.35, hem: 0.25 }, trim: ['#8d5a78', '#d6a94f', '#f3ead6'] },
  ] },
  cairo: { skin: ['#d9a47c', '#c78d64', '#ad7650', '#8f5f42'], people: [
    { body: 'robe', share: 52, wear: { basket: 0.04, turban: 0.92, cap: 0.08, beard: 0.85, mantle: 0.25 }, tunic: [...WHITE, '#7f9fb5', '#c9a57c', '#a9b48a', '#d9b27c'], head: WHITE, mantle: ['#6f5a48', '#5f7f99', '#e6d6b8'], pattern: { stripes: 0.2, hem: 0.12 }, trim: ['#5f7f99', '#8c5a44', '#d9b27c', '#6f5a48'] },
    { body: 'short', share: 20, wear: { basket: 0.2, turban: 0.55, cap: 0.45, beard: 0.5 }, tunic: [...UNDYED, '#8fa9b8', '#b98e66'], head: UNDYED, legs: ['#f3ead6', 'bare'], pattern: { stripes: 0.2 }, trim: ['#5f7f99', '#b98e66'] },
    { body: 'wrap', share: 28, tunic: ['#c98a6a', '#a4574b', '#d9b27c', '#7f9fb5', '#a9b48a', '#f1e6d0'], head: [null, '#fbf8f0', null, '#e7cfa0', '#f3ecdc'], mantle: ['#f3ecdc', '#e3d3b4', '#7f9fb5', '#c9a57c', '#6f7f8c', '#d8c7a6', '#a9846a', '#f1e6d0', '#a9b48a'], pattern: { stripes: 0.25 }, trim: ['#5f7f99', '#4a5a74', '#f3ecdc'] },
  ] },
  carthage: { skin: ['#dba47c', '#cc9269', '#b57d56'], people: [
    { body: 'robe', share: 38, wear: { hair: 1, beard: 0.8, tallcap: 0.18, cap: 0.4 }, tunic: [...WHITE, '#c96f55', '#a85a6c', '#e3c48e'], head: ['#a85a6c', '#f3ead6', '#c98a5c'], belt: 'none', pattern: { hem: 0.45 }, trim: ['#8d4a6c', '#c96f55', '#d6a94f'] },
    { body: 'short', share: 26, wear: { basket: 0.1, hair: 1, beard: 0.6, cap: 0.35 }, tunic: [...UNDYED, ...EARTH], head: EARTH, legs: ['bare'] },
    { body: 'gown', share: 36, wear: { basket: 0.08, veil: 0.6, longhair: 0.4 }, tunic: ['#fbf8f0', '#a85a6c', '#d98f5c', '#8ea2b8', '#e6cf9c'], head: ['#fbf8f0', '#c96f55', '#e6cf9c'], pattern: { hem: 0.4, rings: 0.1 }, trim: ['#8d4a6c', '#fbf8f0', '#d6a94f'] },
  ] },
  baghdad: { skin: ['#dba47c', '#c98f66', '#b37a54', '#8f5f42'], people: [
    { body: 'robe', share: 48, wear: { turban: 0.6, tallcap: 0.4, beard: 0.95, mantle: 0.4 }, tunic: [...WHITE, '#c9a57c', '#a9b48a', '#b9695a', '#8fa9b8'], head: [...WHITE, '#4a4540'], mantle: ['#4a4540', '#8c5a44', '#5f7d86'], pattern: { stripes: 0.2, hem: 0.15 }, trim: ['#8c5a44', '#5f7d86', '#d9b27c'] },
    { body: 'short', share: 24, wear: { basket: 0.18, turban: 0.5, cap: 0.5, beard: 0.7 }, tunic: [...UNDYED, ...EARTH], head: UNDYED, legs: ['bare', '#e6d6b8'], pattern: { stripes: 0.15 }, trim: ['#8c5a44', '#5f7d86'] },
    { body: 'wrap', share: 28, tunic: ['#b9695a', '#d9b27c', '#8fa9b8', '#a9b48a', '#f3ead6'], head: [null, '#fbf8f0', null, '#e7cfa0'], mantle: ['#f3ecdc', '#6f6a76', '#7f8fa0', '#d8c7a6', '#8a5f5a', '#b98e66', '#8f9a78'], pattern: { stripes: 0.2 }, trim: ['#f3ecdc', '#5f6f84'] },
  ] },
  babylon: { skin: ['#d9a47c', '#c78d64', '#ad7650'], people: [
    { body: 'robe', share: 40, wear: { longhair: 1, beard: 1, cap: 0.7, mantle: 0.6 }, tunic: ['#f3ead6', '#b9584c', '#d6a052', '#6f8fa8', '#e6d6b8'], head: ['#c96f55', '#f3ead6', '#c9a057'], mantle: WHITE, pattern: { hem: 0.55, rings: 0.2 }, trim: ['#b9584c', '#d6a052', '#4f6f8a'] },
    { body: 'short', share: 24, wear: { basket: 0.12, longhair: 1, beard: 0.8 }, tunic: [...UNDYED, ...EARTH], legs: ['bare'] },
    { body: 'gown', share: 36, wear: { basket: 0.1, longhair: 0.5, veil: 0.5, mantle: 0.5 }, tunic: ['#f3ead6', '#c96f55', '#d6a052', '#7f9fb5', '#a45f58'], head: UNDYED, mantle: ['#b9584c', '#f1e6d0', '#c9a057'], pattern: { hem: 0.5, rings: 0.2 }, trim: ['#d6a052', '#f3ead6', '#8a4a4c'] },
  ] },
  isfahan: { skin: ['#e2b28c', '#d49e76', '#bf875f'], people: [
    { body: 'short', share: 56, wear: { basket: 0.07, turban: 0.9, cap: 0.1, beard: 0.55, mantle: 0.12 }, tunic: ['#c96f55', '#6f9f96', '#d9b255', '#8a9ac0', '#c98aa0', '#e9dcc0', '#94a86a'], head: ['#fbf8f0', '#fbf8f0', '#e7d3ae', '#d9b8a0', '#b9c8b0'], legs: ['#a4473f', '#5f7d6e', '#d6b25c', '#7a5a78'], belt: ['#d9a03c', '#b0503f', '#4f8a8c', '#f1e6d0'], mantle: ['#8c4f46', '#5f7d6e'], pattern: { hem: 0.2, stripes: 0.12 }, trim: ['#d6b25c', '#f1e6d0', '#7a4a48'] },
    { body: 'robe', share: 14, wear: { turban: 1, beard: 1, mantle: 0.7 }, tunic: WHITE, head: WHITE, mantle: ['#8a6a4c', '#6f7f8c', '#7a4a48'] },
    { body: 'wrap', share: 30, tunic: ['#c96f55', '#6f9f96', '#d9b255', '#8a9ac0', '#c98aa0', '#94a86a'], mantle: WHITE },
  ] },
  venice: { skin: ['#efc6a6', '#e4b592', '#d6a27c'], people: [
    { body: 'robe', share: 18, wear: { cap: 1, hair: 1 }, tunic: ['#46424a', '#b0353a', '#8c3038', '#5a5f8c', '#7a4a6a', '#a8763c', '#5f6f5a'], head: ['#2f2d32', '#8c3038', '#a4302e'], belt: 'none' },
    { body: 'short', share: 42, wear: { basket: 0.06, cap: 0.75, hair: 1 }, tunic: ['#b0453d', '#e2b95c', '#6f8f5c', '#f3ead6', '#5f7f99', '#7a573d'], head: ['#a4302e', '#2f2d32', '#a4302e'], legs: ['#a4302e', '#3f5f7a', '#f1e6d0', '#5f7a4c', '#c9a057'], pattern: { stripes: 0.2, hem: 0.12 }, trim: ['#f1e6d0', '#d6a94f'] },
    { body: 'gown', share: 40, wear: { longhair: 0.55, veil: 0.45, mantle: 0.12 }, tunic: ['#b0453d', '#d69a3f', '#5f7d6e', '#6f5f8c', '#e6cf9c', '#8c5a44', '#8fa6b8', '#c08aa8'], head: ['#fbf8f0', '#fbf8f0', '#4a464e'], hair: ['#b98a4c', '#8a5a34', '#5a3c28'], mantle: ['#4a464e'], pattern: { hem: 0.4 }, trim: ['#d6a94f', '#f3ead6', '#4a464e'] },
  ] },
  florence: { skin: ['#efc6a6', '#e4b592', '#d6a27c'], people: [
    { body: 'robe', share: 24, wear: { cap: 1, hair: 1 }, tunic: ['#b5342e', '#b5342e', '#c25a50', '#4a444c', '#8a4a5c'], head: ['#b5342e', '#b5342e', '#3a363c'], belt: 'none' },
    { body: 'short', share: 36, wear: { basket: 0.06, cap: 0.7, hair: 1, mantle: 0.15 }, tunic: ['#8a5f42', '#5f7a4c', '#c98a4a', '#5f7f99', '#b0453d', '#c9b08c'], head: ['#b5342e', '#3a363c', '#5f7a4c'], legs: ['#a4302e', '#4f6f58', '#3f5f7a', '#6a5a4c', '#d9c8a8'], mantle: ['#8c3038', '#5f7a4c'], pattern: { stripes: 0.1, hem: 0.18 }, trim: ['#f1e6d0', '#3a363c', '#d6a94f'] },
    { body: 'gown', share: 40, wear: { longhair: 0.35, veil: 0.65, mantle: 0.2 }, tunic: ['#b0453d', '#8a5f42', '#c08aa8', '#6f8f6c', '#d6a94f', '#7f8fb0'], head: WHITE, hair: ['#c79a58', '#8a5a34'], mantle: ['#4a444c', '#7a573d'], pattern: { hem: 0.4 }, trim: ['#d6a94f', '#f3ead6', '#7a573d'] },
  ] },
  hormuz: { skin: ['#d49e76', '#bd845c', '#9c6a48', '#7c5038'], people: [
    { body: 'robe', share: 54, wear: { turban: 0.8, cap: 0.2, beard: 0.7, mantle: 0.35 }, tunic: [...WHITE, '#f1e2c0', '#e9d6ae', '#e4ddd0'], mantle: ['#b0403a', '#4f7a8c', '#d6a03c', '#e7cfa0', '#8f9a88', '#a9846a'], head: [...WHITE, '#e7cfa0', '#c98a7a', '#8fa9b8', '#d6a03c'], belt: ['#b0403a', '#c9762f', '#4f7a8c', '#7a4a6c', '#d6a03c'], pattern: { stripes: 0.2, hem: 0.25 }, trim: ['#c98a7a', '#7f9fb5', '#d6a03c'] },
    { body: 'short', share: 22, wear: { basket: 0.2, turban: 0.6, cap: 0.4, beard: 0.4 }, tunic: [...UNDYED, '#8fa9b8'], head: UNDYED, legs: ['bare', '#f3ead6'], belt: ['#b0403a', '#4f7a8c'], pattern: { stripes: 0.25 }, trim: ['#b0403a', '#4f7a8c'] },
    { body: 'wrap', share: 24, tunic: ['#b0403a', '#c9762f', '#4f7a8c', '#d6a03c', '#7a4a6c'], head: [null, '#fbf8f0', null, '#e7cfa0'], mantle: ['#fbf8f0', '#c98a7a', '#f3ecdc', '#7f9fb5', '#d8b878', '#f6f0e2', '#a9846a', '#8f9a88'], pattern: { stripes: 0.2 }, trim: ['#b0403a', '#f3ecdc'] },
  ] },
};

/** What heaps over the rim of a basket: linen, greens, figs, onions. */
const BUNDLE = ['#efe3c8', '#8a9a5c', '#b9705a', '#d8b878'];
const HAIR = ['#33261f', '#46342a', '#5a4334', '#2c2320', '#8d8680'];

/**
 * A town's sorts of people as ready looks: what each part is dyed with and which things are worn.
 * @param {string} city
 * @param {() => number} rnd 0..1
 * @param {number} count
 * @param {string[]} parts people.json's parts (skin hair tunic mantle head legs belt shoes)
 * @param {string[]} slots people.json's slots
 * @returns {Array<{body: string, grown: boolean, covered: boolean, worn: number, colours: string[]}>} worn: one bit per slot; grown: no child's dress; covered: cloth round the face
 */
export function looksOf(city, rnd, count, parts, slots) {
  const town = DRESS[city];
  if (!town) return [];
  // every wash of a list has its turn, in an order of chance, before one comes back; and no two went through the same bath of dye
  const turns = new Map(), c = [0, 0, 0];
  const pick = (list) => {
    let left = turns.get(list);
    if (!left?.length) { left = list.map((v) => [rnd(), v]).sort((a, b) => a[0] - b[0]).map((q) => q[1]); turns.set(list, left); }
    return left.pop();
  };
  const bath = (hex) => {
    const n = parseInt(hex.slice(1), 16), light = 1 + 0.14 * (rnd() - 0.55), warm = 0.06 * (rnd() - 0.5);
    c[0] = ((n >> 16) & 255) * light * (1 + warm); c[1] = ((n >> 8) & 255) * light; c[2] = (n & 255) * light * (1 - warm);
    return `#${c.map((v) => Math.min(255, Math.round(v)).toString(16).padStart(2, '0')).join('')}`;
  };
  const all = town.people.reduce((s, p) => s + p.share, 0);
  return Array.from({ length: count }, (_, i) => {
    let at = ((i + 0.5) / count) * all, p = town.people[0];
    for (p of town.people) { if (at < p.share) break; at -= p.share; }
    const on = new Set(['always']);
    for (const [k, chance] of Object.entries(p.wear ?? {})) {
      if (['hood', 'veil', 'cap', 'tallcap'].includes(k) && ['hood', 'veil', 'turban', 'cap', 'tallcap'].some((h) => on.has(h))) continue;   // one thing on a head
      if (rnd() < chance) on.add(k);
    }
    if (['hood', 'veil'].some((h) => on.has(h))) { on.delete('hair'); on.delete('longhair'); }
    if (on.has('turban')) on.delete('hair');
    if (on.has('tallcap')) on.delete('basket');
    if (on.has('basket')) on.delete('mantle');       // its dye is for what lies in the basket
    // nobody goes with a bald crown because no chance fell: a man has his hair, a woman hers
    if (p.body !== 'wrap' && !['hair', 'longhair', 'turban', 'hood', 'veil'].some((h) => on.has(h))) on.add(p.body === 'gown' ? 'longhair' : 'hair');
    const skin = pick(town.skin), tunic = bath(pick(p.tunic ?? p.mantle)), mantle = p.mantle ? bath(pick(p.mantle)) : tunic, legs = pick(p.legs ?? ['bare']);
    const dye = {
      skin, tunic, hair: pick(p.hair ?? HAIR), mantle, head: (p.head || p.body !== 'wrap' ? pick(p.head ?? UNDYED) : null) ?? mantle,
      legs: legs === 'bare' ? skin : legs, belt: p.belt === 'none' ? tunic : pick(p.belt ?? LEATHER), shoes: pick(LEATHER),
    };
    if (on.has('basket')) dye.mantle = pick(BUNDLE);
    // one in six of the men in a short tunic has a sack over the shoulder
    else if (p.body === 'short' && !on.has('mantle') && !on.has('hood') && rnd() < 0.17) { on.add('sack'); dye.mantle = pick(SACK); }
    let at_ = rnd(), pattern = 0;
    for (const [k, chance] of Object.entries(p.pattern ?? {})) { if (at_ < chance) { pattern = PATTERNS.indexOf(k); break; } at_ -= chance; }
    return { body: p.body, basket: on.has('basket'), pattern, trim: pick(p.trim ?? [tunic]), covered: p.body === 'wrap' || on.has('hood') || on.has('veil'), grown: p.body === 'wrap' || on.has('beard') || on.has('turban'), worn: slots.reduce((b, s, k) => (on.has(s) ? b | (1 << k) : b), 0), colours: parts.map((n) => dye[n]) };
  });
}

// The animals, carts and stalls among them. A coat, the cloth on its back, the load; a stall's awning with its stripes, its goods.
const BACK = ['#a4574b', '#b98e66', '#5f7f99', '#8f7a4c', '#7a5a4c'], SACK = ['#d8c39a', '#c9a57c', '#e3d3b4', '#b8a07c'], WOOD = ['#8a6a4c', '#7a573d', '#9a7a58'];
const COATS = {
  horse: { body: 'horse', size: 1, load: 0.8, coat: ['#a06a44', '#8f5c3c', '#b98a5c', '#c4bcb0', '#84583e', '#ab7650'], mane: ['#2c2320', '#3a2a20'] },
  mule: { body: 'horse', size: 0.78, load: 0.9, coat: ['#9a8a78', '#7d6a58', '#8f8278', '#6b5a4c'], mane: ['#3a302a', '#4a3e36'] },
  camel: { body: 'camel', size: 1, load: 0.85, coat: ['#c79a68', '#b98a58', '#d4ae80', '#a87c50'], mane: ['#8a6440', '#9a744c'] },
};
/** What lies in heaps on the stalls, by its colour. docs/cities/people.md says what is sure for which town. No aubergines in Rome, no peppers anywhere: those are American. */
const WARE = { fig: '#7d6b5a', greenfig: '#a3a35c', grape: '#a9b46a', darkgrape: '#5f4a5a', pomegranate: '#cf7a55', pear: '#cdb85c', apple: '#c98a4c', redapple: '#bd5a45', date: '#8a5a38', quince: '#dcbc58', melon: '#c9b878', orange: '#dd9440', lime: '#b5b850', peach: '#e0a070', onion: '#c99a6c', turnip: '#e6d8c4', greens: '#7f9a58', bread: '#c99a5c', apricot: '#e0a04c' };
const WARES = {
  rome: ['greenfig', 'grape', 'pomegranate', 'pear', 'apple', 'fig', 'bread'], constantinople: ['grape', 'pear', 'apple', 'greenfig', 'bread'], cordoba: ['greenfig', 'grape', 'pomegranate', 'melon', 'quince', 'peach'],
  paris: ['redapple', 'pear', 'turnip', 'onion', 'greens', 'bread'], alexandria: ['date', 'fig', 'pomegranate', 'apple', 'date'], cairo: ['date', 'quince', 'apple', 'pear', 'orange', 'greens'], carthage: ['grape', 'pomegranate', 'greenfig', 'bread'],
  baghdad: ['apple', 'quince', 'peach', 'lime', 'orange', 'date'], babylon: ['date', 'onion', 'fig', 'pomegranate', 'greens', 'date'], isfahan: ['melon', 'grape', 'pomegranate', 'melon', 'date', 'apricot'],
  venice: ['pear', 'greens', 'turnip', 'greenfig', 'bread'], florence: ['greenfig', 'pear', 'apple', 'greens', 'onion', 'peach'], hormuz: ['date', 'bread', 'date', 'pomegranate'],
};
/** What else the stalls sell, turn by turn: crates of fruit (load), pots (goods), cloth (bolts), bread (loaves). Our choice. */
const TRADE = {
  default: ['load', 'loaves', 'goods', 'load', 'bolts'], rome: ['load', 'loaves', 'goods'], paris: ['load', 'bolts', 'loaves'], cairo: ['load', 'bolts', 'goods', 'load'], baghdad: ['load', 'bolts', 'goods', 'load', 'loaves'],
  isfahan: ['load', 'bolts', 'load', 'goods'], venice: ['bolts', 'load', 'goods', 'loaves'], florence: ['bolts', 'load', 'loaves'], hormuz: ['bolts', 'goods', 'load'],
};
const CLOTH = ['#a4473f', '#5f7f99', '#d6a94f', '#7a4a6c', '#6f8f6c', '#f1e6d0', '#c08aa8'], LOAF = ['#c99a5c', '#b98548', '#d6ac70'];
const WICKER = ['#b08a58', '#c09660', '#a27c4e'], CLAY = ['#c98a5c', '#b9774e', '#d2a276'];
/** The colours of the awnings and their stripes, where a town has its own. */
const AWNING = { default: ['#f1e6d0', '#e3d3b4', '#d8c39a', '#b9705a', '#7f9fb5', '#c9a057'], cairo: ['#f1e6d0', '#5f7f99', '#b9705a', '#d9b27c', '#8a9470', '#e3d3b4'], baghdad: ['#efe2c6', '#8f4a45', '#6f8f7c', '#d3a24c', '#54708f', '#b98a63', '#f3e9d6', '#8a7a9a'], isfahan: ['#f6efe0', '#6f9f96', '#b9584c', '#d9b255', '#8a9ac0'], venice: ['#f1e6d0', '#b0453d', '#d69a3f', '#e3d3b4'], florence: ['#f1e6d0', '#b5342e', '#d6a94f', '#5f7a4c'], paris: ['#e6dcc8', '#a4574b', '#6f7a4c', '#c9b08c', '#5f7f99'] };

/** How the cloth hangs over four stalls of a town (people.js BOOTH): 0 down to the front, 1 level and slack, 2 over a ridge, 3 none. Isfahan's square had its tents; the rest is our choice. */
const FORM = { default: [0, 1, 0, 3], isfahan: [2, 2, 1, 3], cairo: [1, 0, 1, 3], baghdad: [1, 0, 2, 3], babylon: [1, 1, 0, 3], hormuz: [1, 2, 1, 3], cordoba: [0, 1, 3, 0], paris: [0, 2, 0, 3], florence: [0, 2, 0, 1], constantinople: [0, 1, 2, 3], venice: [0, 0, 1, 3] };

/** Ready looks for the animals, carts and stalls of a town, as looksOf; `kind` says which (people.js KINDS). */
export function beastLooks(city, rnd, parts, slots) {
  const pick = (list) => list[Math.floor(rnd() * list.length)], out = [];
  const add = (kind, body, size, on, dye, pattern = 0, trim = '#f6efe0') => out.push({ kind, body, size, grown: true, pattern, trim, worn: slots.reduce((b, s, k) => (s === 'always' || on.includes(s) ? b | (1 << k) : b), 0), colours: parts.map((n) => dye[n] ?? dye.belt) });
  for (const [kind, c] of Object.entries(COATS)) for (let i = 0; i < 6; i++) add(kind, c.body, c.size * (0.95 + 0.1 * rnd()), ['hair', 'goods', ...(rnd() < c.load ? ['load'] : [])], { skin: pick(c.coat), hair: pick(c.mane), tunic: pick(BACK), mantle: pick(SACK), belt: '#6b4a34' });
  for (let i = 0; i < 5; i++) add('cart', 'cart', 1, [['load'], ['goods'], ['load'], ['goods'], []][i], { belt: pick(WOOD), tunic: pick(['#d9bf7c', '#cdb06a', '#b9a878']), mantle: pick(SACK) });
  const awning = AWNING[city] ?? AWNING.default;
  const ware = (WARES[city] ?? WARES.rome).map((w) => WARE[w]), trade = TRADE[city] ?? TRADE.default;
  for (let i = 0; i < 24; i++) {
    const sells = trade[i % trade.length], cloth = sells === 'bolts', own = (k) => (cloth ? CLOTH[(i * 2 + k) % CLOTH.length] : ware[(i + k) % ware.length]);
    add('stall', 'stall', 1, [sells], { belt: pick(WOOD), hair: pick(['#b8966c', '#c4a47c', '#a98a62']), head: awning[i % awning.length], legs: own(0), tunic: own(1), skin: pick(CLAY), shoes: pick(LOAF), mantle: cloth ? own(3) : sells === 'load' ? own(2) : pick(WICKER) }, i % 3 ? 0 : 4);
    out.at(-1).forms = FORM[city] ?? FORM.default;
  }
  return out;
}
