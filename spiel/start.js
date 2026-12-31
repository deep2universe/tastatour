// Startseite und Spielschleife. Reihenfolge: Code und Daten laden, Grafik vorbereiten, auf „Spielen“ warten, loslegen. Stimmen kommen nebenbei.
import { Stimmen } from './stimmen.js';
const $ = s => document.querySelector(s), STAND = JSON.parse($('#stand').textContent), P = new URLSearchParams(location.search), TEST = P.has('test'), feld = $('#spielfeld'), merk = (k, v) => { try { return v === undefined ? localStorage.getItem('tt_' + k) : localStorage.setItem('tt_' + k, v) } catch { return null } };
const zeit = {}; const uhr = n => { zeit[n] = Math.round(performance.now()); };
let M, laeuft = false, bereit = false, will = false, ctx = null, knoten = null;

// ---------- Laden ----------
const gesamt = STAND['spiel.wasm.gz'].groesse + STAND['daten.gz'].groesse; let da = 0;
const balken = (anteil, text) => { $('#balken').style.transform = `scaleX(${Math.min(1, anteil)})`; $('#fortschritt').setAttribute('aria-valuenow', Math.round(anteil * 100)); if (text) $('#stand-text').textContent = text; };
const zaehle = n => { da += n; balken(da / gesamt * .8, `Lade das Spiel: ${(da / 1e6).toFixed(1).replace('.', ',')} von ${(gesamt / 1e6).toFixed(1).replace('.', ',')} MB`); };
async function hole(name, zaehlen) {   // Dateien sind mit gzip gepackt; hat der Server sie schon entpackt, stört das nicht
  const r = await fetch(`spiel/${name}?v=${STAND[name].v}`); if (!r.ok) throw new Error(`${name}: ${r.status}`); const l = r.body.getReader(), erst = await l.read(); if (zaehlen) zaehle(erst.value?.length || 0); const gz = erst.value?.[0] === 0x1f && erst.value[1] === 0x8b;
  const s = new ReadableStream({ start(c) { if (erst.value) c.enqueue(erst.value); }, async pull(c) { const { done, value } = await l.read(); if (done) return c.close(); if (zaehlen) zaehle(value.length); c.enqueue(value); } }); return gz ? s.pipeThrough(new DecompressionStream('gzip')) : s;
}
const bytes = async (n, z) => new Uint8Array(await new Response(await hole(n, z)).arrayBuffer());
function karte() {   // erste Einschätzung der Grafikkarte, danach misst das Spiel selbst nach
  const g = document.createElement('canvas').getContext('webgl2'); if (!g) return -1; const e = g.getExtension('WEBGL_debug_renderer_info'), n = (e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)) + ''; if (!g.getExtension('EXT_color_buffer_float')) return -1; g.getExtension('WEBGL_lose_context')?.loseContext();
  return /swiftshader|llvmpipe|software|basic render/i.test(n) ? 5 : /mali|adreno|powervr/i.test(n) ? 3 : /apple m\d/i.test(n) ? 0 : /iris|xe|arc|apple/i.test(n) ? 1 : /intel/i.test(n) ? 2 : /nvidia|geforce|rtx|gtx|quadro|radeon rx/i.test(n) ? 0 : 1;
}
let stufe = 0; const grenze = () => [2560, 1920, 1600, 1440, 1280, 1280][stufe];
function groesse() {
  if (TEST) { const [w, h] = (P.get('groesse') || '1280x800').split('x').map(Number); return [w, h, w, h]; }
  const W = innerWidth, H = innerHeight, h = Math.min(H, Math.round(W / 1.6)), d = Math.min(devicePixelRatio || 1, Math.max(1, grenze() / W), grenze() / W > 1 ? 9 : Math.max(.5, grenze() / W)); return [Math.max(320, Math.round(W * d)), Math.max(200, Math.round(h * d)), W, h];
}
function anpassen() { const [w, h, cw, ch] = groesse(); feld.width = w; feld.height = h; feld.style.width = cw + 'px'; feld.style.height = ch + 'px'; if (bereit) M._tt_resize(w, h); }

// ---------- Brücke zum Spiel ----------
const fellAuftrag = [], fellArbeiter = []; let fellModul = null;
function fellVerteilen() { for (const f of fellArbeiter) if (f.frei && fellAuftrag.length) { f.frei = false; f.w.postMessage(fellAuftrag.shift()); } if (fellAuftrag.length && fellArbeiter.length < Math.min(4, Math.max(1, (navigator.hardwareConcurrency || 4) >> 1))) neuerArbeiter(); }
async function neuerArbeiter() {
  const f = { frei: false, w: new Worker(`spiel/fell-worker.js?v=${STAND.code}`) }; fellArbeiter.push(f); fellModul ??= WebAssembly.compileStreaming ? hole('fell.wasm.gz').then(s => WebAssembly.compileStreaming(new Response(s, { headers: { 'Content-Type': 'application/wasm' } }))) : bytes('fell.wasm.gz').then(b => WebAssembly.compile(b));
  f.w.onmessage = e => { if (!e.data.bereit) { const { art, teile, hoehe } = e.data, z = teile.map(t => { const p = M._malloc(t.length); M.HEAPU8.set(t, p); return p; }); M._tt_fur(art, z[0], teile[0].length / 64, z[1], teile[1].length / 4, z[2], teile[2].length / 64, hoehe); z.forEach(p => M._free(p)); } f.frei = true; fellVerteilen(); };
  f.w.postMessage({ modul: await fellModul });
}
const ton = {
  id: 0, note(b) { knoten?.port.postMessage({ note: b }, [b.buffer]); }, werte(...w) { knoten?.port.postMessage({ werte: w }); }, stimmeAus() { knoten?.port.postMessage({ aus: 1 }); },
  stimme(d, laut) { this.id++; if (!knoten) return; const k = d.slice(); knoten.port.postMessage({ stimme: k, laut, id: this.id }, [k.buffer]); },
  async vorbereiten() {   // vor dem Klick erlaubt: alles anlegen, nur noch nicht abspielen
    const K = globalThis.AudioContext || globalThis.webkitAudioContext; if (!K) return; const c = new K({ sampleRate: 48000, latencyHint: 'interactive' }), [w] = await Promise.all([bytes('ton.wasm.gz'), c.audioWorklet.addModule(`spiel/ton-worklet.js?v=${STAND.code}`)]);
    knoten = new AudioWorkletNode(c, 'ton', { numberOfInputs: 0, outputChannelCount: [2], processorOptions: { wasm: w.buffer } }); knoten.connect(c.destination); ctx = c; const ring = M._tt_ring() >> 2;
    knoten.port.onmessage = e => { const d = e.data; if (!laeuft) return; M.HEAPF32.set(d.ring, ring); M._tt_ton(d.takt, d.bpm, d.id === this.id ? d.pos : -1, d.pegel, d.ring.length, c.currentTime - (c.outputLatency || c.baseLatency || 0) - d.t); };
  }
};
let sichern = 0; const fsSync = rein => new Promise(r => M.FS.syncfs(rein, e => { if (e) console.warn('Speichern:', e); r(); }));
const bilder = {}, tt = {
  ohneMaske: P.has('ohnemaske'), ton, bilder, zeit, stimmen: null, fell(art, haare) { fellAuftrag.push({ art, haare }); fellVerteilen(); }, geaendert() { if (TEST) return; clearTimeout(sichern); sichern = setTimeout(() => fsSync(false), 700); },
  vollbild(an) { if (an) document.documentElement.requestFullscreen?.().then(() => navigator.keyboard?.lock?.(['Escape'])).catch(() => M._tt_fullscreen(0)); else if (document.fullscreenElement) document.exitFullscreen(); },
  herunterladen(name, b) { const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([b], { type: 'text/csv' })); l.download = name; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 9000); },
  bild(name, p, w, h) { const k = new OffscreenCanvas(w, h), x = k.getContext('2d'), d = x.createImageData(w, h); for (let y = 0; y < h; y++) d.data.set(p.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); for (let i = 3; i < d.data.length; i += 4) d.data[i] = 255; x.putImageData(d, 0, 0); bilder[name] = k; },
  async png(name) { const b = await bilder[name].convertToBlob({ type: 'image/png' }), u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); delete bilder[name]; return btoa(s); },
  lauf(skript) { const [w, h] = groesse(), z = M.stringToNewUTF8(skript), r = M._tt_run(z, w, h); M._free(z); return r; }, status: () => M.UTF8ToString(M._tt_status()), get modul() { return M; }, get kontext() { return ctx; }
}; globalThis.tt = tt;

// ---------- Eingabe ----------
const T = { Escape: 256, Enter: 257, Tab: 258, Backspace: 259, Insert: 260, Delete: 261, ArrowRight: 262, ArrowLeft: 263, ArrowDown: 264, ArrowUp: 265, PageUp: 266, PageDown: 267, Home: 268, End: 269, CapsLock: 280, ShiftLeft: 340, ControlLeft: 341, AltLeft: 342, MetaLeft: 343, ShiftRight: 344, ControlRight: 345, AltRight: 346, MetaRight: 347, Space: 32, Quote: 39, Comma: 44, Minus: 45, Period: 46, Slash: 47, Semicolon: 59, Equal: 61, BracketLeft: 91, Backslash: 92, BracketRight: 93, Backquote: 96, IntlBackslash: 161, NumpadEnter: 335, NumpadDecimal: 330, NumpadDivide: 331, NumpadMultiply: 332, NumpadSubtract: 333, NumpadAdd: 334 };
for (let i = 0; i < 26; i++) T['Key' + String.fromCharCode(65 + i)] = 65 + i; for (let i = 0; i < 10; i++) { T['Digit' + i] = 48 + i; T['Numpad' + i] = 320 + i; } for (let i = 1; i < 13; i++) T['F' + i] = 289 + i;
function eingabe() {
  const mods = e => e.shiftKey | e.ctrlKey << 1 | e.altKey << 2 | e.metaKey << 3 | (e.getModifierState?.('CapsLock') ? 16 : 0), meins = e => laeuft && !['F5', 'F11', 'F12'].includes(e.key);
  addEventListener('keydown', e => {
    if (!meins(e)) return; const altgr = e.getModifierState?.('AltGraph') || (e.ctrlKey && e.altKey), kurz = (e.ctrlKey || e.metaKey) && !altgr; if (kurz) return; e.preventDefault(); const k = T[e.code]; if (k) M._tt_key(k, 1, e.repeat, mods(e)); const z = [...e.key]; if (z.length === 1) M._tt_char(z[0].codePointAt(0));
  });
  addEventListener('keyup', e => { if (laeuft && T[e.code]) M._tt_key(T[e.code], 0, 0, mods(e)); });
  const ort = e => { const r = feld.getBoundingClientRect(); M._tt_mouse((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
  addEventListener('pointermove', e => { if (laeuft) ort(e); }); feld.addEventListener('pointerdown', e => { if (!laeuft || e.button) return; ort(e); feld.setPointerCapture(e.pointerId); M._tt_button(1); }); addEventListener('pointerup', e => { if (laeuft && !e.button) M._tt_button(0); });
  feld.addEventListener('wheel', e => { if (laeuft) { e.preventDefault(); M._tt_wheel(-Math.sign(e.deltaY)); } }, { passive: false }); feld.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('blur', () => { if (laeuft) M._tt_blur(); }); addEventListener('resize', anpassen); document.addEventListener('fullscreenchange', () => { if (bereit) M._tt_fullscreen(document.fullscreenElement ? 1 : 0); anpassen(); });
  const weg = () => { if (!bereit || TEST) return; if (laeuft) { M._tt_blur(); M._tt_save(); } clearTimeout(sichern); fsSync(false); }; document.addEventListener('visibilitychange', () => { if (document.hidden) { weg(); ctx?.suspend(); } else if (laeuft) ctx?.resume(); }); addEventListener('pagehide', weg);
}

// ---------- Schleife ----------
let letzt = 0, zeiger = true;
function bild(t) {
  if (!laeuft) return; requestAnimationFrame(bild); const dt = Math.min(.1, (t - letzt) / 1000); letzt = t; if (dt <= 0) return; if (M._tt_frame(dt)) return schluss(); const z = !!M._tt_cursor(); if (z !== zeiger) { zeiger = z; feld.style.cursor = z ? 'default' : 'none'; }
}
function spielen() {
  if (laeuft) return; if (!bereit) { will = true; $('#los').textContent = 'Gleich geht es los'; return; } will = false; ctx?.resume(); M._tt_audio(ctx ? 1 : 0); document.body.classList.add('spielt'); feld.focus(); laeuft = true; anpassen(); letzt = performance.now(); uhr('spielstart'); if (P.has('szene')) szene(P.get('szene'), P.get('welt') !== 'erwachsene'); requestAnimationFrame(bild); setTimeout(() => { tt.stimmen.hintergrund = $('#alle').checked && !navigator.connection?.saveData; tt.stimmen.pumpe(); }, 6000);
}
const szene = (n, kind) => { const z = M.stringToNewUTF8(n); M._tt_scene(z, kind ? 1 : 0); M._free(z); };
function schluss() { laeuft = false; feld.style.cursor = 'default'; if (document.fullscreenElement) document.exitFullscreen(); ctx?.suspend(); fsSync(false); document.body.classList.remove('spielt'); $('#los').textContent = 'Weiterspielen'; $('#los').focus(); }

// ---------- Ablauf ----------
const problem = (t, d) => { $('#fortschritt').hidden = true; $('#stand-text').textContent = t; if (d) console.error(d); $('#los').hidden = true; document.body.classList.add('problem'); };
async function los() {
  uhr('seite'); if (!globalThis.WebAssembly || !globalThis.DecompressionStream) return problem('Dieser Browser ist zu alt für das Spiel. Mit einem aktuellen Firefox, Chrome, Edge oder Safari klappt es.'); stufe = karte(); if (stufe < 0) return problem('Dieser Browser stellt gerade keine 3D-Grafik (WebGL 2) bereit. Oft hilft es, die Hardwarebeschleunigung einzuschalten.');
  if (P.has('stufe')) stufe = +P.get('stufe'); $('#los').addEventListener('click', spielen); $('#alle').checked = merk('alle') !== '0'; $('#alle').addEventListener('change', e => { merk('alle', e.target.checked ? '1' : '0'); if (tt.stimmen) { tt.stimmen.hintergrund = e.target.checked && laeuft; tt.stimmen.pumpe(); } }); $('#rund').addEventListener('click', async () => (await import(`../intro/intro.js?v=${STAND.code}`)).rundgang()); const [w0, h0] = groesse(); feld.width = w0; feld.height = h0;
  const daten = bytes('daten.gz', true), liste = fetch(`spiel/stimmen.json?v=${STAND.stimmen.v}`).then(r => r.json());
  const wasm = hole('spiel.wasm.gz', true).then(s => { const r = new Response(s, { headers: { 'Content-Type': 'application/wasm' } }); return WebAssembly.compileStreaming ? WebAssembly.compileStreaming(r) : r.arrayBuffer().then(b => WebAssembly.compile(b)); });
  M = await TastatourModul({ tt, print: console.log, printErr: t => console.log(t), instantiateWasm(imp, fertig) { wasm.then(m => WebAssembly.instantiate(m, imp).then(i => fertig(i, m))).catch(e => problem('Das Spiel konnte nicht geladen werden. Bitte die Seite neu laden.', e)); return {}; } }); uhr('wasm');
  const d = await daten, n = new DataView(d.buffer).getUint32(0, true), kopf = JSON.parse(new TextDecoder().decode(d.subarray(4, 4 + n))); let o = 4 + n; for (const [name, l] of kopf) { const p = '/spiel/' + name; M.FS.mkdirTree(p.slice(0, p.lastIndexOf('/'))); M.FS.writeFile(p, d.subarray(o, o + l)); o += l; }
  M.FS.mkdirTree('/tmp/test'); if (TEST) M.FS.writeFile('/tmp/test/einstellungen.json', '{"dayTime":1,"master":0.0}'); if (!TEST) { M.FS.mkdirTree('/daten'); M.FS.mount(M.IDBFS, {}, '/daten'); await fsSync(true); } tt.stimmen = new Stimmen(await liste, 'audio/', ton); tt.stimmen.beobachter = (a, b) => { $('#stimmen-stand').textContent = a >= b ? `Alle ${b.toLocaleString('de')} Sprachaufnahmen sind auf diesem Gerät.` : `${a.toLocaleString('de')} von ${b.toLocaleString('de')} Sprachaufnahmen geladen.`; }; tt.stimmen.melde(); balken(.82, 'Bereite die Grafik vor'); uhr('daten');
  feld.addEventListener('webglcontextlost', e => { e.preventDefault(); laeuft = false; document.body.classList.remove('spielt'); problem('Die Grafikkarte hat die Verbindung getrennt. Bitte die Seite neu laden, dein Fortschritt ist gespeichert.'); });
  const r = M._tt_init(w0, h0, TEST ? 1 : 0, TEST ? 0 : stufe); if (r) return problem('Die 3D-Grafik ließ sich nicht starten (WebGL 2 mit Gleitkomma-Texturen fehlt).'); uhr('grafik'); M._tt_plan(); eingabe();
  if (TEST) { bereit = true; tt.bereit = true; return; }
  // Shader übersetzt der Browser nebenläufig. Los geht es, sobald die ersten beiden Szenen stehen; der Rest folgt, während man schon spielt.
  const alle = M._tt_shaders(1), erst = Math.min(alle, STAND.erst || 12); await new Promise(f => { const seh = () => { const k = M._tt_shaders(0); balken(.82 + .18 * Math.min(1, k / erst), 'Bereite die Grafik vor'); k >= erst || performance.now() - zeit.grafik > 9000 ? f() : setTimeout(seh, 30); }; seh(); });
  uhr('shader'); ton.vorbereiten().then(() => { uhr('ton'); if (laeuft) { ctx?.resume(); M._tt_audio(1); } }, e => console.warn('Ton:', e)); M._tt_frame(0); bereit = true; tt.bereit = true; uhr('bereit'); document.body.classList.add('bereit'); balken(1, 'Bereit'); $('#los').disabled = false; if (will || P.has('sofort')) spielen(); else $('#los').textContent = 'Spielen';
}
los().catch(e => problem('Das Spiel konnte nicht geladen werden. Bitte die Seite neu laden.', e));
