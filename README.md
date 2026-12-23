# Coach

iPhone-style gym app with a progression coach, AI meal scanning and a daily summary.

Live: https://lisda078.github.io/coach/

`src/` holds the source; `python3 build.py` rebuilds `index.html` and bumps the service-worker cache version.

Every release raises `APP_VERSION` in `src/app.js` (shown at the top of Summary); the build stops if it was not raised.
