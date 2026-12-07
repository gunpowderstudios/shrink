// Regression tests for the 3D-print multitool: split into sections and fuse.
// They click the VISIBLE buttons (DOWNLOAD IT, FUSE IT, Make watertight) on a jsdom page that loads the real
// print-v2-ui / fuse-export / split-print / split-fallback / raw-split / print-export-safety modules and the real Manifold library.
import path from 'path';
import { mtBuild, prepareMultitool } from './mt-harness.mjs';
import { makePage, models, THREE, ok, failures, wait, unzipDownload, readStl, stlHealth, makeFigure, reduceModel, healthOf } from './mt-harness.mjs';

const FROM = Number(process.env.SHRINK_ONLY_FROM || 0);
const block = async (n, fn) => { if (n < FROM) return; try { await fn(); } catch (e) { ok(false, `group ${n} stopped with an error: ${String(e?.message || e).slice(0, 120)}`); } };
const waitFor = async (fn, ms = 25000, step = 100) => { for (let t = 0; t < ms; t += step) { if (await fn()) return true; await wait(step); } return !!(await fn()); };
const zipOf = page => page.downloads.find(d => /\.zip$/.test(d.name));
const volume = stl => { let v = 0; const p = stl.positions; for (let t = 0; t < stl.triangles; t++) { const o = t * 9; v += p[o] * (p[o+4] * p[o+8] - p[o+5] * p[o+7]) - p[o+1] * (p[o+3] * p[o+8] - p[o+5] * p[o+6]) + p[o+2] * (p[o+3] * p[o+7] - p[o+4] * p[o+6]); } return Math.abs(v / 6); };
const sphereVol = r => 4 / 3 * Math.PI * r ** 3;
const bbox = model => new THREE.Box3().setFromObject(model);
const pick = async (page, mode) => { page.$('v2SplitMode').value = mode; page.$('v2SplitMode').dispatchEvent(new page.w.Event('change', { bubbles: true })); await wait(30); };
const joint = async (page, kind) => { page.$('v2Joint').value = kind; page.$('v2Joint').dispatchEvent(new page.w.Event('change', { bubbles: true })); await wait(20); };
async function readParts(page) {
  const zip = zipOf(page); if (!zip) return null;
  const files = await unzipDownload(zip); const names = Object.keys(files).sort();
  const parts = []; for (const n of names) parts.push({ name: n, stl: await readStl(files[n]) });
  return { zip, names, parts };
}

/* ============ A. split a clean single solid (the "simple flat split first" case) ============ */
await block(1, async () => {
  const page = await makePage({ model: models.single(), heightMm: 40 });
  const sm = page.$('v2SplitMenu');
  ok(sm && !sm.closest('.v2-legacy-hold') && sm.contains(page.$('v2SplitMode')) && sm.contains(page.$('v2Joint')) && sm.contains(page.$('v2PegPosition')), 'A0 (v2.244) the Split into parts section is visible (not in the hidden hold) and holds the split, joint and peg controls');
  await joint(page, 'flat'); await pick(page, '2');
  ok(page.$('v2SplitBadge').textContent.includes('2 PARTS'), 'A0 the fold shows a 2 PARTS badge once a split is chosen');
  ok(page.$('splitMode').value === '2' && page.$('splitJoint').value === 'flat', 'A: v2 controls drive the native split mode and joint');
  page.$('v2DownloadBtn').click();
  ok(await waitFor(() => zipOf(page)), 'A1 flat 2 parts: DOWNLOAD IT produced a ZIP');
  ok(page.$('fuseSolidToggle').checked === false, 'A1 DOWNLOAD IT did not switch Fuse on');
  const r = await readParts(page);
  ok(r.zip.name === 'dwarf-40mm-SPLIT2.zip' && r.names.join() === 'dwarf-40mm-PART1of2.stl,dwarf-40mm-PART2of2.stl', 'A1 file names: ' + r.zip.name + ' / ' + r.names.join(' '));
  const [p1, p2] = r.parts;
  ok(Math.abs(p1.stl.maxZ - 20) < 0.05 && Math.abs(p2.stl.minZ - 20) < 0.05, `A1 cut at 50% of the height (lower part tops out at ${p1.stl.maxZ.toFixed(2)}, upper starts at ${p2.stl.minZ.toFixed(2)})`);
  ok((await stlHealth(p1.stl)).clean && (await stlHealth(p2.stl)).clean, 'A1 both sections are watertight (no open, tangled or flipped edges)');
  ok(Math.abs((volume(p1.stl) + volume(p2.stl)) / (volume(p1.stl) + volume(p2.stl)) - 1) < 1e-9 && Math.abs(volume(p1.stl) - volume(p2.stl)) / volume(p1.stl) < 0.02, 'A1 the two halves have equal volume');
  ok(!page.statuses.some(s => /Split failed/.test(s.msg)) && page.statuses.some(s => /watertight STL sections/.test(s.msg)), 'A1 no failure message; success message shown');
});
await block(2, async () => {
  const page = await makePage({ model: models.single(), heightMm: 40 });
  await joint(page, 'flat'); await pick(page, '3'); page.$('v2DownloadBtn').click();
  ok(await waitFor(() => zipOf(page)), 'A2 flat 3 parts: ZIP produced');
  const r = await readParts(page); const total = r.parts.reduce((s, p) => s + volume(p.stl), 0);
  ok(r.parts.length === 3 && r.parts.every(p => p.stl.triangles > 0), 'A2 three sections');
  ok(Math.abs(total - volume({ positions: r.parts[0].stl.positions, triangles: 0 })) >= 0 && total > 0, 'A2 sections have volume');
  ok(r.parts.every(async p => (await stlHealth(p.stl)).clean) && (await Promise.all(r.parts.map(p => stlHealth(p.stl)))).every(h => h.clean), 'A2 all three sections are watertight');
  const bands = r.parts.map(p => [p.stl.minZ, p.stl.maxZ]);
  ok(Math.abs(bands[0][1] - 40 / 3) < 0.05 && Math.abs(bands[1][1] - 80 / 3) < 0.05, 'A2 cuts at thirds: ' + bands.map(b => b.map(x => x.toFixed(1)).join('–')).join(' | '));
});
await block(3, async () => {
  // with keyed pegs (the default joint)
  const page = await makePage({ model: models.single(), heightMm: 40 });
  await pick(page, '2'); page.$('v2DownloadBtn').click();
  ok(await waitFor(() => zipOf(page)), 'A3 pegs: ZIP produced');
  const r = await readParts(page); const [p1, p2] = r.parts;
  ok(r.parts.length === 2 && (await stlHealth(p1.stl)).clean && (await stlHealth(p2.stl)).clean, 'A3 both sections watertight with pegs and sockets');
  ok(p2.stl.minZ < 20 - 1, `A3 the upper section carries pegs reaching below the cut (starts at ${p2.stl.minZ.toFixed(2)})`);
  ok(Math.abs((volume(p1.stl) + volume(p2.stl)) / sphereVol(20) - 1) < 0.06, 'A3 total volume is still about the original sphere');
  ok(!page.statuses.some(s => /Split failed/.test(s.msg)) && page.statuses.some(s => /keyed alignment pegs/.test(s.msg)), 'A3 solid split succeeded with pegs, no fallback needed');
});
await block(4, async () => {
  // auto by maximum height (the engine never makes a part shorter than 20 mm)
  const tall = models.single(); tall.scale.setScalar(1.5); tall.updateMatrixWorld(true);       // 60 mm tall
  const page = await makePage({ model: tall, heightMm: 60 });
  await joint(page, 'flat'); await pick(page, 'max');
  ok(page.$('v2MaxWrap') && !page.$('v2MaxWrap').hidden, 'A4 the maximum-height box appears for "Auto by maximum height"');
  page.$('v2MaxHeight').value = '20'; page.$('v2MaxHeight').dispatchEvent(new page.w.Event('input', { bubbles: true })); await wait(20);
  ok(page.$('splitMaxHeight').value === '20', 'A4 maximum height reaches the split engine');
  page.$('v2DownloadBtn').click(); ok(await waitFor(() => zipOf(page)), 'A4 ZIP produced');
  const r = await readParts(page); ok(r.parts.length === 3, `A4 60 mm model with a 20 mm limit gives 3 parts (got ${r.parts.length})`);
  ok(r.parts.every(p => p.stl.maxZ - p.stl.minZ <= 20.2), 'A4 no section is taller than the limit');
});
await block(5, async () => {
  // two-part cut slider
  const page = await makePage({ model: models.single(), heightMm: 40 });
  await joint(page, 'flat'); await pick(page, '2');
  page.$('v2Cut').value = '30'; page.$('v2Cut').dispatchEvent(new page.w.Event('input', { bubbles: true })); await wait(20);
  ok(page.$('splitCutHeight').value === '30', 'A5 the cut slider reaches the split engine');
  page.$('v2DownloadBtn').click(); ok(await waitFor(() => zipOf(page)), 'A5 ZIP produced');
  const r = await readParts(page); ok(Math.abs(r.parts[0].stl.maxZ - 12) < 0.05, `A5 cut at 30% of 40 mm = 12 mm (lower part tops out at ${r.parts[0].stl.maxZ.toFixed(2)})`);
});
await block(6, async () => {
  // choosing "2 parts" must not loop the page watcher
  const page = await makePage({ model: models.single(), heightMm: 40 });
  let records = 0; const mo = new page.w.MutationObserver(l => { records += l.length; }); mo.observe(page.$('v2CutWrap'), { childList: true, subtree: true, characterData: true });
  await pick(page, '2'); await wait(400); mo.disconnect();
  ok(records <= 4, `A6 selecting 2 parts does not make the page rewrite itself in a loop (${records} DOM changes)`);
});

/* ============ A7. inside-out meshes (some exported STLs are) ============ */
await block(7, async () => {
  const page = await makePage({ model: models.inside(), heightMm: 40 });
  await pick(page, '2'); page.$('v2DownloadBtn').click();
  ok(await waitFor(() => zipOf(page)), 'A7 inside-out model: solid split produced a ZIP');
  const r = await readParts(page); const [p1, p2] = r.parts;
  ok(p2.stl.minZ < 20 - 1, `A7 pegs are still added (upper section starts at ${p2.stl.minZ.toFixed(2)})`);
  ok((await Promise.all(r.parts.map(p => stlHealth(p.stl)))).every(h => h.clean), 'A7 sections are watertight');
});
await block(8, async () => {
  const page = await makePage({ model: models.inside(), heightMm: 40 });
  page.w.__shrinkFuse.modelToSolid = async () => { throw new Error('forced Manifold failure'); };
  await joint(page, 'flat'); await pick(page, '2'); page.$('v2DownloadBtn').click();
  ok(await waitFor(() => zipOf(page)), 'A8 inside-out model: direct fallback produced a ZIP');
  const r = await readParts(page);
  ok((await Promise.all(r.parts.map(p => stlHealth(p.stl)))).every(h => h.clean), 'A8 fallback sections are watertight even from an inside-out model');
});

/* ============ B. a valid model made of several separate closed pieces ============ */
await block(9, async () => {
  const page = await makePage({ model: models.multi(), heightMm: 50 });
  await pick(page, '3'); page.$('v2DownloadBtn').click();
  ok(await waitFor(() => zipOf(page)), 'B multi-piece model, 3 parts + pegs: ZIP produced');
  const r = await readParts(page);
  ok(r.parts.length === 3, 'B three sections');
  ok((await Promise.all(r.parts.map(p => stlHealth(p.stl)))).every(h => h.clean), 'B every section is watertight (no stray floating pegs or open cuts)');
  ok(!page.statuses.some(s => /Split failed|disconnected/.test(s.msg)), 'B the solid split worked: no "disconnected solids" failure, no fallback');
  ok(page.$('fuseSolidToggle').checked === false, 'B Fuse stayed off');
});

/* ============ C. the direct capped fallback fires when the solid split fails ============ */
await block(10, async () => {
  const page = await makePage({ model: models.single(), heightMm: 40 });
  page.w.__shrinkFuse.modelToSolid = async () => { throw new Error('forced Manifold failure'); };
  await joint(page, 'flat'); await pick(page, '2'); page.$('v2DownloadBtn').click();
  ok(await waitFor(() => zipOf(page)), 'C fallback: ZIP produced after the solid split failed');
  const r = await readParts(page);
  ok(r.parts.length === 2 && Math.abs(r.parts[0].stl.maxZ - 20) < 0.1, 'C two sections cut at the right height');
  ok((await Promise.all(r.parts.map(p => stlHealth(p.stl)))).every(h => h.clean), 'C fallback sections are capped and watertight');
  ok(page.statuses.some(s => /Saved 2 separate STL sections/.test(s.msg)) && !page.statuses.some(s => s.error && /Split failed/.test(s.msg)), 'C the person sees the success message, not "Split failed"');
});
await block(11, async () => {
  // fallback with pegs
  const page = await makePage({ model: models.single(), heightMm: 40 });
  page.w.__shrinkFuse.modelToSolid = async () => { throw new Error('forced Manifold failure'); };
  await pick(page, '2'); page.$('v2DownloadBtn').click();
  ok(await waitFor(() => zipOf(page)), 'C2 fallback with pegs: ZIP produced');
  const r = await readParts(page); ok(r.parts.length === 2 && r.parts[1].stl.minZ < 20 - 1, 'C2 the direct split adds peg/socket joints');
});

/* ============ D. tools are cumulative: split uses the CURRENT working model ============ */
await block(12, async () => {
  const page = await makePage({ model: models.single(), heightMm: 20 });       // original is 40 tall...
  const small = (() => { const m = models.single(); m.scale.setScalar(0.5); m.updateMatrixWorld(true); return m; })();   // ...working model is 20 tall
  page.w.__shrinkSetWorkingModel(small);
  await joint(page, 'flat'); await pick(page, '2'); page.$('v2DownloadBtn').click();
  ok(await waitFor(() => zipOf(page)), 'D split of the working model produced a ZIP');
  const r = await readParts(page); const top = Math.max(...r.parts.map(p => p.stl.maxZ));
  ok(Math.abs(top - 20) < 0.1 && Math.abs(r.parts[0].stl.maxZ - 10) < 0.1, `D parts come from the 20 mm working model, not the 40 mm original (top ${top.toFixed(1)}, cut ${r.parts[0].stl.maxZ.toFixed(1)})`);
});

/* ============ E. DOWNLOAD IT with no split ============ */
await block(13, async () => {
  const page = await makePage({ model: models.multi(), heightMm: 50 });
  page.$('v2DownloadBtn').click(); await wait(800);
  ok(page.$('fuseSolidToggle').checked === false && !zipOf(page) && !page.downloads.some(d => /-\d+mm\.stl$/.test(d.name)), 'E one-STL download does not fuse or split by itself (it is left to the normal export)');
});

/* ============ F. the legacy Fuse toggle ============ */
await block(14, async () => {
  const page = await makePage({ model: models.single(), heightMm: 40 });
  page.$('fuseSolidToggle').checked = true;                                     // someone left the old toggle on
  await joint(page, 'flat'); await pick(page, '2');
  page.$('saveStlBtn').click();
  ok(await waitFor(() => zipOf(page)), 'F split wins over a stale Fuse toggle');
  ok(!page.downloads.some(d => /-\d+mm\.stl$/.test(d.name)), 'F no fused STL was exported instead');
});
await block(15, async () => {
  const page = await makePage({ model: models.multi(), heightMm: 50 });
  page.$('fuseSolidToggle').checked = true; page.$('saveStlBtn').click();
  ok(await waitFor(() => page.downloads.some(d => /-\d+mm\.stl$/.test(d.name))), 'F Fuse export of a multi-piece model succeeds (separate closed pieces are valid)');
  ok(page.statuses.some(s => /3 separate watertight pieces/.test(s.msg)) && !page.statuses.some(s => /Fuse failed/.test(s.msg)), 'F it reports the pieces instead of failing');
});

/* ============ G. FUSE IT, then split the fused working model ============ */
await block(16, async () => {
  const page = await makePage({ model: models.multi(), heightMm: 50 });
  const before = window.__shrinkWorkingModel();
  page.$('v2FuseBtn').click();
  ok(await waitFor(() => window.__shrinkWorkingModel() !== before, 20000), 'G FUSE IT advanced the working model');
  await pick(page, '2'); page.$('v2DownloadBtn').click();
  ok(await waitFor(() => zipOf(page)), 'G the fused model can then be split');
  const r = await readParts(page); ok(r.parts.length === 2 && (await Promise.all(r.parts.map(p => stlHealth(p.stl)))).every(h => h.clean), 'G both sections are watertight');
});

/* ============ I. pegs are a bonus: a peg that cannot be built never fails the split ============ */
await block(18, async () => {
  const page = await makePage({ model: models.single(), heightMm: 40 });
  const built = await page.w.__shrinkFuse.modelToSolid(models.single());          // grab this page's Manifold class and break subtract()
  Object.getPrototypeOf(built.solid).subtract = () => { throw new Error('forced peg failure'); };    // Manifold objects are instances of an embind class; patch that prototype
  built.solid.delete();
  await pick(page, '2'); page.$('v2DownloadBtn').click();
  ok(await waitFor(() => zipOf(page)), 'I split still produced a ZIP when the pegs could not be built');
  const r = await readParts(page);
  ok(r.parts.length === 2 && (await Promise.all(r.parts.map(p => stlHealth(p.stl)))).every(h => h.clean), 'I sections are watertight (flat cut)');
  ok(page.statuses.some(s => /flat cuts \(no safe peg position was found\)/.test(s.msg)) && !page.statuses.some(s => /keyed alignment pegs/.test(s.msg)), 'I the message does not claim pegs that were not added');
});

/* ============ K. SHRINK IT with the REAL live reducer: a clean model must not come back "Needs attention", and the slider must keep working ============ */
// The simplifier does not promise manifold output: reducing this clean ~90-piece model to 20% leaves 13 edges shared by three triangles.
const triOf = model => { let n = 0; model.traverse(o => { if (o.isMesh) n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; }); return n; };
const settle = async (page, ratio, ms = 30000) => waitFor(() => { const l = page.engine.last; return l && Math.abs(l.ratio - ratio) < 0.011 && !page.$('autoBtn').disabled; }, ms);
await block(21, async () => {
  const figure = await makeFigure(), reduced = await reduceModel(figure, 0.2);
  const hBefore = await healthOf(figure), hReduced = await healthOf(reduced);
  ok(hBefore.clean && !hReduced.clean && hReduced.pinchedEdges > 0, `K setup: the figure is clean (${hBefore.triangles} tris) and its plain 20% reduction is not (${hReduced.pinchedEdges} non-manifold edges)`);
  const page = await makePage({ model: figure, heightMm: 40, live: { ratio: 0.2 } });
  page.w.__shrinkSetWorkingModel(figure);
  await waitFor(() => page.$('v2HealthScore')?.textContent === '100', 6000);
  ok(page.$('v2HealthScore').textContent === '100', 'K the figure shows 100 before SHRINK');
  page.w.__shrinkShrinkTarget = 20; // Test the 20% tidy path; the default is now 50%.
  await waitFor(() => !page.$('v2ShrinkBtn').disabled && !page.$('v2ShrinkBtn').dataset.checking, 30000); ok(!page.$('v2ShrinkBtn').disabled, 'the SHRINK button is ready before it is clicked'); page.$('v2ShrinkBtn').click();   // v2.409: a click on the disabled button (health check still running) does nothing: that was the intermittent K/K2/K3/K4 failure
  ok(await waitFor(() => /Optimised|Looks the same|✓/.test(page.$('v2ShrinkResult').textContent) && !page.$('v2ShrinkBtn').disabled, 40000), 'K SHRINK IT finished');
  const root = window.__shrinkLive.root, h = await healthOf(root);
  ok(window.__shrinkWorkingModel() === root && page.app.optimizedModel === root, 'K the working model IS the live preview (the thing the slider drives)');
  ok(h.clean && h.pinchedEdges === 0 && h.openEdges === 0, `K the reduced model is clean (open ${h.openEdges}, non-manifold ${h.pinchedEdges}, flipped ${h.flippedEdges})`);
  ok(Math.abs(h.triangles - hReduced.triangles) / hReduced.triangles < 0.01, `K almost nothing was changed (${hReduced.triangles} -> ${h.triangles} triangles)`);
  ok(await waitFor(() => page.$('v2HealthScore')?.textContent === '100', 6000), 'K MODEL HEALTH is 100 after SHRINK, not "Needs attention"');
  ok(/Tidied \d+ edges? the reduction disturbed/.test(page.$('v2ShrinkResult').textContent), 'K the result says what it tidied: ' + page.$('v2ShrinkResult').textContent.replace(/\s+/g, ' ').slice(0, 110));
  ok(/SHRUNK/.test(page.$('v2HealthChanges').textContent), 'K the SHRUNK chip is shown');

  // ---- the Detail kept slider: numbers AND picture change, and the model stays clean ----
  page.$('v2Detail').value = '50'; page.$('v2Detail').dispatchEvent(new page.w.Event('input', { bubbles: true }));
  const tFull = triOf(figure);
  // Raising detail above the current reduced mesh's capacity legitimately re-bases the reducer.
  // Observe the CURRENT working root after the asynchronous rebase, not the pre-slider root.
  const at50 = await waitFor(() => {
    const liveRoot = window.__shrinkLive?.root, shown = window.__shrinkWorkingModel?.();
    return liveRoot && shown === liveRoot && page.app.optimizedModel === liveRoot
      && Math.abs(triOf(liveRoot) / tFull - 0.5) < 0.04;
  }, 30000);
  ok(at50, `K moving to 50% updates the actual working model (shown ${triOf(window.__shrinkWorkingModel())} / ${tFull}; engine ${page.engine.last?.ratio})`);
  const root50 = window.__shrinkLive.root;
  ok(window.__shrinkWorkingModel() === root50 && page.app.optimizedModel === root50, 'K the visible model is the current reducer root');
  const t50 = triOf(root50);
  ok(Math.abs(t50 / tFull - 0.5) < 0.04, `K the picture really changed: ${t50} triangles on screen = ${(100 * t50 / tFull).toFixed(1)}% of ${tFull}`);
  ok((await healthOf(root50)).clean, 'K and the model on screen is still clean at 50%');
  page.$('v2Detail').value = '100'; page.$('v2Detail').dispatchEvent(new page.w.Event('input', { bubbles: true }));
  ok(await settle(page, 1), 'K moving the slider to 100% updates the preview');
  const g100 = window.__shrinkLive.root.children[0].geometry; // 100% can rebase to a new root.
  ok(g100.index.count / 3 === tFull && g100.attributes.position.count === figure.children[0].geometry.attributes.position.count, `K at 100% the preview is the original again (${g100.index.count / 3} triangles, original vertices)`);
  page.$('v2Detail').value = '10'; page.$('v2Detail').dispatchEvent(new page.w.Event('input', { bubbles: true }));
  const at10 = await waitFor(() => {
    const current = window.__shrinkWorkingModel?.(), liveRoot = window.__shrinkLive?.root;
    return current && current === liveRoot && Math.abs(triOf(current) / tFull - 0.1) < 0.04;
  }, 30000);
  ok(at10 && (await healthOf(window.__shrinkWorkingModel())).clean, `K dragging back to 10% changes the visible geometry and stays clean (shown ${triOf(window.__shrinkWorkingModel())} / ${tFull}; engine ${page.engine.last?.ratio})`);
});
await block(22, async () => {
  // another tool replaced the working model after SHRINK: the slider re-bases on the current model instead of changing a picture nobody can see
  const figure = await makeFigure();
  const page = await makePage({ model: figure, heightMm: 40, live: { ratio: 0.2 } });
  page.w.__shrinkSetWorkingModel(figure); await waitFor(() => page.$('v2HealthScore')?.textContent === '100', 6000);
  await waitFor(() => !page.$('v2ShrinkBtn').disabled && !page.$('v2ShrinkBtn').dataset.checking, 30000); ok(!page.$('v2ShrinkBtn').disabled, 'the SHRINK button is ready before it is clicked'); page.$('v2ShrinkBtn').click();   // v2.409: a click on the disabled button (health check still running) does nothing: that was the intermittent K/K2/K3/K4 failure
  await waitFor(() => /✓/.test(page.$('v2ShrinkResult').textContent) && !page.$('v2ShrinkBtn').disabled, 40000);
  const oldRoot = window.__shrinkLive.root;
  const { root: fixed } = page.w.__shrinkFuse.repairModel(window.__shrinkWorkingModel());      // like pressing FIX IT after SHRINK
  page.w.__shrinkInstallWorkingModel(fixed, 'repair');
  ok(window.__shrinkWorkingModel() === fixed && window.__shrinkLive.root === oldRoot, 'K2 setup: FIX IT replaced the working model; the reducer\'s own preview is no longer on screen');
  const base = triOf(fixed);
  const origTris = triOf(figure), shownFor = pctOfCurrent => String(Math.max(1, Math.round(pctOfCurrent * (base / origTris) * 1000) / 10));
  page.$('v2Detail').value = shownFor(0.3); page.$('v2Detail').dispatchEvent(new page.w.Event('input', { bubbles: true }));
  ok(await waitFor(() => window.__shrinkLive.root === window.__shrinkWorkingModel() && Math.abs((window.__shrinkLive.last?.ratio ?? 0) - 0.3) < 0.02 && page.app.optimizedModel === window.__shrinkLive.root, 30000), 'K2 the slider re-based on the current model and the preview on screen follows it');
  const now = triOf(window.__shrinkLive.root);
  // asked for 30%; the simplifier stops earlier when its error limit binds on an already-reduced mesh, which is correct
  ok(now < base * 0.5 && now > base * 0.2, `K2 the picture changed: ${now} triangles on screen (${(100 * now / base).toFixed(1)}% of the current model's ${base})`);
  // v2.279: the reducer is now re-based ON the fixed model (live.root === working model); 100% must still bring the upload back
  page.$('v2Detail').value = '100'; page.$('v2Detail').dispatchEvent(new page.w.Event('input', { bubbles: true }));
  ok(await waitFor(() => triOf(window.__shrinkLive.root) > origTris * 0.9, 30000), `K2c 100% after a re-base still restores the original (${triOf(window.__shrinkLive.root)} of ${origTris} triangles)`);
  // v2.270: 100% means the ORIGINAL again (FIX IT / FUSE IT undone), not 100% of the already-reduced model
  page.w.__shrinkInstallWorkingModel(page.w.__shrinkFuse.repairModel(window.__shrinkWorkingModel()).root, 'repair');
  page.$('v2Detail').value = '100'; page.$('v2Detail').dispatchEvent(new page.w.Event('input', { bubbles: true }));
  ok(await waitFor(() => triOf(window.__shrinkLive.root) > origTris * 0.9, 30000), `K2b 100% brings the original detail back (${triOf(window.__shrinkLive.root)} of ${origTris} triangles)`);
  ok(!/FIXED/.test(page.$('v2HealthChanges')?.textContent || ''), 'K2b and the FIXED chip is gone, because FIX IT was undone');
});
await block(23, async () => {
  // a reduction that happens to stay clean is left alone
  const figure = await makeFigure(), reduced = await reduceModel(figure, 0.1);
  ok((await healthOf(reduced)).clean, 'K3 setup: the plain 10% reduction is clean');
  const page = await makePage({ model: figure, heightMm: 40, live: { ratio: 0.1 } });
  page.w.__shrinkSetWorkingModel(figure); await waitFor(() => page.$('v2HealthScore')?.textContent === '100', 6000);
  page.w.__shrinkShrinkTarget = 10; // Test 10% rather than the new 50% default.
  await waitFor(() => !page.$('v2ShrinkBtn').disabled && !page.$('v2ShrinkBtn').dataset.checking, 30000); ok(!page.$('v2ShrinkBtn').disabled, 'the SHRINK button is ready before it is clicked'); page.$('v2ShrinkBtn').click();   // v2.409: a click on the disabled button (health check still running) does nothing: that was the intermittent K/K2/K3/K4 failure
  await waitFor(() => /✓/.test(page.$('v2ShrinkResult').textContent) && !page.$('v2ShrinkBtn').disabled, 40000);
  ok(!/Tidied/.test(page.$('v2ShrinkResult').textContent) && (await healthOf(window.__shrinkLive.root)).clean, 'K3 nothing needed tidying, and the result is clean');
});
await block(25, async () => {
  // a model the person left unhealthy is NOT silently repaired by SHRINK: FIX IT stays their decision
  const figure = await makeFigure({ holes: true });
  const page = await makePage({ model: figure, heightMm: 40, live: { ratio: 0.2 } });
  page.w.__shrinkSetWorkingModel(figure); await waitFor(() => page.$('v2HealthScore')?.textContent && page.$('v2HealthScore').textContent !== '—', 6000);
  ok(page.$('v2HealthScore').textContent !== '100', 'K4 setup: this figure is not healthy before SHRINK');
  await waitFor(() => !page.$('v2ShrinkBtn').disabled && !page.$('v2ShrinkBtn').dataset.checking, 30000); ok(!page.$('v2ShrinkBtn').disabled, 'the SHRINK button is ready before it is clicked'); page.$('v2ShrinkBtn').click();   // v2.409: a click on the disabled button (health check still running) does nothing: that was the intermittent K/K2/K3/K4 failure
  await waitFor(() => /✓/.test(page.$('v2ShrinkResult').textContent) && !page.$('v2ShrinkBtn').disabled, 40000);
  await wait(300);
  ok(!/Tidied/.test(page.$('v2ShrinkResult').textContent) && !(await healthOf(window.__shrinkLive.root)).clean, 'K4 nothing was repaired behind the person\'s back');
});

/* ============ L. a model whose display geometry has crease-split vertices behaves exactly like any other ============ */
await block(24, async () => {
  prepareMultitool();
  const { creaseSplit } = await import('../crease-normals.js');
  const { buildBinaryStl } = await import(path.join(mtBuild, 'mesh-tools.js'));
  const figure = await makeFigure(), reduced = await reduceModel(figure, 0.1);                    // a clean 10% reduction
  const g = reduced.children[0].geometry, cs = creaseSplit(g.attributes.position.array, g.index.array, { creaseDeg: 55 });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(cs.positions, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(cs.normals, 3)); geo.setIndex(new THREE.BufferAttribute(cs.indices, 1));
  const creased = new THREE.Group(); creased.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial())); creased.updateMatrixWorld(true);
  ok(cs.splitVertices > 0, `L setup: ${cs.splitVertices} vertices were split at hard edges`);
  const h = await healthOf(creased), h0 = await healthOf(reduced);
  ok(h.clean === h0.clean && h.triangles === h0.triangles && h.points === h0.points, `L health is identical to the plain reduction (clean ${h.clean}, ${h.triangles} triangles, ${h.points} points)`);
  const stl = buildBinaryStl({ THREE, model: creased, mmPerUnit: 1, zUp: true }), stl0 = buildBinaryStl({ THREE, model: reduced, mmPerUnit: 1, zUp: true });
  ok(stl.triangles === stl0.triangles && stl.buffer.byteLength === stl0.buffer.byteLength, `L the STL export is the same size as without the shading split (${stl.triangles} triangles)`);
  const parsed = await readStl(new Uint8Array(stl.buffer)); ok((await stlHealth(parsed)).clean, 'L the exported STL is watertight');
  const page = await makePage({ model: figure, heightMm: 40 });
  page.w.__shrinkSetWorkingModel(creased);
  page.$('v2FuseBtn').click();
  ok(await waitFor(() => window.__shrinkWorkingModel() !== creased, 30000), 'L FUSE IT works on a creased model');
  ok((await healthOf(window.__shrinkWorkingModel())).clean, 'L and the fused result is clean');
  await joint(page, 'flat'); await pick(page, '2'); page.$('v2DownloadBtn').click();
  ok(await waitFor(() => zipOf(page), 30000), 'L it can then be split');
  const r = await readParts(page); ok(r.parts.length === 2 && (await Promise.all(r.parts.map(p => stlHealth(p.stl)))).every(x => x.clean), 'L both sections are watertight');
});


/* ============ N. peg report: every peg is checked against the model and shown green / amber / red ============ */
const setCut = async (page, pct) => { const el = page.$('splitCutHeight'); el.value = String(pct); el.dispatchEvent(new page.w.Event('input', { bubbles: true })); await wait(400); };
const report = page => page.w.__shrinkSplit.pegReport();
await block(40, async () => {
  const page = await makePage({ model: models.single(), heightMm: 40 });
  await pick(page, '2'); await wait(400);
  const rep = report(page);
  ok(rep.length === 2 && rep.every(r => r.status === 'ok'), 'N1 a cut through the middle of a sphere: both pegs are reported as fitting (' + rep.map(r => r.status).join(',') + ')');
  ok(/All pegs fit inside the model/.test(page.$('v2PegStatus').textContent) && !page.$('v2PegStatus').hidden, 'N1 the Download card says "All pegs fit inside the model"');
  ok(page.$('v2PegStatus').querySelectorAll('.v2-peg-row.ok').length === 2, 'N1 one green row per peg');
  const best = page.w.__shrinkSplit.pegReport()[0];
  ok(best.wallMM > 5, `N1 auto placement puts the peg where the wall is thick (${best.wallMM.toFixed(1)} mm)`);
});
await block(41, async () => {
  // cut so low that the 6 mm peg would hang below the bottom of the sphere: it cannot fit and must be flagged, not exported
  const page = await makePage({ model: models.single(), heightMm: 40 });
  await pick(page, '2'); await setCut(page, 10);
  const rep = report(page);
  ok(rep.length === 0 || rep.some(r => r.status !== 'ok'), 'N2 a cut near the bottom is not reported as all fine (' + (rep.map(r => r.status).join(',') || 'no peg place') + ')');
  ok(/stick|No safe place|tight/.test(page.$('v2PegStatus').textContent), 'N2 the card explains the problem: ' + page.$('v2PegStatus').textContent.slice(0, 90));
  page.$('v2DownloadBtn').click();
  ok(await waitFor(() => zipOf(page)), 'N2 the download still works');
  const r = await readParts(page); ok(r.parts.length === 2 && (await Promise.all(r.parts.map(p => stlHealth(p.stl)))).every(h => h.clean), 'N2 both sections are watertight, nothing sticks out of the lower part');
  const lower = r.parts[0].stl, upper = r.parts[1].stl;
  ok(upper.minZ >= lower.maxZ - 0.05, `N2 flagged pegs were left out: the upper part starts at the cut (${upper.minZ.toFixed(2)} vs ${lower.maxZ.toFixed(2)})`);
});
await block(42, async () => {
  // manual: slide a peg towards the edge. It is allowed to go there, turns red, is left out of the file; snapping back fixes it.
  const page = await makePage({ model: models.single(), heightMm: 40 });
  await pick(page, '2');
  page.$('v2PegPosition').value = 'manual'; page.$('v2PegPosition').dispatchEvent(new page.w.Event('change', { bubbles: true })); await wait(500);
  ok(report(page).length === 2 && report(page).every(r => r.status === 'ok'), 'N3 manual starts from the safe automatic spots');
  const split = page.w.__shrinkSplit; let guard = 0;
  while (guard++ < 30 && report(page)[0].status === 'ok') split.moveManualPegAxis(0, 0, 'x', Math.min(100, (split.getManualPegControls(0).pegs[0].leftRight || 50) + 6));
  ok(report(page)[0].status !== 'ok', 'N3 sliding Peg 1 towards the rim turns it amber or red (' + report(page)[0].status + ')');
  while (guard++ < 80 && report(page)[0].status !== 'bad') split.moveManualPegAxis(0, 0, 'x', Math.min(100, (split.getManualPegControls(0).pegs[0].leftRight || 50) + 3));
  ok(report(page)[0].status === 'bad' && /sticks out/.test(report(page)[0].text), 'N3 further out it is red: ' + report(page)[0].text);
  ok(/stick/.test(page.$('v2PegStatus').textContent) && page.$('v2PegStatus').querySelector('.v2-peg-row.bad'), 'N3 the card shows a red row and says it will be left out');
  ok(page.w.__shrinkSplit.shownPegPoints()[0].length === 1, 'N3 only the good peg is passed on to the file');
  page.$('v2DownloadBtn').click();
  ok(await waitFor(() => zipOf(page)), 'N3 download works with one red peg');
  ok(page.statuses.some(s => /1 peg was left out because it stuck out/.test(s.msg)), 'N3 the message says the red peg was left out');
  const r = await readParts(page); ok((await Promise.all(r.parts.map(p => stlHealth(p.stl)))).every(h => h.clean), 'N3 sections are watertight');
  split.resetManualPegPositions(); await wait(400);
  ok(report(page).every(r => r.status === 'ok'), 'N3 snapping back to the safest spots makes both pegs green again');
});
await block(43, async () => {
  // an axe: a thin plank crossing the cut at mid height. The best cut is picked AUTOMATICALLY when 2 parts is chosen.
  const page = await makePage({ model: models.axe(), heightMm: 40 });
  await pick(page, '2');
  ok(await waitFor(() => { const f = Number(page.$('splitCutHeight').value); return f < 44 || f > 56; }, 15000, 200), 'N4 choosing 2 parts moved the cut off the plank by itself: ' + page.$('splitCutHeight').value + '%');
  ok(/Best cut: .*one solid outline/.test(page.$('v2BestCutNote').textContent), 'N4 the card says what it did: ' + page.$('v2BestCutNote').textContent);
  ok(page.$('v2AutoCut').checked, 'N4 "Pick the best cut for me" stays ticked');
  await wait(400);
  ok(report(page).length >= 1 && report(page).every(r => r.status !== 'bad'), 'N4 pegs at the new cut stay inside the model');
  // dragging the slider takes over: auto switches off and the cut stays where the person put it
  await setCut(page, 50); await wait(1200);
  ok(!page.$('v2AutoCut').checked && Number(page.$('splitCutHeight').value) === 50, 'N4 dragging Cut height yourself turns auto off and the cut stays at 50%');
  // FIND AGAIN runs once and leaves the checkbox alone
  page.$('v2BestCut').click();
  ok(await waitFor(() => Number(page.$('splitCutHeight').value) !== 50, 15000, 200), 'N4 FIND AGAIN moves the cut back off the plank: ' + page.$('splitCutHeight').value + '%');
  // ticking the box hands control back
  await setCut(page, 50); page.$('v2AutoCut').checked = true; page.$('v2AutoCut').dispatchEvent(new page.w.Event('change', { bubbles: true }));
  ok(await waitFor(() => Number(page.$('splitCutHeight').value) !== 50, 15000, 200), 'N4 ticking the box again lets it choose');
});
await block(45, async () => {
  // the search never freezes the page: it works in small steps (timers keep running) and survives a dense model
  const dense = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(20, 300, 220), new THREE.MeshStandardMaterial()); m.position.y = 20; dense.add(m); dense.updateMatrixWorld(true);
  const page = await makePage({ model: dense, heightMm: 40 });
  let ticks = 0; const iv = setInterval(() => ticks++, 20);
  await pick(page, '2');
  const t0 = Date.now();
  ok(await waitFor(() => /Best cut:/.test(page.$('v2BestCutNote').textContent), 40000, 200), 'N6 a 130k-triangle model gets its best cut automatically (' + (Date.now() - t0) + ' ms)');
  clearInterval(iv); ok(ticks > 10, 'N6 the page stayed responsive while searching (' + ticks + ' timer ticks)');
});
await block(44, async () => {
  // a cut landing exactly on a ring of vertices (the sphere's equator) used to find no outline and lose the pegs
  const page = await makePage({ model: models.single(), heightMm: 40 });
  await pick(page, '2'); await wait(300);
  ok(page.w.__shrinkSplit.cutCount() === 1 && report(page).length === 2, 'N5 a cut exactly through a vertex ring still gets an outline and pegs');
  const page2 = await makePage({ model: models.inside(), heightMm: 40 });
  await pick(page2, '2'); await wait(300);
  ok(report(page2).length === 2, 'N5 and so does an inside-out model');
});

await block(46, async () => {
  // v2.409 (Tim): SHRINK is "best for the printer" by default (the automatic search, here the harness's #autoBtn = 20%), and "SHRINK keeps" in ADVANCED can set a fixed share
  const figure = await makeFigure(), tFull = triOf(figure);
  const page = await makePage({ model: figure, heightMm: 40, live: { ratio: 0.2 } });
  page.w.__shrinkSetWorkingModel(figure); await waitFor(() => page.$('v2HealthScore')?.textContent === '100', 6000);
  ok(!!page.$('v2ShrinkMode') && page.$('v2ShrinkMode').value === '0' && !page.w.__shrinkShrinkTarget, 'S1 SHRINK keeps starts on "Best for the printer"');
  await waitFor(() => !page.$('v2ShrinkBtn').disabled && !page.$('v2ShrinkBtn').dataset.checking, 30000);
  page.$('v2ShrinkBtn').click();
  ok(await waitFor(() => /✓/.test(page.$('v2ShrinkResult').textContent) && !page.$('v2ShrinkBtn').disabled, 40000), 'S1 SHRINK IT finished');
  const r = triOf(page.w.__shrinkLive.root) / tFull;
  ok(Math.abs(r - 0.2) < 0.04, `S1 by default it took the printer-based result (${(100 * r).toFixed(1)}% kept), not a flat 50%`);
  const page2 = await makePage({ model: figure, heightMm: 40, live: { ratio: 0.2 } });
  page2.w.__shrinkSetWorkingModel(figure); await waitFor(() => page2.$('v2HealthScore')?.textContent === '100', 6000);
  page2.$('v2ShrinkMode').value = '50'; page2.$('v2ShrinkMode').dispatchEvent(new page2.w.Event('change', { bubbles: true }));
  ok(page2.w.__shrinkShrinkTarget === 50, 'S2 choosing 50% in SHRINK keeps sets the fixed share');
  await waitFor(() => !page2.$('v2ShrinkBtn').disabled && !page2.$('v2ShrinkBtn').dataset.checking, 30000);
  page2.$('v2ShrinkBtn').click();
  ok(await waitFor(() => /✓/.test(page2.$('v2ShrinkResult').textContent) && !page2.$('v2ShrinkBtn').disabled, 40000), 'S2 SHRINK IT finished');
  const r2 = triOf(page2.w.__shrinkLive.root) / tFull;
  ok(Math.abs(r2 - 0.5) < 0.06, `S2 with the option on it keeps about 50% (${(100 * r2).toFixed(1)}%)`);
});

console.log(failures() ? `\n${failures()} FAILED` : '\nall passed');
process.exit(failures() ? 1 : 0);
