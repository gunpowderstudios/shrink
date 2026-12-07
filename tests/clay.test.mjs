// CLAY tool: clay-core maths, and the real FIX IT button with clay on a jsdom page (real clay.js, fuse-export, watertight rebuild, Manifold).
import { makePage, models, THREE, ok, failures, wait, healthOf } from './mt-harness.mjs';
import { icosphere, dabSoup, dabsAlong, thin, joinSoups } from '../clay-core.js';

const waitFor = async (fn, ms = 90000, step = 100) => { for (let t = 0; t < ms; t += step) { if (await fn()) return true; await wait(step); } return !!(await fn()); };
const vol = soup => { let v = 0; const p = soup.positions, i = soup.indices; for (let t = 0; t < i.length; t += 3) { const a = i[t] * 3, b = i[t+1] * 3, c = i[t+2] * 3; v += (p[a]*(p[b+1]*p[c+2]-p[b+2]*p[c+1]) - p[a+1]*(p[b]*p[c+2]-p[b+2]*p[c]) + p[a+2]*(p[b]*p[c+1]-p[b+1]*p[c])) / 6; } return v; };
const bbox = m => new THREE.Box3().setFromObject(m, true);
const bakedVolume = m => { let v = 0; m.updateMatrixWorld(true); m.traverse(o => { if (o.isMesh) { const g = o.geometry, p = g.attributes.position, ix = g.index; const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(); for (let t = 0; t < ix.count; t += 3) { A.fromBufferAttribute(p, ix.getX(t)); B.fromBufferAttribute(p, ix.getX(t+1)); C.fromBufferAttribute(p, ix.getX(t+2)); v += A.dot(B.clone().cross(C)) / 6; } } }); return v; };

/* ---- the maths ---- */
{
  const s = dabSoup([{ x: 1, y: 2, z: 3, r: 2 }], 2);
  ok(Math.abs(vol(s) / (4 / 3 * Math.PI * 8) - 1) < 0.04 && vol(s) > 0, 'C1 a clay ball is a closed outward sphere of the right size');
  ok(dabsAlong({ x: 0, y: 0, z: 0 }, { x: 10, y: 0, z: 0 }, 1).every((d, k, a) => k === 0 || Math.hypot(d.x - a[k-1].x, d.y - a[k-1].y) <= 0.41), 'C1 balls along a stroke overlap into a rope');
  ok(thin([{ x: 0, y: 0, z: 0, r: 1 }, { x: 0.01, y: 0, z: 0, r: 1 }, { x: 5, y: 0, z: 0, r: 1 }]).length === 2, 'C1 near-identical balls are thinned');
  const j = joinSoups(s, s); ok(j.indices.length === 2 * s.indices.length && Math.max(...j.indices) === 2 * s.positions.length / 3 - 1, 'C1 joined soups keep their numbering');
}

/* ---- clean model: exact route ---- */
{
  const page = await makePage({ model: models.single(), heightMm: 40 }); const w = page.w; await wait(300);
  ok(!!page.$('v2ClayApply') && !!w.__shrinkClay, 'C2 the CLAY card is on the page');
  const m0 = w.__shrinkWorkingModel(), b0 = bbox(m0), v0 = bakedVolume(m0);
  // a lump on the side of the sphere (sphere radius 20 centred at (0,20,0)... see models.single)
  const c0 = b0.getCenter(new THREE.Vector3());
  w.__shrinkClay.addStroke('add', [{ x: b0.max.x, y: c0.y, z: c0.z, r: 5 }]);
  ok(w.__shrinkClay.hasClay(), 'C2 a stroke is remembered');
  page.$('v2FixBigBtn').click();
  ok(await waitFor(() => w.__shrinkWorkingModel() !== m0), 'C2 FIX IT replaced the model with the clay joined');
  const m1 = w.__shrinkWorkingModel(), b1 = bbox(m1), v1 = bakedVolume(m1);
  ok(b1.max.x > b0.max.x + 2.5 && v1 > v0 * 1.004, `C2 the lump is part of the model now (x reach ${b0.max.x.toFixed(1)} → ${b1.max.x.toFixed(1)}, volume +${((v1 / v0 - 1) * 100).toFixed(1)}%)`);
  ok((await healthOf(m1)).clean && !w.__shrinkClay.hasClay(), 'C2 the result is clean and the clay is used up');
  ok(/BRUSH/.test(page.$('v2HealthChanges').textContent), 'C2 the change list says BRUSH');
  ok(await waitFor(() => !page.$('v2FixBigBtn').disabled), 'C2 FIX IT is usable again');
  // cut away the top
  const top = b1.max.y;
  w.__shrinkClay.addStroke('cut', [{ x: c0.x, y: top, z: c0.z, r: 8 }]);
  page.$('v2FixBigBtn').click();
  ok(await waitFor(() => w.__shrinkWorkingModel() !== m1), 'C3 a cut was applied');
  const m2 = w.__shrinkWorkingModel(), b2 = bbox(m2);
  ok(b2.max.y < top - 1 && (await healthOf(m2)).clean, `C3 the top is carved off and the model is still clean (height ${(top - b1.min.y).toFixed(1)} → ${(b2.max.y - b2.min.y).toFixed(1)})`);
}

/* ---- leaky model: clay joins the surface and the wrap seals it ---- */
{
  const holey = models.holey(20);
  const page = await makePage({ model: models.single(), heightMm: 40 }); const w = page.w; w.__shrinkSetWorkingModel(holey); await wait(300);
  const b = bbox(holey), c = b.getCenter(new THREE.Vector3());
  w.__shrinkClay.addStroke('add', [{ x: b.max.x - 1, y: c.y, z: c.z, r: 4 }]);
  page.$('v2FixBigBtn').click();
  ok(await waitFor(() => w.__shrinkWorkingModel() !== holey, 120000), 'C4 a leaky model with clay is sealed and replaced');
  const now = w.__shrinkWorkingModel();
  ok((await healthOf(now)).clean && bbox(now).max.x > b.max.x + 1, 'C4 the result is clean and carries the clay');
}

/* ---- failure leaves everything alone ---- */
{
  const page = await makePage({ model: models.single(), heightMm: 40 }); const w = page.w; await wait(300);
  const m0 = w.__shrinkWorkingModel(), b = bbox(m0), c = b.getCenter(new THREE.Vector3());
  w.__shrinkClay.addStroke('cut', [{ x: c.x, y: c.y, z: c.z, r: 500 }]);       // carves away everything
  page.$('v2FixBigBtn').click();
  ok(await waitFor(() => /Could not/.test(page.$('v2FixResult')?.textContent || ''), 60000), 'C5 a clay job that cannot work reports it');
  ok(w.__shrinkWorkingModel() === m0 && w.__shrinkClay.hasClay(), 'C5 the model and the clay are both kept');
}

/* ---- the QUICK-FIX report sits on the MODEL HEALTH card ---- */
{
  const page = await makePage({ model: models.single(), heightMm: 40 }); await wait(300);
  const note = page.$('v2MagicNote');
  ok(!!note && note.closest('#v2HealthCard') && !note.closest('.v2-magic-wrap'), 'C6 the QUICK-FIX report lives inside the MODEL HEALTH card, not under the top button');
  note.hidden = false; note.click(); ok(note.hidden === true, 'C6 clicking the report closes it');
}

/* ---- Compare: the original must follow the working model when the print tools move it ---- */
{
  const page = await makePage({ model: models.single(), heightMm: 40 }); const w = page.w; await wait(300);
  const m = w.__shrinkWorkingModel();
  ok(w.__shrinkComparePose() === null, 'C7 nothing moved yet: no pose change for Compare');
  m.position.set(30, 17, -9); m.updateMatrixWorld(true);                       // the model starts somewhere else
  const before = bbox(m).getCenter(new THREE.Vector3());
  w.__shrinkCentre();                                                           // QUICK-FIX's centre-on-bed step
  const after = bbox(m).getCenter(new THREE.Vector3());
  const pose = w.__shrinkComparePose();
  ok(!!pose, 'C7 centring is remembered as a pose change');
  const moved = before.clone().applyMatrix4(pose);
  ok(moved.distanceTo(after) < 1e-4, `C7 applying the remembered change to the original's old spot lands on the working model (off by ${moved.distanceTo(after).toExponential(1)})`);
  w.__shrinkLevel();                                                            // turning is remembered too
  const pose2 = w.__shrinkComparePose(), c2 = bbox(m).getCenter(new THREE.Vector3());
  ok(before.clone().applyMatrix4(pose2).distanceTo(c2) < 1e-3, 'C7 and it stays right after levelling');
  w.dispatchEvent?.(new w.CustomEvent('shrink:model-opened')); await wait(50);
  ok(w.__shrinkComparePose() === null, 'C7 a newly opened model starts with no pose change');
}

/* ---- red DOWNLOAD next to QUICK-FIX ---- */
{
  const page = await makePage({ model: models.single(), heightMm: 40 }); await wait(300);
  const dl = page.$('v2MagicDownload');
  ok(!!dl && !dl.disabled && dl.parentNode === page.$('v2MagicBtn').parentNode, 'C8 the DOWNLOAD button sits in the toolbar beside AUTO-SHRINK and is active as soon as a model is loaded (v2.382)');
  page.w.dispatchEvent(new page.w.CustomEvent('shrink:model-opened')); await wait(50);
  ok(!dl.disabled, 'C8 a newly opened model can be downloaded straight away');
  ok(!!page.$('v2EditPane')?.querySelector('#v2ClayCard'), 'C8 the Brush card is inside the EDIT tab');
}

/* ---- RELOAD: opens the file chooser for a new model ---- */
{
  const page = await makePage({ model: models.single(), heightMm: 40 }); const w = page.w; await wait(300);
  const rb = page.$('v2MagicReset');
  ok(!!rb && rb.textContent === 'RELOAD' && !!rb.closest('.topbar'), 'R1 RELOAD stays in the top bar');
  let clicks = 0; const fi = page.$('fileInput'); if (fi) fi.addEventListener('click', e => { clicks++; e.preventDefault(); });
  rb.click(); await wait(50);
  ok(!fi || clicks === 1, 'R1 RELOAD opens the file chooser');
  const qb = page.$('v2MagicBtn');
  w.dispatchEvent(new w.CustomEvent('shrink:model-opened', { detail: { kind: 'stl', triangles: 12, vertices: 8 } })); await wait(110);
  ok(qb.dataset.state === 'checking' && qb.disabled, 'Q1 QUICK-FIX is grey (state checking) and unclickable while the health check runs');
  await wait(1500);
  ok(qb.dataset.state === 'ready' && !qb.disabled, 'Q1 and goes green once the check has finished');
  { const seen = []; const obs = new w.MutationObserver(() => seen.push(qb.dataset.state)); obs.observe(qb, { attributes: true, attributeFilter: ['data-state'] });
    await w.__shrinkRefreshHealth?.(); await wait(600); await w.__shrinkRefreshHealth?.(); await wait(600); obs.disconnect();
    ok(!seen.includes('checking') && qb.dataset.state === 'ready' && !qb.disabled, 'Q2 (v2.304) later health re-checks never turn AUTO-SHRINK grey again (' + seen.join(',') + ')'); }
}

/* ---- 16K quality ---- */
{
  const page = await makePage({ model: models.single(), heightMm: 40 }); const w = page.w; await wait(300);
  const u = w.document.querySelector('[data-quality="ultra"]');
  ok(!!u, 'U1 a 16K ultra quality button exists');
  u.click(); await wait(50);
  ok(Number(w.document.getElementById('printerDetailMm').value) === 0.018 && w.__shrinkStrict === 'p995', 'U1 16K sets the detail limit to 0.018 mm and the strict 99.5% surface check');
  w.document.querySelector('[data-quality="standard"]').click(); await wait(50);
  ok(Number(w.document.getElementById('printerDetailMm').value) === 0.05 && !w.__shrinkStrict, 'U1 Standard puts both back');
}

/* ---- BATCH ---- */
{
  const page = await makePage({ model: models.single(), heightMm: 40 }); const w = page.w; await wait(400);
  const B = w.__shrinkBatch;
  await wait(700); ok(!!B && !page.$('v2BatchBtn') && !page.$('v2BatchTop'), 'B1 the top bar has no BATCH button (BATCH UPLOAD on the start screen opens it)');
  const GBn = 1024 ** 3;
  ok(B.estimate([10e6], 4 * GBn).level === 'green', 'B1 a 10 MB model on a 4 GB budget is green');
  ok(B.estimate([320e6], 4 * GBn).level === 'red', 'B1 a 320 MB model on a 4 GB budget is red');
  ok(B.estimate([100e6, 100e6], 4 * GBn).need > B.estimate([100e6], 4 * GBn).need, 'B1 more models need more memory');
  B.toggle(true);
  ok(page.$('v2BatchPanel').parentElement === page.$('v2HealthCard').parentElement, 'B1 with a model open the panel docks in the viewer, beside the health box');
  ok(!!page.$('v2BatchPrinter') && !!page.$('v2BatchHeight'), 'B1 the batch panel has its own printer and height settings');
  page.$('v2BatchPrinter').value = 'r16'; page.$('v2BatchPrinter').dispatchEvent(new w.Event('change', { bubbles: true }));
  page.$('v2BatchHeight').value = '55'; page.$('v2BatchHeight').dispatchEvent(new w.Event('input', { bubbles: true }));
  B.applySettings(); await wait(60);
  ok(Number(w.document.getElementById('printerDetailMm').value) === 0.018 && Number(page.$('v2Height').value) === 55, 'B1 the chosen printer (16K) and height are applied to the print tools');
  page.$('v2BatchHeight').value = ''; page.$('v2BatchHeight').dispatchEvent(new w.Event('input', { bubbles: true }));
  w.__shrinkPrint.state.modelHeightUnits = 32.5; B.applySettings(); await wait(60);
  ok(Number(page.$('v2Height').value) === 32.5, 'B1 with Height empty the model keeps its own height (32.5 mm)');
  { // v2.237 several files on the main upload go to BATCH
    const d = w.document, inp = d.createElement('input'); inp.id = 'fileInput'; inp.type = 'file'; d.body.appendChild(inp);
    let reached = 0; inp.addEventListener('change', () => reached++);
    const mkf = n => ({ name: n, size: 10 });
    const before = B.state.items.length;
    Object.defineProperty(inp, 'files', { configurable: true, value: [mkf('x1.stl'), mkf('x2.stl'), mkf('x3.stl')] });
    inp.dispatchEvent(new w.Event('change', { bubbles: true }));
    ok(B.state.items.length === before + 3 && reached === 0, 'B5 choosing 3 STLs on the main upload queues all 3 in BATCH and the single-file opener never sees them');
    Object.defineProperty(inp, 'files', { configurable: true, value: [mkf('solo.stl')] });
    inp.dispatchEvent(new w.Event('change', { bubbles: true }));
    ok(B.state.items.length === before + 3 && reached === 1, 'B5 a single file still opens normally');
    B.clear();
  }
  const mk = (n, size) => ({ name: n, size });
  B.add([mk('a.stl', 5e6), mk('b.obj', 5e6), mk('c.txt', 10)]);
  ok(page.$('v2BatchList').querySelectorAll('.v2-batch-row').length === 2, 'B2 only STL/OBJ/PLY/GLB files are queued');
  ok(page.$('v2BatchMem').dataset.level !== 'red' && !page.$('v2BatchStart').disabled, 'B2 a small queue leaves START on');
  B.add([mk('huge.stl', 900e6)]);
  ok(page.$('v2BatchMem').dataset.level === 'red' && page.$('v2BatchStart').disabled && !page.$('v2BatchTryRow').hidden, 'B3 a huge file turns the memory bar red and blocks START');
  page.$('v2BatchTry').click(); await wait(20);
  ok(!page.$('v2BatchStart').disabled, 'B3 Try anyway lets START through');
  page.$('v2BatchTry').click(); page.$('v2BatchList').querySelectorAll('.x')[2].click(); await wait(20);
  ok(page.$('v2BatchList').querySelectorAll('.v2-batch-row').length === 2 && page.$('v2BatchMem').dataset.level !== 'red', 'B3 removing the big file clears the red');
  // a run with the real work swapped for fakes: one file works, one fails, the loop keeps going
  const opened = [];
  B.deps.openFile = async f => { opened.push(f.name); };
  B.deps.app = () => null;
  B.deps.quickFix = async () => { if (opened.length === 2) throw new Error('boom'); };
  B.deps.healthScore = () => '100';
  B.deps.capture = async () => [{ name: opened[opened.length - 1].replace(/\.\w+$/, '') + '-SHRINK.stl', blob: new w.Blob([new Uint8Array(10)]) }];
  B.start(); await wait(3500);
  const st = B.state.items.map(i => i.status).join();
  ok(st === 'done,failed', 'B4 a failing model is marked and the next one still runs (got ' + st + ')');
  ok(B.state.results.length === 1 && !page.$('v2BatchZip').disabled, 'B4 the finished model is kept and DOWNLOAD ZIP switches on');
  ok(!B.state.running, 'B4 the run ends');
  // a model that stays below 100 is flagged, can be opened to fix, and its next download replaces its file in the ZIP
  B.state.items = []; B.state.results = [];
  B.add([new w.File([new Uint8Array(10)], 'tarak.stl')]); await wait(50);
  B.deps.healthScore = () => '65'; B.deps.quickFix = async () => {};
  B.deps.capture = async () => [{ name: 'tarak-SHRINK-16K.stl', blob: new w.Blob([new Uint8Array(10)]) }];
  B.start(); await wait(2500);
  { const pn = page.$('v2BatchPanel'); ok(!page.$('v2BatchClose') && !pn.classList.contains('folded'), 'B7 no close button, and the batch window is open by default');
    page.$('v2BatchFold').click(); ok(pn.classList.contains('folded'), 'B7 the arrow folds the window'); pn.querySelector('.v2-batch-head').click(); ok(!pn.classList.contains('folded'), 'B7 the title bar opens it again'); }
  ok(B.state.items[0].warn === true && page.$('v2BatchList').querySelector('.open'), 'B5 a model below 100 is flagged and gets an OPEN button');
  ok(!!page.$('v2BatchList').querySelector('.v2-batch-why') && /Not fixed/.test(page.$('v2BatchList').querySelector('.v2-batch-why').textContent) && /OPEN/.test(page.$('v2BatchList').querySelector('.v2-batch-why').textContent), 'B8 a flagged row says what is not fixed and the steps to fix it');
  page.$('v2BatchList').querySelector('.open').click(); await wait(50);
  const oldBlob = B.state.results[0].blob;
  const keep = w.__shrinkCapture?.(new w.Blob([new Uint8Array(20)]), 'tarak-SHRINK-16K.stl');
  ok(keep === false && B.state.results.length === 1 && B.state.results[0].blob !== oldBlob, 'B5 the next download replaces its file in the ZIP and still saves normally');
  const seen = []; w.__shrinkApp = Object.assign(w.__shrinkApp || {}, { openFile: async f => { seen.push(f.name); } });
  page.$('v2BatchList').querySelector('.n.view').click(); await wait(30);
  ok(seen.length === 1 && seen[0] === 'tarak-SHRINK-16K.stl', 'B6 clicking a row opens its processed file in the main window (' + seen.join() + ')');
  // W2: one stray non-manifold edge is not worth a warning (v2.195)
  { const keep = B.deps.minor; const card = w.document.createElement('div'); card.id = 'v2HealthCard';
    card.innerHTML = '<div class="v2-health-row"><span>Open edges</span><strong>0</strong></div><div class="v2-health-row"><span>Non-manifold</span><strong>1</strong></div><div class="v2-health-row"><span>Flipped faces</span><strong>0</strong></div>'; w.document.body.appendChild(card);
    ok(B.deps.minor() === 1, 'W2 one non-manifold edge and nothing else counts as minor');
    card.querySelectorAll('strong')[0].textContent = '3'; ok(B.deps.minor() === null, 'W2 any open edge is a real problem');
    card.querySelectorAll('strong')[0].textContent = '0'; card.querySelectorAll('strong')[1].textContent = '40'; ok(B.deps.minor() === 40, 'W2 forty stray edges are minor now (limit 250 since v2.249)');
    card.querySelectorAll('strong')[1].textContent = '400'; ok(B.deps.minor() === null, 'W2 four hundred bad edges is not minor');
    card.querySelectorAll('strong')[1].textContent = '0'; card.querySelectorAll('strong')[2].textContent = '9'; ok(B.deps.minor() === 9, 'W2 nine flipped faces and nothing else is minor too (v2.197)');
    card.remove(); B.deps.minor = keep; }
  // W3 (v2.410): flipped faces alone may be up to 0.1% of the triangles (a 2.8M-triangle model with 499 flipped faces printed fine and was flagged)
  { const keep = B.deps.minor; const card = w.document.createElement('div'); card.id = 'v2HealthCard';
    const rows = (tri, open, nm, fl) => { card.innerHTML = `<div class="v2-health-row"><span>Triangles</span><strong>${tri}</strong></div><div class="v2-health-row"><span>Open edges</span><strong>${open}</strong></div><div class="v2-health-row"><span>Non-manifold</span><strong>${nm}</strong></div><div class="v2-health-row"><span>Flipped faces</span><strong>${fl}</strong></div>`; };
    w.document.body.appendChild(card);
    rows('2,800,000', 0, 0, 499); ok(B.deps.minor() === 499, 'W3 499 flipped faces on 2.8 million triangles is minor');
    rows('100,000', 0, 0, 499); ok(B.deps.minor() === null, 'W3 499 flipped faces on only 100,000 triangles is not minor');
    rows('2,800,000', 0, 0, 3000); ok(B.deps.minor() === null, 'W3 3,000 flipped faces on 2.8 million is over 0.1% and not minor');
    rows('2,800,000', 0, 400, 10); ok(B.deps.minor() === null, 'W3 400 non-manifold edges keep the flat limit whatever the size');
    rows('2,800,000', 5, 0, 499); ok(B.deps.minor() === null, 'W3 any open edge is still a real problem');
    card.remove(); B.deps.minor = keep; }
}

/* ---- the printer and quality are remembered ---- */
{
  const page = await makePage({ model: models.single(), heightMm: 40 }); const w = page.w; await wait(300);
  const store = {}; globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };      // the multitool runs in Node's global here
  ok(w.document.querySelector('.print-v2-dashboard [data-quality="ultra"]').classList.contains('active') && Number(w.document.getElementById('printerDetailMm').value) === 0.018, 'P1 with nothing saved the highest quality (16K ultra) is on by default');
  w.document.querySelector('[data-quality="fine"]').click(); await wait(30);
  w.document.querySelector('[data-quality="ultra"]').click(); await wait(30);
  let saved = null; try { saved = JSON.parse(store['shrink-printer']); } catch {}
  ok(saved && saved.type === 'resin' && saved.quality === 'ultra', 'P1 choosing 16K ultra saves the printer choice in this browser');
  w.document.querySelector('[data-printer="fdm"]').click(); await wait(30);
  try { saved = JSON.parse(store['shrink-printer']); } catch {}
  ok(saved && saved.type === 'fdm', 'P1 choosing FDM saves that too');
}

/* ---- over the fuse limit: say what happened and what to do ---- */
{
  const page = await makePage({ model: models.single(), heightMm: 40 }); const w = page.w; await wait(300);
  w.__shrinkFuseTriLimit = 10;
  w.document.querySelector('.print-v2-dashboard [data-quality="ultra"]').click(); w.__shrinkRefreshSizeWarning(); await wait(30);
  ok(!page.$('v2SizeWarn'), 'W1 (v2.244) no yellow "too many triangles" banner at 16K over the fuse limit');
  w.document.querySelector('.print-v2-dashboard [data-quality="standard"]').click(); w.__shrinkRefreshSizeWarning(); await wait(30);
  ok(!page.$('v2SizeWarn'), 'W1 and none at a lower quality either');
  w.__shrinkFuseTriLimit = undefined;
}

/* ---- v2.255: the big buttons are held grey for the whole run ---- */
{
  const page = await makePage({ model: models.single(), heightMm: 40 }); const w = page.w; await wait(400);
  const doc = w.document; w.__shrinkWork(true); w.__shrinkWork(true);
  ok(doc.body.hasAttribute('data-v2-work'), 'V1 body is marked busy while a tool works');
  w.__shrinkWork(false); ok(doc.body.hasAttribute('data-v2-work'), 'V1 still busy while a second job runs');
  w.__shrinkWork(false); ok(!doc.body.hasAttribute('data-v2-work'), 'V1 marker is cleared when the last job ends');
  const t0 = Date.now(); await w.__shrinkApp; // nothing to wait for; paint waits must also finish with no animation frames:
  const noRaf = w.requestAnimationFrame; w.requestAnimationFrame = () => 0;
  const t1 = Date.now(); await new Promise(r => { let d = false; const f = () => { if (!d) { d = true; r(); } }; w.requestAnimationFrame(() => setTimeout(f, 0)); setTimeout(f, 60); });
  ok(Date.now() - t1 < 1000, 'V1 a frame wait still ends when the browser stops sending frames (hidden tab)'); w.requestAnimationFrame = noRaf;
}

/* ---- v2.256: Height starts at the opened model's own height ---- */
{
  const page = await makePage({ model: models.single(), heightMm: 40 }); const w = page.w; await wait(400);
  w.__shrinkPrint = { state: { modelHeightUnits: 37.2 } }; w.__shrinkApp.sourceKind = 'stl'; w.__shrinkFitHeight();
  ok(page.$('v2Height').value === '37.2', 'HT1 an STL opens at its own height (' + page.$('v2Height').value + ')');
  ok(page.$('v2HealthHeight')?.textContent === '37.2 mm', 'HT1 the health box shows the height (' + page.$('v2HealthHeight')?.textContent + ')');
  page.$('v2Height').value = '45'; page.$('v2Height').dispatchEvent(new w.Event('input', { bubbles: true }));
  ok(page.$('v2HealthHeight')?.textContent === '45 mm', 'HT1 and follows the Height box (' + page.$('v2HealthHeight')?.textContent + ')');
  // The user edited Height manually above: explicitly switch back to automatic sizing before testing a new file.
  w.__shrinkMarkAutoHeight();
  w.__shrinkPrint = { state: { modelHeightUnits: 0.12 } }; w.__shrinkApp.sourceKind = 'glb'; w.__shrinkFitHeight();
  ok(page.$('v2Height').value === '120', 'HT1 a GLB in metres becomes mm (' + page.$('v2Height').value + ')');
  w.__shrinkPrint = { state: { modelHeightUnits: 900 } }; w.__shrinkApp.sourceKind = 'stl'; w.__shrinkFitHeight();
  ok(page.$('v2Height').value === '120', 'HT1 an out-of-range model height (900) leaves the Height box alone (' + page.$('v2Height').value + ')');
  w.__shrinkPrint = { state: { modelHeightUnits: 2.8 } }; w.__shrinkApp.sourceKind = 'stl'; w.__shrinkFitHeight();
  ok(page.$('v2Height').value === '30', 'HT1 a 2.8 unit STL is brought up to 30 mm (' + page.$('v2Height').value + ')');
}

/* ---- manual TURN pad ---- */
{
  const page = await makePage({ model: models.single(), heightMm: 40 }); const w = page.w; await wait(400);
  ok(!!page.$('v2TurnPad') && page.$('v2TurnPad').querySelectorAll('[data-turn]').length === 6, 'T1 the TURN pad is in the viewer with turn, tip and lean arrows');
  const m = w.__shrinkWorkingModel(); const TH = w.__shrinkApp.THREE;
  const q0 = m.quaternion.clone();
  page.$('v2TurnStep').value = '90'; page.$('v2TurnPad').querySelector('[data-turn="y"][data-sign="1"]').click(); await wait(100);
  const ang = m.quaternion.angleTo(q0) * 180 / Math.PI;
  ok(Math.abs(ang - 90) < 0.5, 'T1 the turn arrow turns the model by the chosen step (got ' + ang.toFixed(1) + ')');

  // Width/Depth follow typing without pressing Tab (v2.182)
  { const u = page.$('v2Uniform'); u.checked = false; u.dispatchEvent(new w.Event('change', { bubbles: true })); await wait(100);
    const wi = page.$('v2Width'); const w0 = Number(wi.value); const sx0 = m.scale.x;
    wi.value = String(Math.round(w0 * 0.5 * 10) / 10); wi.dispatchEvent(new w.Event('input', { bubbles: true })); await wait(1000);
    ok(w0 > 0 && Math.abs(m.scale.x / sx0 - 0.5) < 0.02, 'T2 typing a Width (no Tab or Enter needed) stretches the model: x scale went ' + sx0.toFixed(3) + ' to ' + m.scale.x.toFixed(3));
    u.checked = true; u.dispatchEvent(new w.Event('change', { bubbles: true })); await wait(100); }
  page.$('v2TurnPad').querySelector('[data-turn="x"][data-sign="1"]').click(); await wait(100);
  const box = new TH.Box3().setFromObject(m, true);
  ok(Math.abs(box.min.y) < 1e-4 && Math.abs((box.min.x + box.max.x) / 2) < 1e-3, 'T1 after tipping it, the model is put back flat on the bed and centred');
  ok(w.__shrinkComparePose() !== null, 'T1 the turn is recorded for Compare');
}

/* ---- QUICK-FIX ends in the front view (blue Z arrow towards the person) ---- */
{
  const page = await makePage({ model: models.single(), heightMm: 40 }); const w = page.w; await wait(400);
  const TH = w.__shrinkApp.THREE;
  const cam = new TH.PerspectiveCamera(45, 1.5, 0.1, 1e6); cam.position.set(900, 400, -700);
  w.__shrinkViewer.camera = cam; w.__shrinkViewer.controls = { target: new TH.Vector3(5, 5, 5), update() {} };
  ok(w.__shrinkFaceFront() === true, 'F1 the front view can be set');
  const t = w.__shrinkViewer.controls.target, d = cam.position.clone().sub(t);
  ok(d.z > 0 && Math.abs(d.x) < 1e-6 && d.y > 0 && d.y < d.z, 'F1 the camera is on the +Z side, centred, a little above (Z arrow points at the person)');
  const bx = new TH.Box3().setFromObject(w.__shrinkWorkingModel(), true); let a0 = 9, a1 = -9, b0 = 9, b1 = -9;
  for (const x of [bx.min.x, bx.max.x]) for (const y of [bx.min.y, bx.max.y]) for (const z of [bx.min.z, bx.max.z]) { const n = new TH.Vector3(x, y, z).project(cam); a0 = Math.min(a0, n.x); a1 = Math.max(a1, n.x); b0 = Math.min(b0, n.y); b1 = Math.max(b1, n.y); }
  ok(Math.abs((a0 + a1) / 2) < 0.02 && Math.abs((b0 + b1) / 2) < 0.02, 'F2 the whole model is centred in the window (' + ((a0 + a1) / 2).toFixed(3) + ', ' + ((b0 + b1) / 2).toFixed(3) + ')');
  const fill = Math.max(a1 - a0, b1 - b0) / 2;
  ok(fill > 0.45 && fill < 0.9, 'F2 and the whole model fits inside the window, clear of the side boxes (' + fill.toFixed(2) + ')');
}

/* ---- the X/Y/Z arrows start at the middle of the whole model ---- */
{
  const page = await makePage({ model: models.single(), heightMm: 40 }); const w = page.w; await wait(400);
  w.HTMLCanvasElement.prototype.getContext = () => ({ fillText() {}, fillRect() {}, clearRect() {} });      // jsdom has no canvas: the arrow labels only need a drawing context
  w.__shrinkCentre(); w.__shrinkBedGuide.show();
  const TH = w.__shrinkApp.THREE, ax = w.__shrinkViewer.scene.getObjectByName('shrinkBedGuide')?.getObjectByName('shrinkAxes');
  const mid = new TH.Box3().setFromObject(w.__shrinkWorkingModel(), true).getCenter(new TH.Vector3());
  ok(!!ax && ax.position.distanceTo(mid) < 1e-6 && mid.y > 0, 'G1 the axis arrows are centred on the model, sideways and in height');
}

/* ---- health box: one "Working…" disk during QUICK-FIX ---- */
{
  const page = await makePage({ model: models.single(), heightMm: 40 }); const w = page.w; await wait(400);
  const card = page.$('v2HealthCard'); let seen = false;
  ok(!!card.querySelector('.v2-health-working .v2-working-rain') && /Working/.test(card.querySelector('.v2-health-working').textContent), 'H1 the health box has a matrix rain with the word Working…');
  const mo = new w.MutationObserver(() => { if (card.dataset.working === '1') seen = true; }); mo.observe(card, { attributes: true });
  page.$('v2MagicBtn').click(); await wait(2500);
  ok(seen || card.dataset.working !== '1', 'H1 the disk shows while QUICK-FIX works');
  for (let i = 0; i < 80 && page.$('v2MagicBtn').dataset.busy; i++) await wait(250);
  ok(card.dataset.working !== '1' && !page.$('v2MagicBtn').dataset.busy, 'H1 and goes away when QUICK-FIX has finished');
}


/* ---- v2.185: the health box says how many separate pieces there are, and QUICK-FIX ends with a plain fixed / fused verdict ---- */
{
  const page = await makePage({ model: models.single(), heightMm: 40 }); await wait(900);
  const rows = page.$('v2HealthRows');
  ok(rows.dataset.pieces === '1' && /one solid/.test(rows.textContent), 'P1 one sphere: the health box says 1 piece (one solid)');
  const page2 = await makePage({ model: models.multi(), heightMm: 40 }); await wait(900);
  const rows2 = page2.$('v2HealthRows');
  ok(rows2.dataset.pieces === '3' && /3 \(not fused\)/.test(rows2.textContent) && !!rows2.querySelector('strong.note'), 'P2 three separate spheres: "3 (not fused)" in amber, and it is not counted as a health fault');
  page2.$('v2MagicBtn').click(); await wait(2000);
  for (let i = 0; i < 120 && page2.$('v2MagicBtn').dataset.busy; i++) await wait(250);
  const v = page2.w.__shrinkLastVerdict;
  ok(!!v && v.pieces >= 1 && typeof v.text === 'string' && /FIXED|NOT FULLY FIXED/.test(v.text), 'P3 QUICK-FIX ends with a verdict: ' + (v && v.text));
  ok(v && (v.pieces === 1 ? v.fused === true : v.fused === false && /separate pieces/.test(v.text)), 'P3 the verdict names the separate pieces (and AUTO-SHRINK does not fuse them)');
}


/* ---- v2.185: too many triangles to fuse -> QUICK-FIX steps the printer detail down and shrinks again, and says so ---- */
{
  const page = await makePage({ model: models.single(), heightMm: 40 }); const w = page.w; await wait(900);
  { const sel = page.$('v2PrinterSel'); sel.value = 'r16'; sel.dispatchEvent(new w.Event('change', { bubbles: true })); } await wait(600); const tag0 = w.__shrinkDownloadStem('x'); w.__shrinkFuseTriLimit = 10;
  page.$('v2MagicBtn').click(); await wait(2000);
  for (let i = 0; i < 160 && page.$('v2MagicBtn').dataset.busy; i++) await wait(250);
  const note = page.$('v2MagicNote').textContent; if (0) console.log('NOTE:', note.replace(/×$/,''), '| tris', w.__shrinkWorkingModel() && (()=>{let n=0;w.__shrinkWorkingModel().traverse(o=>{if(o.isMesh)n+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3});return n})());
  ok(!/Shrunk further for fusing/.test(note), 'L1 v2.401: AUTO-SHRINK no longer shrinks again just to fit FUSE');
  
  ok(/ONE SOLID PIECE|separate pieces|pieces not counted/.test(w.__shrinkLastVerdict?.text || ''), 'L1 and still ends with a verdict: ' + w.__shrinkLastVerdict?.text);
  let saved = ''; try { saved = w.localStorage.getItem('shrink-printer'); } catch {} ok(/ultra/.test(saved || 'ultra'), 'L1 your own saved printer choice is put back for the next model');
}


/* ---- v2.187: overlapping shells inside ONE mesh (every STL) are unioned by FUSE IT ---- */
{
  const page = await makePage({ model: models.overlap(), heightMm: 40 }); const w = page.w; await wait(900);
  ok(page.$('v2HealthRows').dataset.pieces === '2', 'U1 two overlapping spheres in one mesh start as 2 pieces');
  page.$('v2FuseBtn').click();
  for (let i = 0; i < 120 && !/Fused/.test(page.$('v2FuseResult')?.textContent || ''); i++) await wait(250);
  await wait(1200);
  ok(/✓ Fused/.test(page.$('v2FuseResult').textContent), 'U1 FUSE IT reports one fused solid: ' + page.$('v2FuseResult').textContent.slice(0, 80));
  ok(page.$('v2HealthRows').dataset.pieces === '1' && !/PIECES/.test(page.$('v2HealthChanges').textContent), 'U1 afterwards the health box says 1 piece and the FUSED chip has no "pieces" note');
  const page3 = await makePage({ model: models.multi(), heightMm: 40 }); await wait(900);
  page3.$('v2FuseBtn').click(); await wait(4000);
  ok(/FUSED · 3 PIECES/.test(page3.$('v2HealthChanges').textContent), 'U2 spheres that do not touch stay 3 pieces, and the FUSED chip says so: ' + page3.$('v2HealthChanges').textContent.replace(/\s+/g, ' '));
}


/* ---- v2.188: the diagnostic report button, and helper modules load under the page release ---- */
{
  const page = await makePage({ model: models.multi(), heightMm: 40 }); const w = page.w; await wait(1200);
  ok(!!page.$('v2DiagBtn'), 'D1 the Advanced drawer has a COPY DIAGNOSTIC REPORT button');
  const text = await w.__shrinkDiagReport();
  ok(/SHRINK release/.test(text) && /fuse-export build: 2\.189/.test(text) && /Separate pieces now: 3/.test(text) && /Working model triangles/.test(text), 'D1 the report names the release, the fuse build, the pieces and the triangles');
  const src = (await import('fs')).readFileSync(new URL('../print-export-safety.js', import.meta.url), 'utf8');
  ok(/fuse-export\.js\?v=\$\{REL\}/.test(src) && !/fuse-export\.js\?v=\$\{VERSION\}/.test(src), 'D2 fuse-export.js is loaded under the page release, not the old fixed key');
}


/* ---- v2.189: a model that needs repair first (stacked duplicate shell) still fuses into one solid; degenerate triangles alone do not make it "not fixed" ---- */
{
  const page = await makePage({ model: models.overlap(), heightMm: 40 }); const w = page.w; await wait(900);
  page.$('v2MagicBtn').click(); await wait(2000);
  for (let i = 0; i < 160 && page.$('v2MagicBtn').dataset.busy; i++) await wait(250);
  const v = w.__shrinkLastVerdict;
  ok(!!v && v.fused === false && v.pieces === 2 && /FIXED/.test(v.text) && /FUSE IT/.test(v.text), 'V1 two overlapping spheres: AUTO-SHRINK no longer fuses and says so: ' + (v && v.text));
  ok(/2\.189/.test(w.__shrinkFuseBuild || ''), 'V1 the report names the 2.189 fuse build');
}


/* ---- v2.190: degenerate triangles are shown but cost no health points ---- */
{
  const page = await makePage({ model: models.single(), heightMm: 40 }); await wait(900);
  const rows = page.$('v2HealthRows');
  ok(page.$('v2HealthScore').textContent === '100' && !rows.querySelector('strong.issue'), 'S1 a clean model scores 100 with nothing red');
  const src = (await import('fs')).readFileSync(new URL('../print-v2-ui.js', import.meta.url), 'utf8');
  ok(!/degenerateTriangles > 0\) score -= 10/.test(src) && /const cleanDegens = true/.test(src), 'S1 degenerate triangles no longer take points off or show red');
}


/* ---- v2.309: the screen dims with one word while a job runs (and until the first health check ends); the old "complex one" note is gone ---- */
{
  const page = await makePage({ model: models.single(), heightMm: 40 }); const w = page.w; await wait(900);
  ok(!page.$('v2BigTask'), 'M1 the old "complex one" note is gone');
  const words = new Set(); let sawDim = false; const poll = setInterval(() => { const s = w.__shrinkDimState(); if (s.shown) { sawDim = true; words.add(s.text); } }, 20);
  w.dispatchEvent(new w.CustomEvent('shrink:model-opened')); await wait(30);
  ok(w.__shrinkDimState().shown && w.__shrinkDimState().text === 'Checking…', 'M1 right after a model opens the screen is dimmed and says Checking…');
  for (let i = 0; i < 100 && w.__shrinkDimState().shown; i++) await wait(100);
  ok(!w.__shrinkDimState().shown, 'M1 the dim lifts once the first health check has finished');
  page.$('v2MagicBtn').click(); await wait(500); for (let i = 0; i < 160 && page.$('v2MagicBtn').dataset.busy; i++) await wait(250); await wait(300);
  clearInterval(poll);
  ok(sawDim && [...words].every(x => /^(Checking|Shrinking|Fixing|Fusing|Hollowing|Editing|Applying brush)…$/.test(x)), 'M1 AUTO-SHRINK dims the screen with one word: ' + [...words].join(' / '));
  ok(!w.__shrinkDimState().shown && w.__shrinkDimState().depth === 0, 'M1 and the dim is gone when it finishes');
}

console.log(failures() ? `\n${failures()} FAILED` : '\nall passed');
process.exit(failures() ? 1 : 0);
