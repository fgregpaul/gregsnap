# fazegregpaul / GregSnap

Read this first. It is the memory for this project, so a fresh chat can pick up where the last one left off.
**Keep it current:** whenever a game is added, renamed or removed, update the game list below in the same PR.

## What this is

- A prop for the owner's parody movie of *The Social Network*. In the movie, Greg Paul builds **GregSnap**, "TikTok for games": a vertical feed where every post is a playable mini-game.
- Live at **https://gregsnap.com** (GitHub Pages from `main`, custom domain in `CNAME`). Merging to `main` is deploying.
- The app is **one page, `index.html`** (~5 MB, vanilla JS + canvas, no libraries except Google Fonts), but **it is built, not edited**: the source is split into ~160 files under `src/`, and `node build.js` glues them back into `index.html` (no npm, no dependencies). **Never edit `index.html` by hand**: edit `src/`, run `node build.js`, and commit both. See "How the code is laid out".
- `dev/sigserver.js` is a tiny local signaling server for testing multiplayer offline (see `GregNet`).
- Other files: `cpu.html` (CPU Platformer Quiz), `emt.html` (Morpheme Works), `abyssal.html` (Abyssal Garden, shown in the feed by an iframe; **also a built file**: edit `abyssal/src` or `abyssal/template.html`, then `node abyssal/build.js`), `404.html` (redirects game links like `/chess` into the app, see `game links:`), `style.css` (404 page only), `cranberry.mp3`. Leave them alone unless asked.
- `stockfish/`: Stockfish 11 compiled to WebAssembly (GPL, from nmrugg/stockfish.js branch `Stockfish11`). Chess loads it as a Web Worker (`SFISH` in `src/js/games/chess.js`). It only works over http(s): from `file://` the game falls back to its built-in engine, so test Stockfish with a local server (`python3 -m http.server`).

## House rules (from the owner)

1. **Don't break anything.** Every change is tested before merging (see Testing).
2. **Never make a new repo.** Work on a **new branch** in `fgregpaul/gregsnap`.
3. **When done: commit, push, open a PR and merge it.** No need to ask first.
4. **No real game IP.** Games are original takes "inspired by" famous games, with their own names, characters and art (Bloons TD → *Pop Defense*, Stardew Valley → *Petal Isles*). Never use the real game's name, characters or logos in the game.
5. **Galaxies are fake money.** The Galaxy Crate / Galaxy Casino uses play currency only. No real payments, and no borrowing/loans in casino mode (out of galaxies → "open a crate").
6. **Make it good.** The owner wants games that are actually fun and pretty, not stubs. Big requests (a "Stardew", a "Factorio") deserve a real, full game.
7. Works on phones first (touch, full-screen), and on desktop (keyboard + mouse). **Every game must be fully playable on a phone with touch only**, including big desktop-style games (Storm Isle uses on-screen twin sticks + buttons). Test with real touch events before merging.
8. **Multiplayer:** the owner wants anyone to be able to make a lobby in any game that suits it (chess, a shooter, karts...). Use the shared lobby system (`GregNet`, below) instead of building a new one per game.
9. **Two buttons, never "tap anywhere".** Every game with online play shows two real buttons on its start screen (and game-over screen): one for bots / the computer and one for friends. Tapping anywhere else must not start a game. Rally, Checkers, Fleet and Drop Four do this through `cbtn()`/`fbtn()` (turnMP / Rally); Greg Kart uses its own pixel menu.
10. **Menus match the game.** A game's menus are part of its look: a 16-bit game gets pixel-art, SNES-style menus (see Greg Kart's `drawMenu`: 5x7 bitmap font `KF`, blue RPG windows `win()`, blinking cursor), not generic UI.

## Ship workflow

```bash
git checkout main && git pull
git checkout -b gregsnap-<short-name>
# ...edit files in src/, then:
node build.js            # rebuilds index.html from src/
# ...test index.html...
node build.js --check    # must say "up to date" before you commit
git add -A src index.html && git commit -m "GregSnap: <what changed>"
git push -u origin gregsnap-<short-name>
# `gh pr create` uses GraphQL, which is blocked here; use the REST API:
N=$(gh api repos/fgregpaul/gregsnap/pulls -X POST -f title="..." -f head=gregsnap-<short-name> -f base=main -f body="..." --jq .number)
gh api repos/fgregpaul/gregsnap/pulls/$N/merge -X PUT -f merge_method=merge
```

## How the code is laid out

```
build.js           node build.js -> index.html   (node build.js --check: fail if index.html is stale)
src/page.html      the page: <head>, the feed/sheet markup, and two holes, @@STYLE@@ and @@SCRIPT@@
src/style.css      all the app's CSS (goes into @@STYLE@@)
src/build.txt      the JS files in load order, one per line (# comments allowed)
src/js/core/       the app itself: setup, skins, drawing helpers + MIX, game loop, comments, posts list (mk/NEW_SLIDES),
                   turnMP, GregNet, quick-game helpers, endless generator, feed, sheets, audio, sound kits, search, casino tabs
src/js/games/      one file per game (a few old ones share a batch-*.js file); <name>.md next to a game = its longer notes
```

**How the build works:** the files in `build.txt` are joined, in order, inside the app's single `(() => { ... })()` wrapper, so **all files share one scope**, exactly as when everything lived in one file. That means:
- Anything a file declares at the top level (`const`, `function`, `skin(...)`) is visible to every other file. No imports or exports.
- **Order matters for code that runs at load.** A game file calls `skin(...)` and `NEW_SLIDES.push(mk(...))` when it loads, so it must come after `core/posts.js`; `core/endless-generator.js` and `core/feed.js` must come after every game. New games go **just before `core/endless-generator.js`** in `build.txt`.
- **Names still clash across files.** Two `const X` = the whole app fails to load; two `function makeX` = the later one silently replaces the earlier. Grep `src/js` for a name before adding it.
- `build.js` refuses to run if `build.txt` lists a missing file, lists one twice, or a `.js` file in `src/js/core` or `src/js/games` isn't listed.
- The split was checked byte for byte: the first `node build.js` produced exactly the old `index.html`.
- A GitHub Action (`.github/workflows/build-check.yml`) runs `node build.js --check` on every push, so a PR where someone edited `index.html` directly or forgot to rebuild shows a red X.

To find something: open the file below, or `grep -rn "<name>" src/js`.

| File (`src/js/` unless shown) | Grep for | What's there |
|---|---|---|
| `src/style.css` | `<style>` / `layout v2` | Feed CSS. Phones: full-screen. Desktop (≥700px): TikTok-style card with the rail outside it. |
| `src/style.css`, `src/page.html` | `iOS home-screen web app` | iOS 26+ draws its own blur over the status bar and ~40pt below it in installed web apps (can't be turned off). `html.sa` is set in standalone mode: the header gets `--sbx` extra top padding to sit below that blur, and `#sbar` is a solid fixed strip in the skin colour (`--sbc`). Don't put text in the top ~100px of the installed app. |
| `core/skins.js` | `skins: every game gets its own look` | `skin(name, {...})` → `SKINS[name]`. Colours, fonts, patterns. Every game has its own skin so it looks made by a different creator. |
| `core/draw.js` | `const MIX = {` | Shared game mixin: `kick()` (ready→run, dead→retry), `finish()`, `hurt()`, `decay()`. |
| `core/game-loop.js`, `core/feed.js` | `canvas sleep`, `the pager` | **Posts are built lazily.** `SLIDES`/`games` hold every post, but only posts within `WAKE` (2) of the current one are in the page; `attach(i)` builds a post the first time (DOM + `mount` + `reset`) or puts it back, `detach(i)` sleeps its canvas (1x1) and removes it. Before Dec 2026 all 200+ were built at startup (~15 s at 4x CPU throttle, now ~2.5 s). A game's `w`/`h`/`ctx` don't exist until it's mounted. Games in `HEAVY` (feed.js: they paint a whole world on first draw) wait behind a title card (`.cover`, `s.wait()`) while you're mid-game. Don't hold big buffers across posts. `dt` is always between 0.001 and 0.05. |
| `core/game-loop.js` | `game loop plumbing` | `mount(canvas, game)`, the host. Sets `g.ctx`, `g.w/g.h` (play area), `g.W/g.H` (full canvas), `g.ox/g.oy` (play-area offset; ctx is already translated so (0,0) is the play area's top-left), `g.d` (DPR). Only the current slide's game gets `tick(dt)` + `draw()`. |
| `games/steady-greg.js` … `games/greg-dash.js`, restyled in `games/original-eight-restyle.js` | `game 1: Steady Greg` … `game 8: Greg Dash` | The original 8 movie-joke games. |
| `core/comments.js` | `random usernames and realistic comments` | `CPOOL`: comment pools keyed by game `kind` (`CPOOL.gen` = generic). New pools go right before the `    drop: [` line. |
| `core/posts.js` | `const mk = (` / `const NEW_SLIDES = [` | `mk(game, title, skin, desc, tags, likes, comments, shares, kind)` makes a feed post. |
| `games/*.js` | `stage 2` … `stage 5l`, then one `/* ===== <Name>: ... ===== */` block per big game | One file per game (or per small batch of games, e.g. `batch-5c-…`). Big games are a `function makeX(sk) { ... return Object.assign({...}, MIX) }` closure; each file ends with its `skin(...)` and `NEW_SLIDES.push(mk(...))`. A `<file>.md` next to a game holds its longer notes. |
| `core/art.js` | `AX` | Shared art kit: colour mixing (`AX.mix/lt/dk`), cached sprites (`AX.spr(key,w,h,paint)`, `AX.put`), painted fruit with cut faces (`AX.fruit`, `AX.half`, used by Slice and Snack Attack) and `AX.pic(WORD)`, an emoji picture for each endless-generator word. Also `AX.out(c,s,x,y,font,size,col,{al,st,lw})` outlined text and `AX.glow(c,x,y,r,'#rrggbb',alpha)` cached glow. |
| `src/style.css`, `core/search.js`, `core/sheets.js` | `app polish (Dec 2026)` | Rail icons sit on the skin's own colour so they read on any game, comments have avatars and likeable hearts, search is a grid of tiles in each game's colours and font, desktop glows in the current game's colour (`--amb`). No `backdrop-filter` over running games (slow on phones). Fonts are one non-blocking stylesheet (`#gfonts` in page.html); add new families there. |
| `core/essay.js` | `Essay: "The GregSnap Essay"` | Not a game: the owner's own essay post (`ESSAY`, HTML in `ESSAY_HTML`, own comments in `ESSAY_CM`, no music via `quiet`). Every post has a 0.2% chance of being the essay (once per load), in the first shuffle and in `ensureAhead`. Caption is just "yay" (no hashtags). It never shows up in the search bar. Its comments all just say "gregsnap". `fazegregpaul.com/essay` opens it first. Its skin is removed from `SKINS` so generated games never use it. |
| `core/endless-generator.js` | `endless generator` | `PACKS` + `genSlide()`: re-skinned games appended forever after the hand-made ones. `TEMPLATES` has 56 engines (the simple ones plus Space Rocks, Log Hop, Fishing, Tower Wobble, Grand Prix, Block Blast, Circle Beat, Plinko, Fruit Merge, Darts, Bowling, Pinball, Survive the Night, Hanoi, Sudoku, Word Search, Tic Tac Toe, Checkers, Fleet, Solitaire, Order Up, Encore, Boss Rush, Beat Dash). To make another game re-skinnable, add a `{ kind, suffix: [4 names], blurb, make: sk => makeX(sk) }` entry; `fam` (optional) says which family it belongs to for the no-repeat rule. Generated Checkers/Fleet stay solo (no `mp`); generated Drop Four has online play. **New big games are inserted just before this marker.** |
| `core/feed.js` | `const SLIDES = [` | The original 8, then `SLIDES.push(...NEW_SLIDES)`, comments attached, then one generated game per `TEMPLATES` entry (`genSlide(T)`, marked `gen: true`) is added, then **the feed is shuffled** on every load, so re-skinned games show up near the top as often as hand-made ones. **No repeats:** `spreadFamilies()` then reorders so the same family (`famOf(slide)` = `fam` || `kind`, e.g. every Pong, Rally included) never shows twice within `GAP` (8) posts, and `ensureAhead` only generates templates whose family isn't in the last `GAP` posts. A game opened by link stays first. |
| `core/feed.js`, `404.html` | `game links:` | `fazegregpaul.com/<slug>` opens that game first (slug = title lowercased, non-letters → `-`, e.g. `/glow-worm`, `/galaxy-hunt-64`; hyphens optional). GitHub Pages has no such file, so `404.html` redirects to `/?g=<slug>` and the app puts `/<slug>` back with `replaceState`; the address bar follows the current slide. Generated titles work too (`/cosmic-slither`); when a suffix belongs to more than one template the non-first ones get `-<kind>` (`/sprint-drop-four`). `linkOf(s)` makes a slide's link. The share sheet copies "i just played X and got a lot of Dopamine you should try it at fazegregpaul.com/x" (plus a native Share button on phones). Renaming a game changes its link. The address stays plain `fazegregpaul.com` on the first slide until you scroll (so Add to Home Screen saves the homepage), and in the home-screen app (`inApp`) the address is never changed, because iOS shows Safari's bars when the path leaves the app's scope. `manifest.webmanifest` sets `start_url`/`scope` to `/`. |
| `core/feed.js`, `src/style.css` | `the pager`, `feed scrolling (deliberate only)` | **Phones (`phoneFeed()`: under 700px and not solo): the feed is a real native scroller** with CSS scroll snap, so the phone itself moves it at its full refresh rate (120 Hz iPhones cap page JS and touch events at 60). JS only watches: `scroll` → `watch()` → `setCur(k)` / `pagerLanded()`. **Never move the phone feed from `pointermove` or rAF, and don't put `touch-action:none` on tap games.** `--i` = slide number, `--n` = how many posts it may scroll through (`extent()`, only built posts), `glide()` uses native smooth `scrollTo`. **Desktop / tablet (≥700px):** slides sit in `.track` at `top:(i-base)*100%`, `base` becomes the current post on every landing and `.track` `top` is moved with rAF, because the rail is `position:fixed` there; `feedSwipe(el, game)` handles swipes there. `.hold` canvases keep their own drags except while the feed is moving. `glide(n, v)`, `jump(n)`, `go(±1)`; `feed.scrollTo({top})` / `feed.scrollTop` still work (tests use them). Never put `transform`/`contain` on desktop ancestors of the rail. Wheel: one post per gesture. PageUp/PageDown always change posts. |
| `core/feed.js` | `buildSlide` | Builds each post's DOM (canvas, like/comment/share/donate rail, caption). |
| `core/feed.js` | `?debug` → `window.__gs` | Test hook: `{ games, SLIDES, SKINS, ensureAhead, cur }`, plus `casino: { inst, setGal(n) }` once the casino loads (`inst.cluck` etc. after a tab is opened). Only exists with `?debug` in the URL. |
| `core/sound-kits.js` | `MUS = {` | Per-slide generated chiptune music. |
| `core/sound-kits.js` | `sound kits:` | `SKIT`: every game has its own sound kit, so deaths/starts/wins don't all sound the same. 23 kits (arcade, platform, racing, water, war, space, glass, sports, wood, lumber, slime, cartoon, rhythm, puzzle, money, cards, horror, digital, electric, balloon, western, kitchen, farm), each with variants of `OVER` (death: retro, crash, skid, splash, sink, boom, glass, buzzer, crowd aww, timber, squish, slide-whistle fall, zap, balloon pop, gunshot, flatline, market crash, glitch, record scratch, plate smash, chicken cluck...), `START`, `WIN`, `COIN` and a `HIT` (played by `MIX.hurt()` when a life is lost). `BY` maps game `kind` → kit (the original 8 use `TITLE`; `PICK` gives single games a specific sound); the variant is picked by a hash of the title, so re-skinned copies differ. `JING(kind, game)` asks the kit first (falls back to the old jingles; casino/sheets stay generic). `sfx()` calls with **no wave type** use the kit's voice (wave + pitch shape: up/down/bloop/laser/pluck); calls that pass a type are unchanged. **New game kinds: add them to `BY`.** Test: `__gs.skit.test('over', 'crash')`. |
| `core/search.js`, `src/style.css` | `desktop fullscreen` | Fullscreen button (desktop only, under the up/down arrows). In fullscreen `html.fs` is set, the top bar/caption/rail hide, and every game's play area becomes the whole monitor (e.g. 1920x1080), so `layout()` must cope with wide screens: size things by `Math.min(w..., h...)` and centre them. |
| `core/sheets.js`, `src/style.css` | `desktop volume slider` | PC only (hidden on touch screens): speaker button `#volB` under the feed arrows; hover shows a panel with an **Effects** slider (`#volR`) and a **Music** slider (`#musR`), mouse wheel works on both, click = mute, **M key = mute** (only when the current game's `key()` didn't use M, and not while typing). Every sound connects to `ac.destination`, so `unlockAudio()` swaps that property for one effects `GainNode` (`VOL.node`); the music bus `mbus` goes through its own compressor to `VOL.mnode` straight to the speakers. Gains = (v/100)^2. Music on/off follows the music slider (`VOL.onMus` sets `musicOn`; 0 = off, the default); the casino sheet's Music button moves the slider. Saved in `gregsnap_volume_v1` (`v`, `m`, `mu`); `window.__gsVol` for tests. |
| `core/feed.js` | `saved games` | Bookmark button on the rail (`data-act="save"`, between comments and share; not on the essay). No "save" label: it shows a fake saves count like TikTok (`s.saves`, set once in `buildSlide` to 6-16% of the likes; saving adds 6.9M). `FAV` (just before `buildSlide`) keeps `[{l: link slug, t: title}]` in localStorage `gregsnap_saved_v1`, newest first. With an empty query the search sheet shows SAVED (yellow, ✕ to remove) above ALL GAMES; tapping a saved game scrolls to it, or reloads with `?g=<slug>` if it's a re-skinned game that isn't in this feed. |
| `core/gregnet.js` (+ `core/turnmp.js`) | `GregNet` | Shared multiplayer for any game. `NET` = WebRTC peer-to-peer data channels; signaling (the handshake) goes through the free PeerJS cloud server `wss://0.peerjs.com` using its protocol directly (no library). Star topology: the host relays. `LOBBY.open(game)` shows the Create / Join-with-code / waiting-room sheet (`#glob`). Invite links `fazegregpaul.com/<game>?lobby=CODE` auto-join (404.html keeps the query). Optional game fields for the sheet: `mpMin` (players needed before Start is enabled; 2-player games use 2), `mpSub` (subtitle), `mpNote` (host note, default "Empty spots are filled with bots."). Games with online play: Storm Isle, Cliffhangers, Overtime, Gridlock, Dune Strike, Sitebreak, Chess, Rally, Drop Four, Checkers, Fleet, Greg Kart, Box Claim, Seed Pits, Hand Duel, Five Dice, Puck Rush, Flip Side, Corner Pocket, Mole Mortar, Hatch Run, Color Clash. **Turn-based 1v1 games use `turnMP(kind, label)`** (grep `turnMP:`), merged into the game's `Object.assign(..., MIX, turnMP(...))`: it gives the PLAY A FRIEND button (`drawFbtn`, `mpTap` first in pointerdown), lobby hooks, rematch, leave handling and the game-over veil (`mpVeil`). The game only adds `mpTurnSide()`, `mpDo(payload, side)` (validate + apply), optional `mpSetup()`/`mpInit(data)`, sends its own moves with `mpLocal(payload)` and calls `mpOver(winnerSide | -1, why)` at the end. Moves are numbered (`seq`) and the host checks whose turn it is before relaying. Easiest way to add online play to another turn-based game. A game opts in with `mp: true`, `mpKind`, and hooks `mpHostStart(players) -> data`, `mpClientStart(data, me, players)`, `mpMsg(from, d)`, `mpLeft(id)`, `mpLobby()`, `mpEnd(reason)`; it sends with `NET.send(d, fast)` (client to host), `NET.bcast(d, fast)` / `NET.to(id, d, fast)` (host). `fast` = unreliable channel for snapshots. `window.__mpGame` keeps ticking while its player scrolls away or opens a sheet. Up to 8 players. **Relays (TURN):** PeerJS's free relay plus Open Relay's public static-auth server (`staticauth.openrelay.metered.ca`, login made in the browser from its published secret in `freshIce()`), on UDP and on TCP/TLS port 443. They matter most when both phones are on the same home Wi-Fi (routers often block phone-to-phone and hairpin traffic); the sandbox can't reach them, so they can only be tested on real phones. `?relay` in the URL forces relay-only. **Backup route (`wsPeer`):** if the host answered but no direct/TURN connection opens within 9s (school/work Wi-Fi usually allows only normal HTTPS), game messages travel over the lobby server's own websocket, packed into CANDIDATE messages (`connectionId: 'gsrelay'`, data in `candidate.candidate` after `gs1:`); `fast` snapshots are thinned to ~9 Hz, pings every 5s, a silent peer is dropped after 20s. `?forcews` uses the backup route straight away (testing). If the lobby server itself is unreachable 3 times, joining fails with a clear 'this Wi-Fi is blocking it, try mobile data' [D] error instead of spinning. The sheet ignores ALL taps for 0.45s after it appears (a phone tap that opened it used to press Create underneath); invite-link auto-join calls `act('join')` directly. Canvas `arc`/`ellipse`/`roundRect` clamp negative radii to 0 and each game's draw is wrapped in try/catch (phones held sideways used to crash app start-up). The lobby sheet has a dark, minimal style (Playfair Display / Figtree / DM Mono, plain non-italic titles, ivory pill buttons, code shown as letter tiles). Test offline: `node dev/sigserver.js` + `?peerhost=ws://localhost:9123`. |
| `src/page.html`, `src/style.css`, `core/setup.js`, `core/feed.js` | `html.solo` / `SOLO` | **Standalone Storm Isle** at `fazegregpaul.com/stormisle` (no hyphen; `/storm-isle` still opens it in the feed). 404.html turns it into `/?g=stormisle`; a tiny script in `<head>` adds `html.solo` before first paint, `SOLO` (top of the main script) keeps only the Storm Isle slide (`ensureAhead` adds nothing), the address goes back to `/stormisle` and never follows slides, and lobby invite links use `/stormisle?lobby=CODE`. CSS hides the top bar, caption, rail, galaxies and feed arrows, the game fills the window (desktop) or the phone screen, and `insets()` keeps an 18px strip at the bottom for the "a Greg Paul production" footnote (`.fsgp`). The desktop fullscreen button stays in the bottom-right corner. `stormisle.fazegregpaul.com` is not served from this repo (a Pages repo has one custom domain); point it at `/stormisle` with a redirect at the domain registrar. |
| `games/arrow-out.js` … `games/smash-yard.js` | `Trending mobile batch (Nov 2026)` | 7 games based on what was topping the mobile charts in Nov 2026 (Arrows puzzles, Subway Surfers, Ludo King, Vita Mahjong, Pizza Ready, Amaze, Smash Fest): Arrow Out, Rail Dash, Pawn Party, Jade Pairs, Slice Shop, Paint Roll, Smash Yard. Each is one `makeX(sk)` with its own skin; saves under `gregsnap_<game>_v1`. |
| `core/quick-games-helpers.js` (`QG`), games in `games/stick-it.js` … `games/puck-rush.js` | `Quick games (Nov 2026 batch)` | 23 short games (Stick It … Puck Rush) plus their shared helper object `QG`: `QG.hit(box, p)`, `QG.load/save(key, v)` (localStorage `gregsnap_<key>_v1`), `QG.F(size, family, weight)` font string, `QG.T(...)` text, `QG.rr` rounded rect (radius may be an array), `QG.btn(c, box, label, opts)`, `QG.ad`/`QG.nrm` angle maths, `QG.parts/stepParts/drawParts` particles, `QG.over(g, key)` (finish + save best), `QG.veil1(g, sub)` title/game-over veil for turnMP games. Lot Jam's 46 levels (`LV`) were generated offline with a BFS solver (sorted by minimum moves, 3 to 34). Puck Rush has its own realtime online object like Rally's (host runs the puck; table is fixed 1 x 1.6 units so every phone agrees). |
| `games/blast-grid.js` … `games/skeet-shot.js` | `New games batch (Nov 16 2026)` | Blast Grid (`makeBlastGrid`; NOT `makeBlast`, that's Block Blast), Light Trails (`makeTrails`), City Shield (`makeShield`), Tank Maze (`makeTanks`), Transit Lines (`makeMetro`), Sled Line (`makeSled`), Skeet Shot (`makeSkeet`). All solo vs bots for now (Blast Grid / Light Trails / Tank Maze would suit `GregNet` lobbies later). Sled Line's 12 levels were each checked beatable with 3 stars by a copy of its physics (scratch `sledsim.js` + reference lines); re-check if you change `GRAV`, `RR`, friction or a level. **Check for name clashes before adding a `function makeX`**: function declarations are hoisted, so a duplicate silently replaces the older game. |
| `games/flip-side.js`, `four-ways.js`, `jet-lab.js` | `Easy batch (Nov 2026)` | Flip Side (`makeReversi`, turnMP), Four Ways (`makeGroups`), Jet Lab (`makeJetLab`). Picked from a list of PC-game ideas as the quickest to build; bigger ones (an ARC Raiders-style extraction shooter etc.) are planned for later. |
| `games/corner-pocket.js` (also holds `ffMP`), `bead-reef.js`, `mole-mortar.js`, `snail-siege.js` | `Batch 2 (Nov 2026)` | Corner Pocket (`makePool`), Bead Reef (`makeBeads`), Mole Mortar (`makeMortar`), Snail Siege (`makeSiege`), plus `ffMP(game)`: wraps a turnMP game's `mpMsg` so a move that arrives while the last one is still animating first finishes it with `runToEnd()`. Use it for any turnMP game whose moves play out over time. Online sync for these was tested with `dev/sigserver.js` + two browser contexts, comparing the full world state after 8 moves. |
| `games/color-clash.js` … `games/deep-dig.js` | `Classics batch (Nov 2026)` | Color Clash (`makeClash`, turnMP 2-player online; 4 players vs 3 bots solo), Peg Quest (`makePegs`), Tumble Dash (`makeTumble`, `noVeil` with its own title/result screens), Kickoff Five (`makeSoccer`; its kick method is `boot()` because `kick()` belongs to `MIX`), Kitchen Panic (`makeKitchen`), Deep Dig (`makeDig`). Game objects must not use `W`, `H`, `w`, `h`, `ox`, `oy`, `d` as their own fields: `mount()` owns them (a hand array called `H` broke the background painter). Clash online sync was tested with `dev/sigserver.js` + two browsers (24 moves, identical hands/pile/discard). |
| `core/galaxy-casino.js` (tabs) + `games/casino-cards.js`, `blackjack.js`, `holdem.js`, `roulette.js`, `slots.js`, `crash.js`, `mines.js`, `cluck-cross.js` | `Galaxy Casino` | The crate sheet's tabs: Crate, Blackjack, Hold'em, Roulette, Slots, Crash, Mines, Cluck Cross. Games built with `g.casino = true`; chips are bound to the galaxy balance. |

### The game object contract

```js
function makeThing(sk) {
  return Object.assign({
    sk, title: 'Thing', how: 'One line of instructions.',
    hold: true,        // optional: canvas gets touch-action:none (game uses drags; feed won't scroll from it)
    noVeil: true,      // optional: game draws its own title/game-over screens instead of the shared veil
    fsAspect: 0.5,     // optional: in desktop fullscreen, cap the play area to this width/height ratio (a centred column) for portrait-only layouts
    state: 'ready', score: 0, best: 0, dead: 0, shake: 0, flash: 0, floats: [],
    layout() {},       // called on resize; this.w/this.h are the play area
    reset() {},        // new run
    enter() {},        // slide scrolled into view
    bind(cv) {},       // add pointer listeners; ptrPos(cv, e) gives play-area coords
    key(e) { return handled; },  // keyboard (WASD is mapped to arrows for games that read arrows)
    tick(dt) {},
    draw() { const c = this.ctx; /* (0,0) = play area top-left */ },
  }, MIX);
}
skin('thing', { bg: ['#..', '#..'], fg: '#..', pal: [...], font: '"Some Font",sans-serif', ... });
NEW_SLIDES.push(mk(makeThing(SKINS.thing), 'Thing', SKINS.thing, 'Short description.', '#tag #tag', 12e9, 3e9, 1e9, 'thing'));
```

Helpers available inside the script: `sfx(freq, dur, vol, type)`, `JING('start'|'over'|'win')`, `txt(c, s, x, y, size, color, align, font)`, `clamp`, `rand`, `pick`, `shuf`, `ptrPos(cv, e)`. Save data goes in `localStorage` under a `gregsnap_<game>_v1` key, always wrapped in try/catch.

Big games are usually made with their own pixel buffer or offscreen canvas (see Moto Seasons, Hollow Path, Deepland, Petal Isles) and scaled up with smoothing off.

## Adding a game (recipe)

1. Check the game list below so it isn't a duplicate, and grep `src/js` for your `makeX` / top-level names.
2. Create `src/js/games/<game-name>.js` (same 2-space indent as the other files; the game function, its `skin(...)`, then `NEW_SLIDES.push(mk(...))`), add `games/<game-name>.js` to `src/build.txt` just before `core/endless-generator.js`, and add its comment pool to `CPOOL` in `src/js/core/comments.js` (right before the `    drop: [` line). If its `kind` is new, add it to `BY` in `core/sound-kits.js`. Then `node build.js`.
3. Give it its own skin, a feed description, tags, big fake like counts and ~12 comments in `CPOOL`.
4. Test (below), then ship (workflow above), then **add it to the list in this file**.

## Testing

Playwright + Chromium are preinstalled in the cloud sandbox (`NODE_PATH=$(npm root -g) node test.js`). Open `file://.../index.html?debug` (after `node build.js`).

```js
const i = await page.evaluate(t => window.__gs.SLIDES.findIndex(s => s.title === t), 'Petal Isles');
await page.evaluate(i => { window.__gs.ensureAhead(i + 2); const f = document.querySelector('#feed'); f.scrollTo({ top: i * f.clientHeight }); }, i);
// window.__gs.games[i] is the live game object: call its methods, read state, take screenshots.
```

Minimum before merging:
- **Whole-feed check:** scroll through every slide, tap each, and confirm zero `pageerror`s.
- The new or changed game: play it with bots/scripted input, screenshot at phone (390×844, `isMobile`, `hasTouch`) and desktop (1280×800), and check the feed still scrolls past it.
- Real touch input: use CDP `Input.dispatchTouchEvent` (synthetic mouse clicks miss touch-only bugs).
- Google Fonts fail to load in the sandbox. That's expected, not a bug.

## Game list (149 hand-made games, shuffled into the feed on each load)

Plus the 7 Galaxy Casino games (Blackjack, Hold'em, Roulette, Slots, Crash, Mines, Cluck Cross — a chicken-crossing-the-road multiplier game inspired by Shuffle's chicken game) and the endless re-skinned games after them.

| Game | File (in `src/js/`) | Inspired by | `kind` |
|---|---|---|---|
| Abyssal Garden | `games/abyssal-garden.js` | Noniv's MIT underwater world, remixed into a game (wake 7 moon blooms) — notes in `games/abyssal-garden.md` | `abyss` |
| Aim Lab | `games/batch-5j-blockblast-ttt-summit-circlebeat-aimlab.js` | Aim Lab — notes in `games/batch-5j-blockblast-ttt-summit-circlebeat-aimlab.md` | `aim` |
| Arrow Out | `games/arrow-out.js` | arrow-escape puzzles — notes in `games/arrow-out.md` | `arrows` |
| Balloon Words | `games/balloon-words.js` | hangman (a bear in a basket held up by 7 balloons; each wrong letter pops one) | `hang` |
| Beat Dash | `games/batch-5d-beltworks-highcard-beatdash.js` | Geometry Dash | `dash` |
| Beat Drop | `games/beat-drop.js` | Piano Tiles | `beat` |
| Belt Works | `games/belt-works.js` | Factorio | `factory` |
| Blast Grid | `games/blast-grid.js` | bomb-maze party games — notes in `games/blast-grid.md` | `bomber` |
| Blob Party | `games/blob-party.js` | Agar.io, as a 2:30 party round: 17 bots, everyone is a player with a list of `cells`, SPLIT button / Space, cacti pop big blobs, four treats (`PW`), minimap, final ranking. The post itself is in `dungeon-greg.js` | `blobs` |
| Block Blast | `games/batch-5j-blockblast-ttt-summit-circlebeat-aimlab.js` | Block Blast — notes in `games/batch-5j-blockblast-ttt-summit-circlebeat-aimlab.md` | `blast` |
| Block Isle | `games/block-isle.js` | Minecraft (3D voxel) | `voxel` |
| Blockfall | `games/blockfall.js` | Tetris | `blocks` |
| Boost Ball | `games/batch-5f-boostball-hottime.js` | Rocket League | `cars` |
| Boss Rush | `games/boss-rush.js` (post in `batch-5c-…`) | bullet-hell boss fights: 6 bosses (`RUSHB`), 3 phases each, near misses charge BLAST, pick 1 of 3 upgrades per win, then it loops harder | `boss` |
| Bowling | `games/bowling.js` | bowling | `bowling` |
| Box Claim | `games/box-claim.js` | dots and boxes. Online 1v1 via `turnMP` | `dots` |
| Bead Reef | `games/bead-reef.js` | marble chain shooters — notes in `games/bead-reef.md` | `beads` |
| Brick Breaker | `games/brick-breaker.js` | Breakout: 20 levels (`BRICKLV` letter maps), boss every 5th, 7 power-ups; steel gives in after 18 s with nothing broken so no level can get stuck | `break` |
| Bubble Burst | `games/bubble-burst.js` | bubble shooter (hex grid, wall banks, floating clusters drop, ceiling drops a row every 6 misses) | `bubble` |
| Cat Chute | `games/cat-chute.js` | Drop the Cat — notes in `games/cat-chute.md` | `chute` |
| Checkers | `games/checkers.js` | checkers. Online 1v1 via `turnMP` (black's board is turned around) | `checkers` |
| Chess | `games/chess.js` | chess vs Stockfish 11 with a chess.com-style bot Elo slider — notes in `games/chess.md` | `chess` |
| Chop Chop | `games/chop-chop.js` | Timberman | `chop` |
| Circle Beat | `games/batch-5j-blockblast-ttt-summit-circlebeat-aimlab.js` | osu! — notes in `games/batch-5j-blockblast-ttt-summit-circlebeat-aimlab.md` | `circles` |
| City Shield | `games/city-shield.js` | 80s missile-defense arcade games — notes in `games/city-shield.md` | `missile` |
| Cliffhangers | `games/cliffhangers.js` | co-op climbing games — notes in `games/cliffhangers.md` | `cliff` |
| Codebreaker | `games/codebreaker.js` | Mastermind (4 pegs, 6 colours, 10 tries) | `code` |
| Color Clash | `games/color-clash.js` | the shedding card game everyone knows — notes in `games/color-clash.md` | `clash` |
| Content Creator | `games/batch-5i-survive-fruitmerge-plinko-creator.js` | creator sim | `creator` |
| Corner Pocket | `games/corner-pocket.js` | 8-ball pool in an art-deco pool hall — notes in `games/corner-pocket.md` | `pool` |
| Crush | `games/crush.js` | Candy Crush | `crush` |
| Dark Pattern | `games/dark-pattern.js` | GregSnap original (movie joke) | (one of the original 8) |
| Darts | `games/darts.js` | darts | `darts` |
| Deep Dig | `games/deep-dig.js` | cave-diving roguelites — notes in `games/deep-dig.md` | `dig` |
| Deepland | `games/deepland.js` | Terraria | `deep` |
| Drop Four | `games/drop-four.js` | Connect Four — notes in `games/drop-four.md` | `four` |
| Dune Strike | `games/dune-strike.js` | classic 5v5 bomb-defusal shooters — notes in `games/dune-strike.md` | `strike` |
| Dungeon Greg | `games/dungeon-greg.js` | Zelda-like dungeon | `quest` |
| Dust Runner | `games/dust-runner.js` | the offline dinosaur runner (pixel lizard in a sunset desert, night mode every 700, DUCK pad on phones) | `runner` |
| Echo | `games/echo.js` | Simon | `simon` |
| Encore | `games/batch-5b-rocks-river-fishing-encore-order.js` | Guitar Hero | `encore` |
| Facet Rush | `games/facet-rush.js` | browser low-poly track-builder racers — notes in `games/facet-rush.md` | `facet` |
| Fishing | `games/fishing.js` (post in `batch-5b-…`) | drop-the-hook fishing: dodge going down, grab going up, 16 species (`FISHK`), shop, fish book. Save `gregsnap_fishing_v1` | `fishing` |
| Five Dice | `games/five-dice.js` | Yahtzee (13-row sheet, upper bonus, FIVER = five of a kind). Vs computer or online 1v1 via `turnMP` (the roller sends its dice) | `dice` |
| Fizz Street | `games/fizz-street.js` | Schedule I, top-down — notes in `games/fizz-street.md` | `fizz` |
| Fleet | `games/fleet.js` | Battleship. Online 1v1 via `turnMP`: the host places both fleets at random and sends them in the start data | `fleet` |
| Flip Side | `games/flip-side.js` | Reversi / Othello in a 70s board-game box — notes in `games/flip-side.md` | `reversi` |
| Four Ways | `games/four-ways.js` | daily word-group puzzles — notes in `games/four-ways.md` | `groups` |
| Freedom Drop | `games/freedom-drop.js` | Helldivers | `drop` |
| Friendbook | `games/batch-5g-friendbook.js` | feed moderator | `feedgame` |
| Fruit Merge | `games/batch-5i-survive-fruitmerge-plinko-creator.js` | Suika Game | `merge` |
| Galaxy Hunt 64 | `games/galaxy-hunt-64.js` | Super Mario 64 / Galaxy | `g64` |
| Gate Hop | `games/batch-5e-gatehop-underworld-hollow-v1.js` | Portal | `gate` |
| Glow Worm | `games/glow-worm.js` | Slither.io | `worm` |
| Goo Legion | `games/goo-legion.js` | Slime Legion (merge tower defense: summon slimes onto a 5x3 gate, drag twins together to level them up, heroes walk a winding path, pick 1 of 3 powers after every wave, boss every 5 waves, x2 speed). Best wave in `gregsnap_goolegion_v1` | `goo` |
| Grand Prix | `games/grand-prix.js` | top-down racer: 5 circuits (`GPT`, control points), 7 rivals, drift boosts, slipstream, championship. Must load before `batch-5c-…` in build.txt (that file makes the post) | `race` |
| Greg Clicker | `games/greg-clicker.js` | Cookie Clicker | `clicker` |
| Greg Dash | `games/greg-dash.js` | GregSnap original (movie joke) | (one of the original 8) |
| Greg Inc. | `games/batch-5c-wobble-grandprix-sudoku-wordsearch-inc-boss.js` | AdVenture Capitalist | `tycoon` |
| Greg Kart | `games/greg-kart.js` | 16-bit kart racers — notes in `games/greg-kart.md` | `kart` |
| Greg World | `games/greg-world.js` | Super Mario World-style platformer with an overworld, in Moto Seasons' pixel style — notes in `games/greg-world.md` | `gworld` |
| Gregbit | `games/gregbit.js` | GregSnap original (movie joke) | (one of the original 8) |
| Gregle | `games/gregle.js` | Wordle | `gregle` |
| Gregillion | `games/gregillion.js` | daily rare-answer trivia games — notes in `games/gregillion.md` | `gregillion` |
| Gridlock | `games/gridlock.js` | Deadlock — notes in `games/gridlock.md` | `gridlock` |
| Hand Duel | `games/hand-duel.js` | rock paper scissors (rock / paper / shears, first to 3; the computer predicts your habits). Online 1v1 via `turnMP`: the first picker alternates each round and picks stay hidden until both are in | `rps` |
| High Card | `games/batch-5d-beltworks-highcard-beatdash.js` | Balatro | `cards` |
| Hatch Run | `games/hatch-run.js` | PvPvE extraction shooters, drawn like an old handheld RPG — notes in `games/hatch-run.md` | `extract` |
| Hole Hunter | `games/hole-hunter.js` | Hole.io | `hole` |
| Hollow Path | `games/hollow-path.js` | Hollow Knight — notes in `games/hollow-path.md` | `hollow` |
| Hop | `games/hop.js` | Doodle Jump (breakable/moving/vanishing platforms, springs, trampolines, propeller hat, jetpack, monsters you stomp or shoot, black holes, wrap-around; `makeHop` is also used by the endless generator) | `hop` |
| Hot Time | `games/batch-5f-boostball-hottime.js` | SUPERHOT | `hot` |
| Hue Hop | `games/hue-hop.js` | Color Switch | `hue` |
| Jade Pairs | `games/jade-pairs.js` | mahjong solitaire — notes in `games/jade-pairs.md` | `mahjong` |
| Jet Lab | `games/jet-lab.js` | jetpack runners — notes in `games/jet-lab.md` | `jetlab` |
| jumperdude | `games/jumperdude.js` | the owner's own MakeCode Arcade game, ported — notes in `games/jumperdude.md` | `jumperdude` |
| Kickoff Five | `games/kickoff-five.js` | 5-a-side indoor football seen from straight above — notes in `games/kickoff-five.md` | `futsal` |
| Kitchen Panic | `games/kitchen-panic.js` | co-op chaos-cooking games — notes in `games/kitchen-panic.md` | `chefrush` |
| Lanes | `games/lanes.js` | Crossy Road: voxel world (`VOX.spr(key, boxes)`), roads, rivers, trains, 4 seasons, 8 unlockable critters (`CRITS`), a hawk if you stall. Save `gregsnap_lanes_v1` | `cross` |
| Lantern Out | `games/lantern-out.js` | Lights Out (paper lanterns; 4x4 then 5x5, par = presses used to scramble) | `lights` |
| Lawn Lords | `games/lawn-lords.js` | Paper.io-style territory grab, done with lawn mowers | `lawn` |
| Light Trails | `games/light-trails.js` | light-cycle arcade games — notes in `games/light-trails.md` | `trails` |
| Log Hop | `games/batch-5b-rocks-river-fishing-encore-order.js` | Frogger | `river` |
| Lot Jam | `games/lot-jam.js` | Rush Hour (drag cars; 46 BFS-checked levels) | `jam` |
| Merge | `games/merge-2048.js` | 2048 | `merge` |
| Mixed Signals | `games/mixed-signals.js` | Stroop test (tap the ink colour; later the rule flips to WORD and buttons shuffle) | `stroop` |
| Magic City | `games/magic-city.js` | 90s overhead crime-sandbox games, set in Miami — notes in `games/magic-city.md` | `magic` |
| Mole Mortar | `games/mole-mortar.js` | worm-artillery games — notes in `games/mole-mortar.md` | `mortar` |
| Moto Seasons | `games/moto-seasons.js` | Trials / Moto X3M | `moto` |
| Munch | `games/munch.js` | Pac-Man | `munch` |
| Order Up | `games/order-up.js` (post in `batch-5b-…`) | burger-stand time management: grill, stack from the bottom up, serve; day goals, an upgrade per day (`UPG`), a new ingredient per day (`DAYS`) | `kitchen` |
| Overtime | `games/overtime.js` | Lethal Company, top-down — notes in `games/overtime.md` | `overtime` |
| Paint Roll | `games/paint-roll.js` | Amaze (swipe a ball; it rolls to the next wall and paints the floor). `gen(lvl)` carves by rolling for real and locks each stopping wall, so every level is solvable (BFS-checked 1-25). Level in `gregsnap_paintroll_v1` | `amaze` |
| Pairs | `games/pairs.js` | memory | `pairs` |
| Pawn Party | `games/pawn-party.js` | Ludo King (4 colours, roll 6 to leave base, captures, safe stars, 3 sixes lose the turn, exact roll home). Vs 3 computers (`ai()` scores captures/safety/threats), or online 1v1 Red vs Yellow via `turnMP('ludo')`: the mover rolls locally and sends `{d, k}` | `ludo` |
| Peg Quest | `games/peg-quest.js` | peg-bouncing roguelites — notes in `games/peg-quest.md` | `pegs` |
| Petal Isles | `games/petal-isles.js` | Stardew Valley + Moonstone Island | `isle` |
| Pig Launch | `games/pig-launch.js` | Angry Birds, as the three little pigs vs the wolves (straw, stick, brick). Rigid-body physics in `RIG` — notes in `games/pig-launch.md` | `sling` |
| Pinball | `games/pinball.js` | pinball: table in 100-wide units (`SEG`, `BUMP`), G-R-E-G lanes, drop targets light LOCK, saucer starts 3-ball multiball, ball save, kickback, dot-matrix display | `pinball` |
| Pip & Tock: Rift in Time | `games/pip-and-tock.js` | Ratchet & Clank — notes in `games/pip-and-tock.md` | `rift` |
| Pixel Clues | `games/pixel-clues.js` | nonograms (14 hand-drawn 8x8 pictures; win is checked against the clues, so any valid fill counts) | `nono` |
| Plinko | `games/batch-5i-survive-fruitmerge-plinko-creator.js` | Plinko | `plinko` |
| Plumb Line | `games/plumb-line.js` | pipe-rotation puzzles (random path from tank to drain, water shows connected pipes) | `pipes` |
| Pop Defense | `games/pop-defense.js` | Bloons TD | `td` |
| Pour Decisions | `games/pour-decisions.js` | water sort (levels checked solvable with a DFS solver before you get them; undo) | `pour` |
| Puck Rush | `games/puck-rush.js` | air hockey (first to 7). Vs computer or online 1v1 in real time (`mpKind: 'puck'`) | `puck` |
| Putt | `games/putt.js` | mini golf | `putt` |
| Quick Draw | `games/quick-draw.js` | reaction-time test as a western duel | `react` |
| Rail Dash | `games/rail-dash.js` | Subway Surfers, drawn like Moto Seasons' winter but in 3D — notes in `games/rail-dash.md` | `rails` |
| Raise Round | `games/raise-round.js` | GregSnap original (movie joke) | (one of the original 8) |
| Rally | `games/rally.js` | Pong. The hand-made Rally (`makePong(sk, { mp: true })`) has online 1v1 (PLAY A FRIEND on its title screen, first to 7): the host runs the ball and sends 30 Hz snapshots, the friend sends its paddle; each player sees their own paddle at the bottom. Generated pong games stay solo | `pong` |
| Road Rush | `games/road-rush.js` | traffic racer | `road` |
| Seed Pits | `games/seed-pits.js` | mancala / Kalah (computer = alpha-beta depth 7). Online 1v1 via `turnMP`; side 1 sees the board turned around | `mancala` |
| Server Fire | `games/server-fire.js` | GregSnap original (movie joke) | (one of the original 8) |
| Sitebreak | `games/sitebreak.js` | 5v5 tactical hero shooters — notes in `games/sitebreak.md` | `sitebreak` |
| Skeet Shot | `games/skeet-shot.js` | clay shooting (high house + low house, 12 throws a round, singles then doubles, a golden clay and a bouncing rabbit clay in later rounds). Tap = shotgun pattern hit-test, 2 shells per throw, streak multiplier up to x4. Hit the quota (6 + round) to continue. Best in `gregsnap_skeetshot_v1` | `skeet` |
| Sled Line | `games/sled-line.js` | line-drawing sled toys — notes in `games/sled-line.md` | `sled` |
| Slice | `games/slice.js` | Fruit Ninja: CLASSIC (3 lives) and RUSH (60 s, freeze/frenzy/double fruit, mega melon). Pick a mode by slicing it. Real painted fruit from `AX.FRUIT` | `slice` |
| Slice Shop | `games/slice-shop.js` | Pizza Ready — notes in `games/slice-shop.md` | `pizza` |
| Slide 15 | `games/slide-15.js` | 15 puzzle | `fifteen` |
| Smash Yard | `games/smash-yard.js` | Smash Fest (drag to aim, throw heavy balls at towers of glass/wood/stone/TNT on a platform; small AABB impulse physics in `step()`, impact damage, shards, TNT blasts; clear the platform before the balls run out). Level in `gregsnap_smashyard_v1` | `smash` |
| Snail Siege | `games/snail-siege.js` | lane-defense garden games, with lanes running top to bottom so it fits a phone held upright — notes in `games/snail-siege.md` | `siege` |
| Snack Attack | `games/snake.js` | Snake on a picnic blanket: combos, golden snacks, 4 power-ups, baskets and ants from course 2. The file also defines `sfx` and `buzz`, used everywhere | `snake` |
| Solitaire | `games/solitaire.js` | Klondike | `solitaire` |
| Space Rocks | `games/space-rocks.js` (post in `batch-5b-…`) | Asteroids: floating stick, auto-fire, 4 rock types, saucers drop weapons, WARP, MAMA ROCK every 5th wave | `rocks` |
| Spiral Drop | `games/spiral-drop.js` | Helix Jump (pseudo-3D tower, drag to spin, 3-floor combo smashes through) | `helix` |
| Spot Kick | `games/spot-kick.js` | penalty kicks (swipe to shoot; the keeper learns which side you favour) | `pens` |
| Stack the Interns | `games/stack-the-interns.js` | GregSnap original (movie joke) | (one of the original 8) |
| Stat Check | `games/stat-check.js` | Higher or Lower | `hl` |
| Steady Greg | `games/steady-greg.js` | GregSnap original (movie joke) | (one of the original 8) |
| Stick It | `games/stick-it.js` | Knife Hit (boss log every 5th stage) | `knife` |
| Storm Isle | `games/storm-isle.js` | Fortnite — notes in `games/storm-isle.md` | `royale` |
| Sudoku | `games/batch-5c-wobble-grandprix-sudoku-wordsearch-inc-boss.js` | Sudoku | `sudoku` |
| Summit | `games/batch-5j-blockblast-ttt-summit-circlebeat-aimlab.js` | Celeste — notes in `games/batch-5j-blockblast-ttt-summit-circlebeat-aimlab.md` | `summit` |
| Survive the Night | `games/survive-the-night.js` | Vampire Survivors: 5 minutes, 8 weapons (`NIGHTW`) with evolutions, 6 charms (`NIGHTC`), 3 bosses. Must load before `batch-5i-…` | `survive` |
| Suspects | `games/suspects.js` | Among Us | `sus` |
| Sweeper | `games/sweeper.js` | Minesweeper | `sweeper` |
| Swipe Ideas | `games/swipe-ideas.js` | GregSnap original (movie joke) | (one of the original 8) |
| Swish | `games/swish.js` | basketball flick shooting | `hoops` |
| Tank Maze | `games/tank-maze.js` | toy-tank party minigames — notes in `games/tank-maze.md` | `tanks` |
| Tic Tac Toe | `games/batch-5j-blockblast-ttt-summit-circlebeat-aimlab.js` | tic tac toe — notes in `games/batch-5j-blockblast-ttt-summit-circlebeat-aimlab.md` | `ttt` |
| Tower of Hanoi | `games/batch-5h-suspects-hanoi.js` | Tower of Hanoi | `hanoi` |
| Tower Wobble | `games/batch-5c-wobble-grandprix-sudoku-wordsearch-inc-boss.js` | Stack | `wobble` |
| Transit Lines | `games/transit-lines.js` | minimalist metro-planning games — notes in `games/transit-lines.md` | `metro` |
| Tumble Dash | `games/tumble-dash.js` | party-royale obstacle races — notes in `games/tumble-dash.md` | `tumble` |
| Type Rush | `games/type-rush.js` | typing game | `type` |
| Underworld | `games/underworld.js` | Hades | `under` |
| Void Run | `games/void-run.js` | shoot-em-up | `shooter` |
| Word Search | `games/batch-5c-wobble-grandprix-sudoku-wordsearch-inc-boss.js` | word search | `wordsearch` |
