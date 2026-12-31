// Sprachdateien nach Bedarf. Das Spiel nennt fünfmal je Sekunde die Aufnahmen, die als Nächstes drankommen können (Wichtiges zuerst).
// Drei Stufen: Netz -> Zwischenspeicher des Browsers (bleibt für den nächsten Besuch) -> fertig entpackt im Arbeitsspeicher.
export class Stimmen {
  constructor(liste, basis, ton) {
    this.liste = liste; this.basis = basis; this.ton = ton; this.wunsch = []; this.roh = new Map(); this.fertig = new Map(); this.laeuft = new Map(); this.fehler = new Map(); this.gespeichert = new Set(); this.zaehler = { netz: 0, bytes: 0, gespielt: 0, gewartet: 0, laengste: 0, liste: [] }; this.hintergrund = false; this.dekoder = null; this.beobachter = null;
    this.lager = globalThis.caches ? caches.open('tastatour-stimmen').then(async c => { for (const q of await c.keys()) { const u = new URL(q.url), k = u.pathname.split('/').pop().slice(0, -4), l = liste[k]; if (l && u.search === '?v=' + l[2]) this.gespeichert.add(k); else c.delete(q); } this.melde(); return c; }).catch(() => null) : Promise.resolve(null);
  }
  adresse(k) { return `${this.basis}${k}.mp3?v=${this.liste[k][2]}`; }
  melde() { this.beobachter?.(this.gespeichert.size, Object.keys(this.liste).length); }
  plan(text) { const w = text.split(' ').filter(k => this.liste[k]); if (w.join() !== this.wunsch.join()) { this.wunsch = w; this.pumpe(); } }
  // Spiel fragt vor dem Sprechen: 1 abspielbar, 0 noch unterwegs, -1 nicht zu bekommen
  bereit(k) {
    if (!this.liste[k]) return -1; if (this.fertig.has(k)) return 1; const f = this.fehler.get(k); if (f && f.n > 2 && performance.now() < f.bis) return -1;
    if (this.eilig !== k) { this.eilig = k; this.seit = performance.now(); } this.hole(k, true); return 0;
  }
  spiele(k, laut) { const p = this.fertig.get(k); if (!p) { this.eilig = null; return 0; } this.zaehler.gespielt++; if (this.eilig === k) { const ms = Math.round(performance.now() - this.seit); this.zaehler.gewartet++; this.zaehler.laengste = Math.max(this.zaehler.laengste, ms); if (this.zaehler.liste.length < 60) this.zaehler.liste.push(k + ' ' + ms + ' ms'); } this.eilig = null; this.fertig.delete(k); this.fertig.set(k, p); this.ton.stimme(p.daten, laut * .85 / p.spitze); return p.daten.length; }
  pumpe() {
    const frei = 4 - this.laeuft.size; let n = 0;
    for (const [i, k] of this.wunsch.entries()) { if (n >= frei) break; if (this.laeuft.has(k) || (i < 14 ? this.fertig.has(k) : this.roh.has(k) || this.fertig.has(k))) continue; const f = this.fehler.get(k); if (f && performance.now() < f.bis) continue; this.hole(k, i < 14); n++; }
    if (!n && this.hintergrund && this.laeuft.size < 2) { this.rest ??= Object.keys(this.liste); while (this.rest.length && (this.gespeichert.has(this.rest[0]) || this.laeuft.has(this.rest[0]))) this.rest.shift(); if (this.rest.length) this.hole(this.rest.shift(), false, true); }
  }
  hole(k, entpacken, nurLager = false) {
    if (this.laeuft.has(k)) { if (entpacken) this.laeuft.get(k).entpacken = true; return; }
    const a = { entpacken }; this.laeuft.set(k, a);
    (async () => {
      let b = this.roh.get(k); const c = await this.lager, u = this.adresse(k);
      if (!b && c && this.gespeichert.has(k)) { const r = await c.match(u); if (r) b = await r.arrayBuffer(); }
      if (!b) { const r = await fetch(u, { priority: a.entpacken ? 'high' : 'low' }); if (!r.ok) throw new Error(r.status); b = await r.arrayBuffer(); if (b.byteLength !== this.liste[k][0]) throw new Error('unvollständig'); this.zaehler.netz++; this.zaehler.bytes += b.byteLength; if (c) { await c.put(u, new Response(b.slice(0), { headers: { 'Content-Type': 'audio/mpeg' } })).then(() => { this.gespeichert.add(k); this.melde(); }, () => {}); } }
      this.fehler.delete(k); if (nurLager && !a.entpacken) return; this.roh.set(k, b); if (this.roh.size > 160) this.roh.delete(this.roh.keys().next().value);
      if (a.entpacken || this.eilig === k) await this.entpacke(k, b);
    })().catch(e => { const f = this.fehler.get(k) || { n: 0 }; f.n++; f.bis = performance.now() + Math.min(60000, 1500 * 2 ** f.n); this.fehler.set(k, f); setTimeout(() => this.pumpe(), 1600 * 2 ** Math.min(f.n, 5)); }).finally(() => { this.laeuft.delete(k); if (this.eilig === k && !this.fertig.has(k) && this.roh.has(k)) this.hole(k, true); this.pumpe(); });
  }
  async entpacke(k, b) {
    if (this.fertig.has(k)) return; this.dekoder ??= new OfflineAudioContext(1, 1, 48000); const p = await this.dekoder.decodeAudioData(b.slice(0)), l = p.getChannelData(0); let daten = l;
    if (p.numberOfChannels > 1) { const r = p.getChannelData(1); daten = l.map((x, i) => (x + r[i]) / 2); } let spitze = .01; for (const x of daten) { const y = x < 0 ? -x : x; if (y > spitze) spitze = y; }
    this.fertig.set(k, { daten, spitze }); if (this.fertig.size > 26) for (const q of this.fertig.keys()) if (!this.wunsch.slice(0, 14).includes(q) && q !== k && q !== this.eilig) { this.fertig.delete(q); break; }
  }
}
