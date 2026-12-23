# Coach

iPhone-style gym app with a progression coach, AI meal scanning and a daily summary.

Live: https://lisda078.github.io/coach/

`src/` holds the source; `python3 build.py` rebuilds `index.html` and bumps the service-worker cache version.

Every release raises `APP_VERSION` in `src/app.js` (shown at the top of Summary); the build stops if it was not raised.

One app, many skins: features are built once in `src/app.js` and use the shared CSS variables (`--card`, `--text`, `--blue`, `--ink`…). A skin only changes variables and shapes under `:root[data-skin="…"]` in `src/skins.css` (plus one line in `SKINS` and `SKIN_DEF`), so a new feature shows up in every skin, Classic included. Never test for one skin in the code to show a feature.

`src/armor.js` paints the mannequin's rank armours on the phone from the two pictures in `src/figures.js`.

`src/store.js` saves the data twice on the phone (browser storage and a database), keeps the last 7 days, and restores an earlier day from the phone or from the Gist history.

`src/motion.js` and `src/motion.css` hold all animation. Only move transform and opacity, and check `motionOK()` first.

### Animation switches and locked skins
Each kind of motion has a key in `MOTIONS` (`src/motion.js`); ask `motionOK("key")` before moving anything, or hang CSS off `:root.no-<key>`. The moving background (`bg`) starts off.
A fourth value in a `SKINS` line is the level that unlocks it (Galaxy: 8, Legend).

### Ranks
`RANK_AT` (app.js) holds the badges needed per level, `PLEVELS` the names and `ARMORS` (armor.js) the looks: keep the three the same length. What sticks out of the body (horns, wings, halo) is drawn in `src/gear.js`; what moves around it is in `gearAlive` / `gearBehind` (motion.js).

### Muscle map
`exZones` (app.js) gives each exercise its main and helping parts; `muscleStats` counts them per day and `loadBand` turns that into a colour (helping sets weigh half, never red). `NAME_MUSCLE` guesses the main muscle of imported exercises.

### Logos
`icon.png` is the Home Screen logo (one for everyone, raise `?v=` in build.py when it changes). `src/loaders.js` holds the loading logo of each skin: a new skin needs a line there.

### Water card
`src/water.js` + `src/water.css`. A new skin needs its water colours (`--w1 --w2 --wl --tank`) in water.css; check the text on top of them.
