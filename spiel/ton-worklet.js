// Klangerzeuger: Der Synthesizer des Spiels läuft als Wasm direkt im Audio-Thread und bleibt darum auch bei Rucklern sauber.
class Ton extends AudioWorkletProcessor {
  constructor(o) {
    super(); const m = new WebAssembly.Module(o.processorOptions.wasm), imp = {};
    for (const i of WebAssembly.Module.imports(m)) (imp[i.module] ??= {})[i.name] = () => 0;   // Dateien und Uhr braucht der Klang nicht
    this.w = new WebAssembly.Instance(m, imp).exports; this.w._initialize?.(); this.w.w_init((Math.random() * 1e9) | 0);
    this.out = this.w.w_out(); this.noteP = this.w.w_note(); this.id = 0; this.ring = new Float32Array(1024); this.n = 0;
    this.port.onmessage = e => {
      const d = e.data, w = this.w;
      if (d.note) { new Uint8Array(w.memory.buffer).set(d.note, this.noteP); w.w_push(); }
      else if (d.werte) w.w_param(...d.werte);
      else if (d.stimme) { const p = w.w_voice(d.stimme.length); new Float32Array(w.memory.buffer).set(d.stimme, p >> 2); w.w_voice_go(d.laut); this.id = d.id; }
      else if (d.aus) w.w_voice_stop();
    };
  }
  process(_, aus) {
    const [l, r] = aus[0], n = l.length, w = this.w; w.w_render(n); const b = new Float32Array(w.memory.buffer, this.out, n * 2);
    for (let i = 0; i < n; i++) { l[i] = b[i * 2]; if (r) r[i] = b[i * 2 + 1]; this.ring[this.n + i] = (b[i * 2] + b[i * 2 + 1]) / 2; }
    if ((this.n += n) >= 1024) { this.n = 0; this.port.postMessage({ t: currentTime + n / sampleRate, takt: w.w_beat(), bpm: w.w_bpm(), pos: w.w_vpos(), pegel: w.w_env(), id: this.id, ring: this.ring.slice() }); }
    return true;
  }
}
registerProcessor('ton', Ton);
