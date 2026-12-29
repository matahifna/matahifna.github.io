/* Street-View-style viewer. Every stop is a picture that covers a known range of directions
   (yaw / pitch in degrees, see stops.js); the shader looks into it from the middle.
   Walking to the next stop: turn to the arrow, move in, and fade into the next picture. */
{
const {STOPS, HALLS, TEXT} = window.TOUR;
const $ = id => document.getElementById(id), D = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const cv = $('view'), gl = cv.getContext('webgl', {antialias: false, alpha: false});
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LANGS = {ar: 'العربية', en: 'English', fr: 'Français', es: 'Español', ur: 'اردو', zh: '中文'};
const saved = () => { try { return localStorage.getItem('mt-lang'); } catch { return null; } };
const asked = new URLSearchParams(location.search).get('lang');
if (asked in LANGS) try { localStorage.setItem('mt-lang', asked); } catch {}
let lang = [asked, saved(), 'ar'].find(l => l in LANGS), cur = 0, started = false, auto = 0, walk = null, seenEnd = false;
const cam = {yaw: 0, pitch: 0, zoom: 1, vy: 0, vp: 0, aim: null};

/* ---------- drawing ---------- */
const FS = `precision highp float;varying vec2 p;
uniform sampler2D A,B;uniform vec4 ra,rb;uniform vec3 ca,cb;uniform float asp,mixv;
vec3 look(sampler2D t,vec4 r,vec3 c){
  float k=tan(c.z*.5);vec3 d=normalize(vec3(p.x*k*asp,p.y*k,1.));
  float sp=sin(c.y),cp=cos(c.y);d=vec3(d.x,d.y*cp+d.z*sp,d.z*cp-d.y*sp);
  float yaw=atan(d.x,d.z)+c.x,pit=asin(clamp(d.y,-1.,1.));
  vec2 u=vec2((yaw-r.x)/(r.y-r.x),(r.w-pit)/(r.w-r.z)),q=clamp(u,.002,.998);
  vec2 o=max(abs(u-.5)-.5,0.)*vec2(r.y-r.x,r.w-r.z);
  return mix(texture2D(t,q).rgb,vec3(.055,.07,.062),smoothstep(0.,.5,length(o)));}
void main(){vec3 a=look(A,ra,ca);if(mixv>0.)a=mix(a,look(B,rb,cb),mixv);gl_FragColor=vec4(a,1.);}`;
const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
let U = {};
if (gl) {
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 p;void main(){p=a;gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  for (const n of ['A', 'B', 'ra', 'rb', 'ca', 'cb', 'asp', 'mixv']) U[n] = gl.getUniformLocation(pr, n);
  gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1);
}

/* ---------- pictures: fetched as bytes, kept for the stops round the visitor ---------- */
const tex = new Map();
async function picture(url) {
  try { const r = await fetch(url); if (!r.ok) throw 0; return await createImageBitmap(await r.blob()); }
  catch { return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; }); }
}
function load(i) {
  if (!STOPS[i]) return Promise.resolve();
  if (!tex.has(i)) {
    const e = {t: null}; tex.set(i, e);
    e.ready = picture('views/' + STOPS[i].id + '.jpg').then(im => {
      e.t = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, e.t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      im.close?.();
    }).catch(err => { tex.delete(i); throw err; });
  }
  return tex.get(i).ready;
}
function around(i) {
  for (const k of [i + 1, i - 1, i + 2]) load(k).catch(() => {});
  for (const [k, e] of tex) if (Math.abs(k - i) > 4 && e.t && !(walk && walk.to === k)) { gl.deleteTexture(e.t); tex.delete(k); }
}

/* ---------- where the visitor may look: the whole picture, never far past its edge ---------- */
const aspect = () => cv.clientWidth / Math.max(1, cv.clientHeight);
function fov(s) {                       // full height of the picture, and at least 37 degrees across on a phone
  const full = s.pitch[1] - s.pitch[0], wide = 2 * Math.atan(Math.tan(18.5 * D) / aspect()) / D;
  return clamp(Math.max(full - 1, Math.min(wide, 78)), 40, 78);
}
function limits(s, f) {
  const h = 2 * Math.atan(Math.tan(f * D / 2) * aspect()) / D, span = (a, b, w, give) => {
    const lo = a + w / 2 - give, hi = b - w / 2 + give, m = (a + b) / 2; return lo < hi ? [lo, hi] : [m - 2.5, m + 2.5]; };
  return {yaw: span(s.yaw[0], s.yaw[1], h, 5), pitch: span(s.pitch[0], s.pitch[1], f, 2)};
}
function settle(s, c) { const l = limits(s, fov(s) * c.zoom); c.yaw = clamp(c.yaw, ...l.yaw); c.pitch = clamp(c.pitch, ...l.pitch); return c; }
const entry = i => settle(STOPS[i], {yaw: STOPS[i].look ?? 0, pitch: (STOPS[i].pitch[0] + STOPS[i].pitch[1]) / 2, zoom: 1});

/* screen position of a direction, or null when it is behind */
function place(yaw, pitch, c, f) {
  const y = (yaw - c.yaw) * D, p = pitch * D, cp = c.pitch * D, X = Math.cos(p) * Math.sin(y), Y0 = Math.sin(p), Z0 = Math.cos(p) * Math.cos(y);
  const Y = Y0 * Math.cos(cp) - Z0 * Math.sin(cp), Z = Z0 * Math.cos(cp) + Y0 * Math.sin(cp); if (Z < .1) return null;
  const k = cv.clientHeight / 2 / Math.tan(f * D / 2); return [cv.clientWidth / 2 + X / Z * k, cv.clientHeight / 2 - Y / Z * k];
}
const arrowOf = i => { const s = STOPS[i]; return s.go || [s.look ?? 0, s.pitch[0] + (s.pitch[1] - s.pitch[0]) * .24]; };

/* ---------- walking ---------- */
const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, mix = (a, b, t) => a + (b - a) * t;
/* one step forward or back; presses made while walking are kept, and the walk speeds up to follow them */
let queue = 0;
function step(d) {
  stopAuto(); $('end').hidden = true;
  if (!walk) { queue = 0; return goTo(cur + d); }
  queue = Math.sign(queue) === -d ? 0 : clamp(queue + d, -6, 6);
  if (walk.t0) { const t = (performance.now() - walk.t0) / walk.ms; walk.ms = Math.min(walk.ms, 420); walk.t0 = performance.now() - t * walk.ms; }
}
async function goTo(i, how) {
  if (walk || i === cur || !STOPS[i]) return;
  walk = {wait: true}; document.body.classList.add('busy');
  try { await load(i); } catch { walk = null; queue = 0; note(TEXT[lang].fail); return; }
  const a = arrowOf(cur), forward = i === cur + 1 && how !== 'jump', backward = i === cur - 1 && how !== 'jump';
  const from = {...cam}, l = limits(STOPS[cur], fov(STOPS[cur]) * cam.zoom);
  walk = {to: i, t0: performance.now(), ms: calm ? 350 : queue ? 420 : forward ? 1250 : backward ? 950 : 600, from, forward, backward,
    yaw: forward ? clamp(a[0], ...l.yaw) : cam.yaw, end: entry(i)};
  cam.vy = cam.vp = 0; cam.aim = null;
}
function arrive() {
  cur = walk.to; Object.assign(cam, walk.end); walk = null; label(); around(cur); cv.dataset.stop = STOPS[cur].id;
  if (queue) { const d = Math.sign(queue); queue -= d; if (STOPS[cur + d]) { goTo(cur + d); return; } queue = 0; }
  if (cur === STOPS.length - 1 && !seenEnd) { seenEnd = true; stopAuto(); setTimeout(() => { if (cur === STOPS.length - 1) $('end').hidden = false; }, 2600); }
  else if (auto) auto = performance.now() + 3200;
}

/* ---------- each frame ---------- */
function put(unit, tx, s, uR, uC, c, f) {
  gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tx);
  gl.uniform4f(uR, s.tex[0] * D, s.tex[1] * D, s.tex[2] * D, s.tex[3] * D); gl.uniform3f(uC, c.yaw * D, c.pitch * D, f * D);
}
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(50, now - last) / 16.7; last = now;
  const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
  const s = STOPS[cur], e = tex.get(cur); if (!e || !e.t) return;
  gl.uniform1f(U.asp, w / h);
  if (walk && walk.t0) {
    const t = clamp((now - walk.t0) / walk.ms, 0, 1), n = STOPS[walk.to], turn = ease(clamp(t / .5, 0, 1)), m = ease(clamp((t - .38) / .5, 0, 1)), f0 = fov(s) * walk.from.zoom, f1 = fov(n);
    const push = walk.forward ? mix(1, .7, ease(clamp((t - .12) / .85, 0, 1))) : walk.backward ? mix(1, 1.12, ease(t)) : 1;
    const c0 = {yaw: mix(walk.from.yaw, walk.yaw, turn), pitch: walk.from.pitch}, pull = walk.forward ? mix(1.12, 1, ease(clamp((t - .3) / .7, 0, 1))) : walk.backward ? mix(.8, 1, ease(clamp((t - .2) / .8, 0, 1))) : 1;
    put(0, e.t, s, U.ra, U.ca, c0, f0 * push); put(1, tex.get(walk.to).t, n, U.rb, U.cb, walk.end, Math.min(f1 * pull, 88));
    gl.uniform1f(U.mixv, m); gl.drawArrays(gl.TRIANGLES, 0, 3); if (t >= 1) arrive(); arrows(null); return;
  }
  if (!started) cam.yaw = entry(cur).yaw + (calm ? 0 : Math.sin(now / 5200) * 3);
  else if (cam.aim !== null) { cam.yaw += (cam.aim - cam.yaw) * (1 - .88 ** dt); if (Math.abs(cam.aim - cam.yaw) < .2) cam.aim = null; }
  else if (!drag.size) { cam.yaw += cam.vy * dt; cam.pitch += cam.vp * dt; cam.vy *= .92 ** dt; cam.vp *= .92 ** dt; }
  if (started) { if (key) cam.yaw += key * .9 * dt; settle(s, cam); }
  const f = fov(s) * cam.zoom; put(0, e.t, s, U.ra, U.ca, cam, f); gl.uniform1f(U.mixv, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  arrows(started && !walk ? f : null);
  if (auto && now > auto && !walk) { auto = now + 1e6; goTo(cur + 1); }
}
function arrows(f) {
  const g = $('go'), t = $('turn'); if (f === null || cur === STOPS.length - 1) { g.hidden = t.hidden = true; return; }
  const a = arrowOf(cur), p = place(a[0], a[1], cam, f), W = cv.clientWidth, H = cv.clientHeight, pad = Math.min(76, W * .16);
  const inside = p && p[0] > pad && p[0] < W - pad; g.hidden = !inside; t.hidden = inside;
  if (inside) g.style.transform = `translate(${p[0].toFixed(1)}px,${clamp(p[1], H * .5, H - 150).toFixed(1)}px)`;
  else t.className = 'glass ' + (a[0] > cam.yaw ? 'r' : 'l');
}

/* ---------- looking round: drag, pinch, wheel, keys ---------- */
const drag = new Map(); let pinch = 0, key = 0;
cv.addEventListener('pointerdown', e => { if (!started) return; cv.setPointerCapture(e.pointerId); drag.set(e.pointerId, [e.clientX, e.clientY]); cv.classList.add('drag'); cam.vy = cam.vp = 0; cam.aim = null; stopAuto(); pinch = 0; });
cv.addEventListener('pointermove', e => {
  const o = drag.get(e.pointerId); if (!o || walk) return; const s = STOPS[cur], k = fov(s) * cam.zoom / cv.clientHeight, dx = e.clientX - o[0], dy = e.clientY - o[1]; drag.set(e.pointerId, [e.clientX, e.clientY]);
  if (drag.size > 1) { const [a, b] = [...drag.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) cam.zoom = clamp(cam.zoom * pinch / d, .45, 1); pinch = d; return; }
  cam.yaw -= dx * k; cam.pitch += dy * k; cam.vy = -dx * k * .5; cam.vp = dy * k * .5; settle(s, cam);
});
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, e => { drag.delete(e.pointerId); pinch = 0; if (!drag.size) cv.classList.remove('drag'); });
cv.addEventListener('wheel', e => { e.preventDefault(); if (started && !walk) cam.zoom = clamp(cam.zoom * Math.exp(e.deltaY * .0012), .45, 1); }, {passive: false});
addEventListener('keydown', e => {
  if (!started || e.ctrlKey || e.metaKey) return;
  if (e.key === 'ArrowUp') { e.preventDefault(); if (!e.repeat) step(1); } else if (e.key === 'ArrowDown') { e.preventDefault(); if (!e.repeat) step(-1); }
  else if (e.key === 'ArrowRight') { key = 1; cam.aim = null; } else if (e.key === 'ArrowLeft') { key = -1; cam.aim = null; } else if (e.key === 'Escape') { $('list').hidden = true; $('end').hidden = true; }
});
addEventListener('keyup', () => key = 0); addEventListener('blur', () => key = 0);

/* ---------- words and buttons ---------- */
const num = n => n.toLocaleString(lang === 'ar' ? 'ar-SA-u-nu-arab' : 'en');
function label() {
  const s = STOPS[cur], T = TEXT[lang]; $('hall').textContent = HALLS[s.hall][lang]; $('name').textContent = s.name[lang];
  $('count').textContent = T.of.replace('{a}', num(cur + 1)).replace('{b}', num(STOPS.length)); $('done').style.width = (cur + 1) / STOPS.length * 100 + '%';
  $('back').disabled = cur === 0; $('next').disabled = cur === STOPS.length - 1; const n = STOPS[cur + 1]; $('goText').textContent = n ? n.short?.[lang] || n.name[lang] : '';
  for (const b of $('stops').querySelectorAll('button')) b.classList.toggle('on', +b.dataset.i === cur);
}
function words() {
  const T = TEXT[lang], R = document.documentElement; R.lang = lang; R.dir = lang === 'ar' || lang === 'ur' ? 'rtl' : 'ltr'; document.title = T.title;
  const q = (s, t) => document.querySelector(s).textContent = t;
  q('h1', T.title); q('#intro p', T.intro); q('#intro small', T.note); q('#back span', T.back); q('#next span', T.next); q('#turn span', T.turn); q('#listHead b', T.stops); q('h2', T.endT); q('#end p', T.endP); q('#again', T.again); q('#stay', T.stay);
  $('start').textContent = $('start').disabled ? T.wait : T.start; for (const b of [$('langBtn'), $('introLang')]) { b.value = lang; b.ariaLabel = b.title = T.lang; }
  for (const a of document.querySelectorAll('.exit')) { a.href = '../#/tour'; a.ariaLabel = a.title = T.exit; const sp = a.querySelector('span'); if (sp) sp.textContent = T.exit; }
  if (lang === 'zh' && !document.querySelector('link[data-zh]')) for (const w of ['Regular', 'SemiBold', 'Bold']) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.zh = w; l.href = `https://cdn.jsdelivr.net/npm/@ibm/plex-sans-sc@1.1.0/fonts/split/woff2/hinted/IBMPlexSansSC-${w}.css`; document.head.append(l); }
  for (const [i, t] of [['listBtn', T.stops], ['homeBtn', T.home], ['fsBtn', T.full], ['play', T.auto], ['turn', T.turn], ['listClose', T.close]]) $(i).ariaLabel = $(i).title = t;
  $('stops').replaceChildren(...HALLS.flatMap((h, k) => { const t = document.createElement('h3'); t.textContent = h[lang];
    return [t, ...STOPS.map((s, i) => [s, i]).filter(([s]) => s.hall === k).map(([s, i]) => { const b = document.createElement('button'), im = document.createElement('i'), sp = document.createElement('span'); b.type = 'button'; b.dataset.i = i; im.style.backgroundPosition = `${-(i % 8) * 78}px ${-(i >> 3) * 50}px`; sp.textContent = s.name[lang]; b.append(im, sp); return b; })]; }));
  label();
}
function note(t) { $('name').textContent = t; }
function stopAuto() { auto = 0; $('play').firstElementChild.innerHTML = '<path d="M8 5v14l11-7z"/>'; }
$('go').onclick = $('next').onclick = () => step(1); $('back').onclick = () => step(-1);
$('turn').onclick = () => { const l = limits(STOPS[cur], fov(STOPS[cur]) * cam.zoom).yaw; cam.vy = 0; cam.aim = clamp(arrowOf(cur)[0], ...l); if (Math.abs(cam.aim - cam.yaw) < 1) goTo(cur + 1); };
$('play').onclick = () => { if (auto) return stopAuto(); auto = performance.now() + 500; $('play').firstElementChild.innerHTML = '<path d="M7 5h3v14H7zM14 5h3v14h-3z"/>'; };
$('homeBtn').onclick = $('again').onclick = () => { stopAuto(); $('end').hidden = true; seenEnd = false; goTo(0, 'jump'); }; $('stay').onclick = () => $('end').hidden = true;
$('listBtn').onclick = () => { $('list').hidden = !$('list').hidden; $('stops').querySelector('.on')?.scrollIntoView({block: 'center'}); }; $('listClose').onclick = () => $('list').hidden = true;
$('stops').onclick = e => { const b = e.target.closest('button'); if (b) { stopAuto(); $('list').hidden = true; goTo(+b.dataset.i, 'jump'); } };
for (const b of [$('langBtn'), $('introLang')]) {
  b.append(...Object.entries(LANGS).map(([k, v]) => new Option(v, k)));
  b.onchange = () => { lang = b.value; try { localStorage.setItem('mt-lang', lang); } catch {} words(); };
}
if (!document.fullscreenEnabled) $('fsBtn').hidden = true;
$('fsBtn').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => $('fsBtn').hidden = true);
$('start').onclick = () => { started = true; Object.assign(cam, entry(cur)); $('intro').classList.add('off'); setTimeout(() => $('intro').hidden = true, 600); for (const i of ['top', 'bar']) $(i).hidden = false; cv.focus({preventScroll: true}); };

words();
if (!gl) $('start').textContent = TEXT[lang].nogl;
else load(0).then(() => { $('start').disabled = false; $('start').textContent = TEXT[lang].start; around(0); requestAnimationFrame(frame); }, () => $('start').textContent = TEXT[lang].fail);
window.TOUR.go = goTo; window.TOUR.state = () => ({cur, cam: {...cam}, walking: !!walk, fov: fov(STOPS[cur]) * cam.zoom});
}
