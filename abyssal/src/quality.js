// ============================================================================
// quality level, chosen before anything is built
// ============================================================================
// LV: 0 High, 1 Medium, 2 Low. Medium and Low keep every 2nd / 4th leaf, glint and pebble and bake fewer shadows;
// Low also drops anti-aliasing and uses coarser meshes, cheaper filtering and fewer light shaft steps.
// localStorage.abyssal = "level,pixels,detail". abyssalLoad is set while the world is built: still set on the next
// visit means that load crashed the tab, so this one runs a level lower.
const mob = matchMedia('(pointer:coarse)').matches, mem = navigator.deviceMemory;
const keep = (k, v) => { try { localStorage[k] = v; } catch {} };
let SV = [], LV, bad;
try { SV = (localStorage.abyssal2 || '').split(','); bad = localStorage.abyssalLoad; } catch {}
LV = SV[0] ? +SV[0] : mob ? (mem > 7 ? 1 : 2) : mem <= 4 ? 2 : 0;
if (bad && LV < 2) { SV = [++LV]; keep('abyssal2', LV); }
// GregSnap: Safari never says how much memory a phone has, so every iPhone landed on plain Low. Any iPhone with WebGPU
// has a strong GPU, so there Low keeps its small world (memory) but gets anti-aliasing, soft shadows and finer light.
const POSH = LV > 1 && mob && mem === undefined;
const THIN = POSH ? 3 : 1 << LV, SHADOW = LV ? 2048 : 4096, AA = LV > 1 && !POSH ? 1 : 4, WATER = LV > 1 && !POSH ? 256 : 512, RAYN = POSH ? 18 : LV > 1 ? 12 : 34;

// GregSnap: the seven moon blooms (x, z, light colour as WGSL numbers, place name), in the order the path passes them
const BLOOMS = [
  [3.6, -5.4, '.20, 1., .72', 'Whale Stone'], [48, 25, '1., .62, .16', 'The Wreck'], [6, -88, '.55, 1., .22', 'Kelp Crown'],
  [-40, -61, '.32, .5, 1.', 'Old Temple'], [-52, 2, '1., .34, .22', 'Sponge Canyon'], [-36, 47, '1., .32, .70', 'Coral Steps'], [4, 91, '.72, .30, 1.', 'Violet Grotto'],
];
