# Wax Pack: where everything comes from

Every data set and asset Wax Pack uses, where it came from, its license, and whether a version of the game for sale
could ship it. **Family** means it's here by permission for the family app only. **Open** means a public license or
the game's own work, usable in a build for sale with the credit or notice listed.

The switch is `licensed.js` (`WaxLic`). In the family app it's on. Off (`?lic=0`, `localStorage.waxpack_lic = '0'`,
or `window.WAX_OPEN_BUILD = true` in a build) the page drops every Family part below: the real card designs, real
backs, team marks, maker logos, real signatures and the MLB and Baseball-Reference photos. The game falls back to its
own six designs, its own back, a team's name in lettering and the painted players. A build for sale should also
leave the Family files out of the package (the last column), not just switch them off.

| What | Files | Source | License | Status | Leave out of a build for sale |
|---|---|---|---|---|---|
| Seasons, honors, ratings | `mlb.json` | Lahman Baseball Database, via `scripts/build-waxpack-mlb.py` | CC BY-SA 3.0 | Open. Needs credit and share-alike on the derived data | |
| Back stats, leaders, bios, highlights | `backs/*.json` | Lahman; Chadwick register; Retrosheet box scores, transactions and biographical file (`reference/biofile0.csv`: height, weight, bats, throws, birth where Lahman has none) | Lahman CC BY-SA; Chadwick ODC-By; Retrosheet's notice | Open, except the draft and some trade lines | Rebuild without statsapi first (below) |
| Drafts, trades after about 2005 | inside `backs/*.json` (`dr`, part of `aq`) | statsapi.mlb.com | MLB's terms: non-commercial | Family | Rebuild `backs/` with Retrosheet only |
| Card numbers | inside `backs/*.json` (`no`) | The sets' checklists compiled by baseball-almanac.com (its set pages, joined by player id), cardboardconnection.com (its set and series pages, found from its year indexes under /sports-cards-sets/mlb-baseball-cards/; robots.txt allows them) and baseballcardpedia.com (its set pages, baseballcardpedia.com/index.php/<Year>_<Set>, found through the site's own title search; no robots.txt; read once, one request a second, 2026-11-30), where the first two have no number for the player, or name a card that isn't his own: 255 of the 265 maker-years whose backs print a number. The other 10 (M101 1916 and 1917, Goudey 1935, 1937, 1939 and 1940, SP 2010, SkyBox 1997, 1998 and 2001) have no checklist, and their backs leave the number out (`backdesigns.js` `NOCL`). A player a read checklist doesn't have gets no number on his back either (`cardface.js`), never a made-up one | Checklists compiled by those sites; their own terms | Family | Rebuild `backs/` without `ba/`, `cl/`, `cls/`, `bcp/` |
| The box's pool of real cards | `pool.json` (built by `scripts/build-waxpack-pool.py`, then `scripts/build-waxpack-extra.py`; about 1.4 MB, 0.4 MB gzipped, fetched only when a box is opened) | The same checklists as the card numbers above (`backs/*.json` `no`), plus baseballcardpedia.com's set pages for the sets the backs had no checklist for (Pinnacle, Pacific, Studio, later Donruss, Leaf of the 1990s, Sportflics, Select 1998, 1951 Topps, Diamond Kings, 1934-36 Diamond Stars, 1887-90 Old Judge), baseball-almanac.com's checklists of American Caramel, T207 and Diamond Stars, and the Library of Congress's Benjamin K. Edwards collection (loc.gov, its baseball-cards collection: Old Judge, T206, T205, T207); 2026-11-30, one request a second or slower. Only players in `mlb.json`, only sets the game draws | Checklists compiled by those sites; their own terms. The Library of Congress's catalog records are public | Family | Yes (a build for sale deals from `mlb.json` alone, or from a pool built from players' own logged cards) |
| A player's other cards in a set (All-Star, Record Breaker, Highlight, In Action, a second series) | inside `backs/*.json` (`nx`, `nk`) and `pool.json` (`k`), by `scripts/build-waxpack-extra.py` | baseball-almanac.com's maker indexes (baseball_cards/baseball_card_sets.php?m=<Maker>) and set checklists (baseball_cards/baseball_cards_oneset.php?s=<code>), joined by player id: 153 of the pool's maker-years, read once, one request every 1.3 seconds, 2026-12-01 | Checklists compiled by that site; its own terms | Family | Yes, with the pool (a build for sale deals from `mlb.json` alone) |
| Card numbers, sources tried and not used (2026-11-30) | none | PriceCharting, PSA, Checklist Insider, Vintage Card Prices and most other card sites: this session's network blocks them. SportsCardsPro and COMC: a Cloudflare bot challenge (not bypassed). The Wayback Machine (web.archive.org): the connection closes; archive.org's lookup answers but snapshots can't be read. GitHub checklist repositories: a few sets with no license, of unclear origin. TCDB and Beckett: not used by rule | | | |
| All-Star Rookie list | `asrookie.js` | Topps All-Star Rookie team, public lists | Topps' program | Family | Yes |
| Real card fronts | `designs.js`, `designs/*.js`, `designs-notes.txt` | Drawn after real cards | Topps, Upper Deck, Panini, Leaf permissions (CLAUDE.md, Wax Pack) | Family | Yes |
| Real card backs | `backdesigns.js` | Drawn after real cards | Same permissions | Family | Yes |
| Maker logos | `logos/topps.js`, `logos/makers.js` | Drawn after the makers' marks | Same permissions | Family | Yes |
| Team marks | `logos/index.js`, Storage `waxpack/logos/` | SportsLogos.Net and Wikimedia | MLB and clubs' trademarks (Tim's OK for the family app) | Family | Yes |
| Real signatures | `sigs/sigs.js`, `sigs/*.webp` | Wikimedia Commons | Public domain or per file | Mostly open, but a likeness question | Yes, to be safe |
| Signature hands | `fonts/waxpack-sig-*.woff2` | Google Fonts | SIL OFL | Open | |
| Photos: Commons | `photos/index.json` kind `c` | Wikimedia Commons | Per photo (CC BY, CC BY-SA, public domain) | Open. Each photo needs its credit shown | |
| Photos: Library of Congress | kind `l` | loc.gov | Mostly no known restrictions | Open | |
| Photos: Spalding and Reach guides | `photos/guides/*.webp`, kind `s` in `photos/index.json` | Players cut from the numbered team photo pages of Spalding's Official Base Ball Guide and the Reach Official American League Guide, 1903 to 1919 seasons (the Library of Congress's scans on archive.org), matched by the caption's surname to the club's roster that season, every crop checked by eye on a sheet (`scripts/build-waxpack-photos-guides.js`, `scripts/waxpack-guides.py`, 2026-11-30, Tim's OK). Each entry keeps the guide and page | Public domain (published before 1931) | Open. Credit the guide (`WaxPhotos.credit`) | |
| Photos: Flickr | kind `f` | Flickr photos found through Openverse (api.openverse.org), shown from live.staticflickr.com; only CC BY, CC BY-SA, CC0 and the public domain mark, never NC or ND; matched by the Commons rules and more strictly (full name, a year, his club that year, no group) (`scripts/build-waxpack-photos-flickr.js`, 2026-11-30, Tim's OK). Each entry keeps the photographer's Flickr id and name and the license | Per photo: CC BY 2.0, CC BY-SA 2.0, CC0, public domain | Open. Each photo needs its credit shown: author, license, link (`WaxPhotos.credit`) | |
| Photos: MLB headshots | kind `m` | img.mlbstatic.com | MLB's | Family | Switched off; drop from the index |
| Photos: Baseball-Reference | kind `b` | baseball-reference.com | Sports Reference's | Family | Switched off; drop from the index |
| Painted players | `art/*.webp` | Made for the game (`scripts/waxpack-art/`) | The game's own | Open | |
| Heads-Up bodies and side cartoons | `art/goudey38/*.webp` (bat, swing, pitch, field, catch, reach; slide, leap, ball, fan) | Made for the game (2026-11-30): painted with the image tool in the manner of the 1938 Goudey Heads-Up set, headless, cut out of their white ground and packed by a script in the session's scratchpad (`g38/`); no real card's art was copied | The game's own | Open as pictures, but used only by the 1938 Goudey design | With the design (it goes with `designs.js`) |
| Heads-Up heads | `art/goudey38/heads/<pid>.webp`, `art/goudey38/heads.js`, `art/goudey38/collar-<pose>.webp` | Each player's head and neck cut out of one of his photos (MLB headshots, Baseball-Reference's, Wikimedia Commons), toned to the set's sepia and fitted to the drawn body by hand (2026-11-30; the session scratchpad's `hu/`: `head.py`, `build.py`; `heads.js` `k` says which kind of photo each came from). The collar fronts are cut from the game's own bodies | MLB's and Sports Reference's for kinds `m` and `b`; per photo for Commons | Family (used only by the 1938 Goudey design, which the switch turns off; `WaxHeads38` is unhooked too) | Yes, with the design |
| Figures in an empty second-picture slot | `designs.js` `SIL` and `fig()`, drawn by `cardface.js` `silIn` | Traced from the game's own painted players | The game's own | Open code; used only by the real designs | With the designs |
| The six original designs, own back | `cardface.js`, `cardface.css` | The game's own | The game's own | Open | |
| Finishes | `finish.js`, `finish.css` | The game's own; applied by maker and year | The game's own | Open code. The maker-year table goes with the designs | |
| Card fonts | `fonts/waxpack-*.woff2`, `fonts/waxpack-f-*.woff2` | Google Fonts | SIL OFL (license files beside them) | Open | |
| Photo cutout | `cutout/` | ONNX Runtime Web; u2netp | MIT; Apache 2.0 | Open | |
| A player's own scans of their cards | `waxpack_photos` on the device (`pc` keys, back at `:b`) | The player's camera | The player's own photos | Open, as the player's own pictures; a lawyer's read below | |
| Scanning | `ocr/` | Tesseract.js | Apache 2.0 | Open | |
| Game rules, engine, UI | `engine.js`, `ui.js`, `cards.js`, `scan.js`, `photo.js` | The game's own | The game's own | Open | |
| Player names and stats as facts | everywhere | Public record | C.B.C. v. MLBAM (8th Cir. 2007) says names and stats in a fantasy game are not a right of publicity claim | Open, with a lawyer's read before sale | |

## What a build for sale still needs

- `backs/` rebuilt with Retrosheet's transactions only, no statsapi (`build-waxpack-backs.py` with the `api/` inputs left out).
- `photos/index.json` rebuilt with kinds `c`, `l`, `s` and `f` only, and a credit line shown for every Commons and Flickr
  photo (`WaxPhotos.credit` gives a Flickr photo's author, license and page, and a guide photo's guide).
- A credits page: Lahman (CC BY-SA), Chadwick, Retrosheet's notice ("The information used here was obtained free of
  charge from and is copyrighted by Retrosheet. Interested parties may contact Retrosheet at www.retrosheet.org."),
  each Commons photo's author and license, the OFL fonts.
- A lawyer's read on names and likenesses, and on whether a player's own scan of a real card can be shown in the app.
