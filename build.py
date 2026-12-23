import pathlib, re, time
import subprocess, sys
# the version shown in the app must go up with every release
ver=lambda t: re.search(r'APP_VERSION = "([\d.]+)"', t).group(1)
try: last=ver(subprocess.check_output(['git','show','HEAD:src/app.js'], text=True, encoding='utf-8'))
except Exception: last=None
if last and ver(pathlib.Path('src/app.js').read_text(encoding='utf-8'))==last: sys.exit(f'APP_VERSION is still {last}: raise it in src/app.js first')
s=pathlib.Path('src')
css=(s/'style.css').read_text()+(s/'skins.css').read_text()+(s/'motion.css').read_text()+(s/'water.css').read_text(); js=(s/'data.js').read_text()+"\n"+(s/'figures.js').read_text()+"\n"+(s/'armor.js').read_text()+"\n"+(s/'gear.js').read_text()+"\n"+(s/'loaders.js').read_text()+"\n"+(s/'store.js').read_text()+"\n"+(s/'water.js').read_text()+"\n"+(s/'motion.js').read_text()+"\n"+(s/'app.js').read_text()
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,maximum-scale=1,user-scalable=no">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Coach">
<meta name="theme-color" content="#f2f2f7" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#17171a" media="(prefers-color-scheme: dark)">
<script>try{{var b=JSON.parse(localStorage.getItem("coach.bar"));if(b&&b.c){{document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){{m.remove()}});var m=document.createElement("meta");m.name="theme-color";m.content=b.c;document.head.appendChild(m);if(b.s)document.documentElement.setAttribute("data-skin",b.s)}}}}catch(e){{}}</script>
<link rel="apple-touch-icon" href="icon.png?v=2"><link rel="manifest" href="manifest.json">
<title>Coach</title><meta name="claude:search" content="An iPhone-style gym tracker with a built-in progression coach. Log workouts set by set, follow routines, and get told when to increase the weight. Track meals by photo or from a food list, and see a daily summary of calories eaten, burned and steps, plus a yearly training recap. Similar to Strong or Hevy combined with a calorie counter."><style>{css}</style></head><body>
<div id="app"><div class="views"><div class="view" id="v-gym"></div><div class="view hidden" id="v-food"></div><div class="view hidden" id="v-sum"></div></div>
<nav class="tabbar"><button class="on" data-t="gym"><svg viewBox="0 0 28 26" fill="currentColor"><rect x="1" y="9" width="3" height="8" rx="1.2"/><rect x="4.5" y="5.5" width="4" height="15" rx="1.6"/><rect x="8.5" y="11.5" width="11" height="3" rx="1"/><rect x="19.5" y="5.5" width="4" height="15" rx="1.6"/><rect x="24" y="9" width="3" height="8" rx="1.2"/></svg>Gym</button><button data-t="food"><svg viewBox="0 0 28 26" fill="currentColor"><path d="M8 2c.6 0 1 .4 1 1v6c0 .6.4 1 1 1V3c0-.6.4-1 1-1s1 .4 1 1v7c.6 0 1-.4 1-1V3c0-.6.4-1 1-1s1 .4 1 1v6.5c0 2-1.4 3.6-3.3 4l.3 9.5c0 .9-.7 1.5-1.5 1.5S9.5 24 9.5 23.1l.3-9.6C8 13 6.8 11.4 6.8 9.5V3c0-.6.6-1 1.2-1z"/><path d="M20.5 2C22.6 2 24 5.4 24 9.4c0 2.4-1 4-2.3 4.7l.3 9c0 .9-.7 1.5-1.5 1.5s-1.5-.6-1.5-1.5L19.3 2.8c0-.5.6-.8 1.2-.8z"/></svg>Food</button><button data-t="sum"><svg viewBox="0 0 28 26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="14" cy="13" r="10.5"/><circle cx="14" cy="13" r="6.2"/><circle cx="14" cy="13" r="2" fill="currentColor"/></svg>Summary</button></nav></div>
<script>const BUILD = "{int(time.time())}";\n{js}</script></body></html>'''
# publish straight to the root (GitHub Pages serves it) and bump the service-worker cache so phones pick it up
pathlib.Path('index.html').write_text(html)
sw=pathlib.Path('sw.js'); sw.write_text(re.sub(r'coach-v(\d+)', lambda m: f"coach-v{int(m.group(1)) + 1}", sw.read_text(), count=1))
pathlib.Path('manifest.json').write_text('{"name":"Coach","short_name":"Coach","start_url":"./","display":"standalone","background_color":"#f2f2f7","theme_color":"#f2f2f7","icons":[{"src":"icon.png?v=2","sizes":"512x512","type":"image/png"}]}')
print(len(html))
