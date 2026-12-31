// Baut Flauschtiere abseits des Bildes: Körper, Haut und alle Haarwurzeln eines Tiers.
let w;
onmessage = async e => {
  const d = e.data;
  if (d.modul) { const imp = {}; for (const i of WebAssembly.Module.imports(d.modul)) (imp[i.module] ??= {})[i.name] = () => 0; w = (await WebAssembly.instantiate(d.modul, imp)).exports; w._initialize?.(); postMessage({ bereit: 1 }); return; }
  w.f_build(d.art, d.haare); const G = [64, 4, 64], t = [0, 1, 2].map(k => { const p = w.f_ptr(k), n = w.f_num(k) * G[k]; return new Uint8Array(w.memory.buffer).slice(p, p + n); });
  postMessage({ art: d.art, teile: t, hoehe: w.f_height() }, t.map(x => x.buffer));
};
