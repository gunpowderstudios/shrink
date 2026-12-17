// Printer bed + MAX SIZE (v2.415) on a jsdom page with the real print-v2-ui.js
import { makePage, models, ok, failures, wait } from './mt-harness.mjs';
const near = (a, b, t = 0.2) => Math.abs(a - b) <= t;
{
  const page = await makePage({ model: models.single(), heightMm: 40 }); const w = page.w; await wait(500);
  w.HTMLCanvasElement.prototype.getContext = () => ({ fillText() {}, fillRect() {}, clearRect() {} });
  const B = w.__shrinkBed, TH = w.__shrinkApp.THREE;
  ok(!!page.$('v2BedSel') && !!page.$('v2MaxSizeBtn') && B.get().id === 'mars5u', 'BD1 the Printer bed menu and MAX SIZE exist; the Elegoo Mars 5 Ultra is the default');
  ok(near(B.get().bed.x, 153.36, 0.001) && near(B.get().bed.z, 77.76, 0.001) && B.get().bed.y === 165, 'BD2 Mars 5 Ultra = 153.36 x 77.76 x 165 mm');
  w.__shrinkCentre(); B.set('mars5u'); await wait(100);
  const g = w.__shrinkViewer.scene.getObjectByName('shrinkBedGuide'); ok(!!g, 'BD3 choosing a bed draws the guide');
  const box = g.getObjectByName('shrinkBedBox'); box.geometry.computeBoundingBox();
  const k = B.fit().m.k, bb = box.geometry.boundingBox;
  ok(near((bb.max.x - bb.min.x) * k, 153.36, 0.05) && near((bb.max.z - bb.min.z) * k, 77.76, 0.05) && near((bb.max.y - bb.min.y) * k, 165, 0.05), 'BD4 the outline box is the real build volume in mm');
  // too big -> note says so; fits -> note says so
  page.$('v2Height').value = '400'; page.$('v2Height').dispatchEvent(new w.Event('input', { bubbles: true })); await wait(150);
  ok(/Too big/.test(page.$('v2BedNote').textContent) && page.$('v2BedNote').dataset.state === 'big', 'BD5 400 mm tall: "Too big" note: ' + page.$('v2BedNote').textContent);
  page.$('v2Height').value = '20'; page.$('v2Height').dispatchEvent(new w.Event('input', { bubbles: true })); await wait(150);
  ok(/Fits/.test(page.$('v2BedNote').textContent) && page.$('v2BedNote').dataset.state === 'fits', 'BD6 20 mm tall: "Fits" note: ' + page.$('v2BedNote').textContent);
  // MAX SIZE
  page.$('v2MaxSizeBtn').click(); await wait(300);
  const r = B.fit(), b = r.bed;
  const tight = Math.max(r.m.x / b.x, r.m.z / b.z, r.m.y / b.y);
  ok(r.fits && tight > 0.985 && tight <= 1.0005, `BD7 MAX SIZE fills the bed in at least one direction and still fits (${r.m.x.toFixed(2)} x ${r.m.z.toFixed(2)} x ${r.m.y.toFixed(2)} mm, ${(tight * 100).toFixed(1)}%)`);
  ok(/Fits/.test(page.$('v2BedNote').textContent), 'BD8 the note still says it fits after MAX SIZE');
  // bigger bed -> bigger max; 'none' removes the bed note and uses the plain grid
  const h1 = Number(page.$('v2Height').value); B.set('mars4u'); page.$('v2MaxSizeBtn').click(); await wait(300);
  ok(Number(page.$('v2Height').value) > h1, 'BD9 a bigger printer gives a bigger MAX SIZE');
  B.set('custom'); B.setCustom(50, 50, 50); page.$('v2MaxSizeBtn').click(); await wait(300);
  ok(B.fit().fits && Math.max(B.fit().m.x, B.fit().m.y, B.fit().m.z) <= 50.001 && Number(page.$('v2Height').value) <= 50, 'BD10 a custom 50 mm cube: MAX SIZE stays inside it');
  B.set('none'); await wait(100);
  ok(page.$('v2BedNote').textContent === '' && page.$('v2MaxSizeBtn').disabled && !w.__shrinkViewer.scene.getObjectByName('shrinkBedGuide')?.getObjectByName('shrinkBedBox'), 'BD11 "No printer" = plain grid, no note, MAX SIZE off');
}
console.log(failures.length ? `\n${failures.length} FAILED` : '\nall bed tests passed'); process.exit(failures.length ? 1 : 0);
