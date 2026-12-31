/* Sopi's reader: turns text into speech on the student's own device. Nothing is sent anywhere.
   Model: Supertonic 2 by Supertone Inc. (OpenRAIL-M licence). Steps follow the published example code (MIT). */
import * as ort from './ort.wasm.min.mjs';
let S, M, TTL, DP, min = 0; const base = self.location.href.replace(/worker\.js.*$/, ''), SR = 44100, CH = 3072, STEPS = 6, SPEED = .92;
const T = (a, d) => new ort.Tensor('float32', a, d);
function clean(t) {
  t = t.normalize('NFKD').replace(/[–‑—−]/g, '-').replace(/[“”]/g, '"').replace(/[‘’´`]/g, "'").replace(/[_[\]|/#→←]/g, ' ').replace(/\bSopi\b/g, 'Soapy').replace(/\s+([,.!?;:'])/g, '$1');
  t = [...t].filter(c => String(c.codePointAt(0)) in M).join('').replace(/\s+/g, ' ').trim(); if (!/[.!?;:,'")]$/.test(t)) t += '.'; return '<en>' + t + '</en>';
}
function noise(n) { const o = new Float32Array(n); for (let i = 0; i < n; i += 2) { const r = Math.sqrt(-2 * Math.log(1 - Math.random())), a = 2 * Math.PI * Math.random(); o[i] = r * Math.cos(a); if (i + 1 < n) o[i + 1] = r * Math.sin(a); } return o; }
async function run(t) {
  const s = clean(t), id = [...s].map(c => M[c.codePointAt(0)] ?? 0), n = id.length, ids = new ort.Tensor('int64', BigInt64Array.from(id.map(BigInt)), [1, n]), tm = T(new Float32Array(n).fill(1), [1, 1, n]);
  const dur = (await S[0].run({ text_ids: ids, style_dp: T(DP, [1, 8, 16]), text_mask: tm })).duration.data[0] / SPEED, emb = (await S[1].run({ text_ids: ids, style_ttl: T(TTL, [1, 50, 256]), text_mask: tm })).text_emb;
  const len = Math.max(1, Math.ceil(dur * SR / CH)), lm = T(new Float32Array(len).fill(1), [1, 1, len]); let x = T(noise(144 * len), [1, 144, len]);
  for (let k = 0; k < STEPS; k++) x = T((await S[2].run({ noisy_latent: x, text_emb: emb, style_ttl: T(TTL, [1, 50, 256]), latent_mask: lm, text_mask: tm, current_step: T(new Float32Array([k]), [1]), total_step: T(new Float32Array([STEPS]), [1]) })).denoised_latent.data, [1, 144, len]);
  return (await S[3].run({ latent: x })).wav_tts.data.slice(0, Math.round(dur * SR));
}
function wav(x) {
  let s = 0, k = 0, m = 0; const n = x.length, pad = 8000, f = 500; for (let i = 0; i < n; i++) { const a = Math.abs(x[i]); if (a > .01) { s += a * a; k++; } if (a > m) m = a; } const g = k ? Math.min(.13 / Math.sqrt(s / k), .93 / m) : 1;
  const b = new ArrayBuffer(44 + (n + pad) * 2), v = new DataView(b), w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + (n + pad) * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, (n + pad) * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i] * g * Math.min(1, i / f, (n - i) / f))) * 32767, true); return b;
}
let chain = Promise.resolve();
self.onmessage = e => { const d = e.data;
  if (d.model) chain = chain.then(async () => { ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = base; ort.env.wasm.wasmBinary = d.wasm; M = d.map; const st = new Float32Array(d.style); TTL = st.slice(0, 12800); DP = st.slice(12800); S = []; for (const m of d.model) S.push(await ort.InferenceSession.create(m, { executionProviders: ['wasm'] })); await run('Hello.'); self.postMessage({ ready: 1 }); }).catch(x => self.postMessage({ fail: String(x) }));
  else if (d.min) min = d.min;
  else if (d.id) chain = chain.then(async () => { if (d.id < min) return self.postMessage({ id: d.id, skip: 1 }); const t0 = performance.now(), a = await run(d.t), b = wav(a); self.postMessage({ id: d.id, wav: b, ms: performance.now() - t0, len: a.length / SR }, [b]); }).catch(x => self.postMessage({ id: d.id, err: String(x) }));
};
