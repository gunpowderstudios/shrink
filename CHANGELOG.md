# CHANGELOG — SHRINK 3D

## v2.416
- HOLLOW IT is switched off for everyone (Tim: people can hollow in their own slicer). The card, the Hollow tick box and the cut-away slider no longer show. The code and its tests are kept, and adding ?hollow=1 to the address turns it back on.

## v2.415
- The green build plate in the viewer is now your printer's real bed (default Elegoo Mars 5 Ultra, 153.36 × 77.76 × 165 mm; also Mars 5, Mars 4 Ultra, a Custom size, or plain grid): a 10 mm grid, the full build height as an outline, and a label. The outline turns red when the model does not fit, and a note under the menu says "Fits…" or which sides are too big. Choose it under ADVANCED, "Printer bed" (remembered in this browser).
- New MAX SIZE button (ADVANCED, under RESIZE): sets the biggest size that fits the bed in width, depth and height (turns the model a quarter about Y first when that allows a bigger size; rounds down to 0.1 mm).

## v2.414
- Wheel splitter (Game mode): small stray pieces of the car body that were cut out with a wheel (arch lining, paint just inside the tyre circle) now go back to the body. A wheel keeps its main piece(s); pieces under 15% of the biggest are returned. Whole separate shells (a hub) are never touched.
- New "Wheel circle" slider in Car wheels > Adjust (80-110%, default 100% = as before). Tim's Ford Anglia test at 95% is now a setting.
- Not built: the optional "dark tyres only" colour filter. Test added in tests/wheel-split.test.mjs. Not checked in a real browser or on the real Lotus/Mini/Anglia files.

## v2.413
- Strapline under SHRINK 3D is now "Your ONE-STOP model reducer. FIX, FUSE & SHRINK" (Tim).

## v2.412
- After the size or settings change, the toolbar button now just says "Re-Shrink" (it used to read "AUTO-SHRINK — settings changed" and spilled out of its box).

## v2.411
- The free Dwarf model now opens at a true 100/100, with no yellow "1 minor edge" note (Tim: a free giveaway should be green). The shipped STL was repaired: 1 non-manifold edge fixed and 156 zero-area triangles removed (369,084 to 368,928 triangles); size, shape and volume are unchanged. The health check itself is untouched, so other models are still judged honestly.

## v2.410
- Flipped faces on their own no longer trigger the BATCH warning, the amber health score or the red box on big models (Tim: a 140 MB model with 499 flipped faces and 25 pieces "prints fine" but was flagged). With no open edges, up to 250 non-manifold edges and up to 250 flipped faces or 0.1% of the triangles (whichever is more) now count as minor, so the row ticks green. Open edges and real tangles still warn. Test W3.

## v2.409
- SHRINK is "best for the printer" again (Tim): the automatic search that keeps what the chosen printer can show is the default. The fixed 50% of v2.331 to v2.408 is now an option: ADVANCED > "SHRINK keeps" (Best for the printer / 75% / 50% / 25%; remembered in the browser).
- EDIT moved into the ADVANCED window: the blue EDIT button on the top bar is gone. "EDIT TOOLS" is the first row of the ADVANCED card and the tools open under it. Opening EDIT (or pressing E) opens ADVANCED; closing ADVANCED closes EDIT.
- Tests: the intermittent multitool failure (K, K2, K3, K4, and the "null model" errors after them) was a test race, not an app bug: the test clicked SHRINK IT while the button was still disabled for its first health check, so nothing started. The tests now wait for the button to be ready. New tests S1/S2; ED1, ED33, ED40 updated.

## v2.408
- Regression suite now includes Text geometry tests, and auto-height tests distinguish manual override from a new upload.
- Detail slider regression covers 20% → 50% → 100% → 10% against actual visible geometry and reducer rebasing.
- Fixed a live reduction scheduling race: if a slider timer fires while an exact reduction is busy, the queued slider request is processed when the exact reduction finishes, instead of being stranded.
- Detail slider changes now ignore stale asynchronous results from earlier overlapping slider requests (for example 100% → 10% while the reducer is rebasing). Latest value wins.
- Bumped browser import cache keys for `live-ui.js` and `live-reduce.js`; no live release until checks and a real browser test pass.


## v2.407
- WELD IT / JOIN on a model Manifold cannot read (open edges, not watertight) no longer ends in a red error (Tim: "I can't weld the text"). The floating part (text, shape, uploaded part) is added to the model as its own closed solid in the right place (`surfaceJoinByPart`), with a message saying so; slicers print overlapping solids as one, and FIX IT then FUSE IT can merge it properly. Same rule as the surface cut: on a model that is known not to be clean it skips Manifold at once. UNDO removes it. Test ED80. Checked that real letters ("Hello", "Hi", "Tim 2026", "OBOE", "Tim" from a Chromium canvas) are accepted by Manifold as solids, so the failure was the model, not the text.

## v2.406
- NEW TEXT tool (EDIT, next to Shape). Type words, choose a font (clean / serif / typewriter / heavy / script), Bold, size and thickness in mm, press ADD TEXT: the words float in the middle of the view as an ordinary piece (arrows, rings, squares, size +/-, flip, copy, UNDO). While the text piece is selected the same box edits it live (words, font, size, thickness) and keeps its place. JOIN raises the letters, CUT engraves them, WELD IT / BOOLE as for any piece. `text-core.js` (no DOM) turns a picture of the text into outlines with holes (marching squares on edge midpoints so outlines never touch, then Douglas-Peucker); `print-v2-ui.js` draws the words on a canvas and extrudes them with three.js. Tests text.test.mjs (T1-T6), ED79. Checked in headless Chromium with a real canvas ("Hello", "Tim 2026", "OBOE": right number of holes); the whole tool in the live page and Manifold welding of real letters are untested in a browser.
- CUT PART OUT: the solid fill now runs the full height of the model around the cutter (its shadow plus a quarter of its size), so a tilted block no longer leaves a paper-thin hollow lip above the cut (SC7, SC8).

## v2.405
- CUT PART OUT (BOOLE) leaves a SOLID face on a hollow model (Tim: a base with a hollow inside showed the hollow at the cut). Before the cutter is subtracted, `plugCavities` (edit-core.js) fills every void outline in the horizontal slices that comes within a quarter of the cutter's size of it, one step past the hollow's floor and ceiling so no thin crack stays open; the hollow further away stays, closed again. Solid models are untouched. The result note says when it filled the hollow. Not done on the surface-cut path (non-watertight models: use FIX IT first). Tests SC1-SC6 in edit.test.mjs (hollow disc with a drain hole, volume matches the exact plug within 3%, genus unchanged). Real scan untested: slicing twice per step on a million-triangle model may take several seconds.

## v2.404
- CUT PART OUT (and BOOLE) on a model that is not watertight no longer tries Manifold (it froze the page, then said 'Not manifold'). It cuts the surface instead: every triangle whose centre is inside the floating shape is removed, the edge is left open, and Fill holes caps it. Also used as the fallback when Manifold rejects a model it was not expected to. UNDO works.

## v2.403
- Parts detection on upload: the health box shows '7 separate parts' (connected pieces, up to 1.5M triangles) with SHOW PARTS (colours each part; click a part to select it with the Wand) and SPLIT. SPLIT INTO PARTS also works on a single mesh with loose pieces: the biggest stays, every sizeable loose piece (over 0.05%) floats where it was. UNDO restores it.

## v2.402
- A GLB chosen from Home now opens in 3D Printing (the Gaming tab still opens it as a game asset). New SPLIT INTO PARTS button in the EDIT panel: the biggest mesh stays as the model and every other mesh floats as its own piece exactly where it was, so each can be moved, turned, flipped, resized and welded back. UNDO restores it all.

## v2.401
- AUTO-SHRINK no longer fuses (it was hard on big models and threw errors): steps are now fix, shrink, fix again if needed, then level and centre. Use FUSE IT in ADVANCED when you want it. The verdict reports the piece count and says to press FUSE IT if there is more than one.

## v2.400
- The Clay tool is back in the EDIT toolbar (clay.js re-enabled). Paint to add material (pink) or carve it away (orange), then APPLY CLAY NOW; it joins exactly with Manifold on a closed model, or seals a leaky one first. UNDO in the EDIT panel takes it back.

## v2.399
- AUTO-SHRINK never goes below 50% detail. The extra 'shrink more so it fits FUSE' pass is gone (on a 4M-triangle model it went down to about 22%). A model still over 1M triangles after 50% keeps them and FUSE asks once before running.

## v2.398
- COPY INSIDE on a leaky model now says in plain words to press FIX IT then FUSE IT, instead of the raw Manifold message.

## v2.397
- The MODEL HEALTH box shows the name of the uploaded file (FILE line at the top, above MODEL HEALTH).

## v2.396
- COPY INSIDE on the floating-part pad: lay a shape over part of the model and turn what is inside it into a new floating piece (model untouched). Shift-click = CUT INSIDE (also removes it from the model; UNDO restores). Needs a closed model.

## v2.395
- Triangle limits removed from the EDIT tools, FILL, Sculpt, Lasso, FUSE IT and HOLLOW IT (Tim wants to work on unshrunk models). Above 1,000,000 triangles the Manifold tools (edit, boole, weld, fuse, hollow) ask once per model 'Go ahead?' because they run on the main thread and can freeze the tab; Cancel changes nothing. AUTO-SHRINK still shrinks to about 1M so it can fuse. Tests can still set `window.__shrinkFuseTriLimit`.

## v2.394
- BOOLE (CUT OUT) did nothing when the Shape tool was the active tool (editModelNow made another shape instead of cutting). It now switches to Select first. Edit errors (e.g. model too big, not watertight) are also shown as a pop-up in the viewer, not only inside the EDIT panel.

## v2.393
- FLIP button on the floating-part pad: mirrors the selected piece left to right (Shift-click: upside down), triangles kept facing outward, UNDO supported. Use it to turn a left hand into a right hand: Lasso/Wand it, COPY, FLIP, drag it into place, WELD IT.

## v2.392
- Orbit pivot follows the view: when a zoom/pan/rotate ends, the pivot moves to the model surface under the middle of the screen (same view ray, no visible jump), so you spin round what you are looking at instead of an axis off to the right. `window.__shrinkPivotOff = true` turns it off.

## v2.391
- SAVE PROJECT asks you to name the project (default = last name used, else the model name + -project). Cancel stops the save.

## v2.390
- The red overlap marker is now 10% opaque (was 50%).

## v2.389
- The Slice off tool icon is removed from the EDIT toolbar (the hidden tool code stays so nothing else breaks).

## v2.388
- SAVE PROJECT button on the top menu (next to EDIT); same file as the one in the EDIT panel.
- A 3D print model now opens untouched at 100% detail. Before, every opened model was quietly previewed at 70%; it only shrinks now when SHRINK / AUTO-SHRINK or the Detail slider is used.

## v2.387
- The part gizmo never shrinks below 7% of the model's longest side, so a very small part still has grabbable handles.

## v2.386
- HOLLOW IT button uses the same style as SHRINK IT / FIX IT / FUSE IT in ADVANCED (no teal override).

## v2.385
- A new shape (Shape tool icon) appears in the middle of the current view (model surface under the centre, else the orbit target).
- The 'Hollow it too' tick box is removed; the HOLLOW IT card is the way to hollow.

## v2.384
- HOLLOW IT card is always in ADVANCED (like FIX/FUSE) with all its options; Other formats are four visible Download buttons; ADVANCED column 380 px (same as EDIT); red DOWNLOAD button fixed at the bottom right of the screen.

## v2.383
- Other formats and the Hollow tick box moved off the toolbar into the ADVANCED left column (the Extras drop-down is gone). The Finished height row is back in the ADVANCED size card. The toolbar keeps ADVANCED, EDIT, AUTO-SHRINK and DOWNLOAD.

## v2.382
- DOWNLOAD is always active while a model is loaded (and nothing is running), so you can edit and download without pressing SHRINK.
- The Hollow tick box is now in an "Extras" drop-down on the toolbar; Other formats stays on the bar as its own button.
- RESIZE is back in ADVANCED (the Finished height box stays in the toolbar).

## v2.381
- Layout: AUTO-SHRINK, DOWNLOAD, Other formats, Finished height + RESIZE and the Hollow tick box moved up into the toolbar row beside ADVANCED and EDIT. The buttons are all the same size. The right-hand side now holds only the MODEL HEALTH box; the white "Reduced from…" note and the status line moved inside it.

## v2.380
- SHRINK / QUICK-FIX no longer re-frames the camera at the end: the view stays zoomed where you left it (centring on the plate still moves the camera with the model).
- Press 0 (top row or keypad) to centre the whole model in the window, facing forward. With a floating part selected in EDIT it still centres on that part.

## v2.379
- New: FILL INSIDE. In the paint bucket tool, tick "Fill the inside of a cup or bowl" and click inside an egg cup / cup / bowl: the hollow becomes solid up to the rim. Needs a closed model. One undo step.

## v2.378
- Fix: after SHRINK, raising the Detail slider above the shrunk level reverted to the untouched upload, which sits where it was opened rather than levelled and centred, so the model could leave the build plate. The rebased copy now gets the recorded pose and is put back at the previous position on the plate.

## v2.377
- Clicking a shape icon (cube, ball, cylinder, cone) in the Shape tool now puts that shape in the scene straight away: a quarter of the model's size, standing on the ground beside it, selected, with the gizmo up. Before, it only showed an orange preview until you pressed the big button. The Join / Cut switch still decides what WELD IT does.

## v2.376
- Tab (with the editor open) selects the next floating piece and brings up its gizmo; Shift+Tab goes back. It goes round every piece in a fixed order. Typing in a box still uses Tab normally.

## v2.375
- WELD ALL button on the Floating part card, next to WELD IT, shows the number of parts. It welds every floating part (selected and waiting) and then fuses the model so it is one piece. Shows only when two or more parts float.

## v2.374
- BOOLE (CUT OUT) button on the Floating part card: cuts the selected shape out of the model wherever they overlap (the red part), leaving a clean surface in the shape's outline. It works whatever the Join/Cut switch says, and the shape is used up.

## v2.373
- Making a shape (cube, ball, cylinder, cone) now floats it as a piece with the move / turn / stretch handles, in Join or Cut mode as chosen. Press WELD IT to join or cut it into the model. It no longer changes the model at once.

## v2.372
- Press 0 (top row or keypad) with a part selected: the view moves so the part is in the middle and closes in so it fills the view (perspective camera; orthographic only pans).

## v2.371
- Sub-title under SHRINK 3D is now "Edit, Sculpt, Hollow and SHRINK right in your browser!".

## v2.370
- Hold Shift while dragging a rotate ring on a floating part: the turn snaps to 90° steps.
- COPY PART and lasso Copy now put the copy exactly where the original is (it used to start beside it).

## v2.369
- Floating-part outline 30% brighter: join blue 0x2f86ff -> 0x3daeff, cut orange 0xff9a2f -> 0xffc83d. The grey body is unchanged (it matches the model).

## v2.368
- The "Floating part" card is just buttons now: WELD IT, COPY PART, DOWNLOAD PART, UPLOAD A PART, DELETE PART (the gizmo does the moving; the old arrow pad, step size and Exact numbers are hidden, still in the DOM for tests).
- Floating parts keep their blue (join) / orange (cut) outline even with the editor closed, so it is clear they are not welded yet.

## v2.367
- Every new floating piece, including ones from a loaded project, starts as JOIN (it used to inherit whatever the Join/Cut switch was last left on, which is how a sword ended up orange/CUT).

## v2.366
- AUTO-SHRINK and DOWNLOAD IT now always weld floating parts in as JOIN, even if a part was left on CUT, so a floating sword can no longer vanish into a cut.

## v2.365
- A floating part set to CUT (orange outline) is subtracted when welded, so it did not appear in the file. AUTO-SHRINK and DOWNLOAD now say so plainly when parts were welded as CUT, and cut parts keep their orange outline even with the editor closed.

## v2.364
- The editor message toast is green for good news (it was always red, so a successful weld looked like an error). During AUTO-SHRINK / DOWNLOAD the per-piece 'Welded. Wrong place?' toast is replaced by one green 'Floating parts welded into the model.'

## v2.363
- DOWNLOAD IT welds any floating pieces into the model first (same as AUTO-SHRINK), so what is on screen is what is saved.
- With the editor closed, floating pieces look like the model (no green tint, no outline). Open EDIT and they are tinted/outlined and selectable again.

## v2.362
- AUTO-SHRINK now welds every floating piece into the model first (they used to be left out of the file); pieces that cannot be welded are reported.
- Esc lets go of the selected piece with any tool active, and also when the editor is closed.

## v2.361
- EDIT: Esc now steps down: lets go of the loop / piece, then drops the tool, then closes the editor. E opens the editor (not while typing).

## v2.360
- New paint bucket tool (Fill holes) in the EDIT tools. Open holes show as a red outline; click the model next to a hole to close it with a flat cap, or press FILL ALL HOLES. Works like closing the inside of an orange cut in half, and makes the model watertight so Fuse, Hollow, Shape and Slice can use it. One undo step. (Main model only; floating pieces are not covered yet.)
- REDO: a REDO button next to UNDO LAST EDIT, and Ctrl/Cmd+Shift+Z (or Ctrl+Y). It puts back whatever UNDO took off, including welds and piece moves. A new edit clears the redo list.
- Floating pieces are drawn solid, no see-through copy behind the model (the red overlap still shows where a piece is inside the model).

## v2.359
- Esc now lets go of the selected piece (a second Esc puts the tool down). A click on empty background deselects it more reliably: it no longer depends on exactly which element sits under the pointer, only that it is not a button or box.

## v2.358
- UNDO now also covers moving, turning, stretching and resizing floating pieces (gizmo drags, mouse drags, + / − and the X / Y / Z keys, SIT ON TOP / CENTRE, and typed numbers). Quick repeated clicks or key presses count as one step.
- The undo list holds up to 50 steps (it was 6). Piece moves are tiny; whole-model steps (cuts, welds, sculpt strokes) are limited by size to about 8 million triangles in total, never fewer than 3 (so about 50 on a 100k model, about 21 on the 369k dwarf, about 8 on a 1M model).
- Keypad 0 brings the chosen floating piece to the middle of the screen (the view moves, the piece stays).

## v2.357
- Stretch handles on the gizmo: three small cubes on the piece's own axes (width, height, depth). Pull one out to widen that direction, push in to make it thinner. A "Stretch %" row (W / H / D) in Exact numbers does the same by number. Weld, library, projects and pieces files keep the stretch.
- Floating pieces carry a very light (10 %) green tint so they read as pieces you can pick.

## v2.356
- The red overlap now updates live while you drag a piece (about 20 times a second), instead of appearing only after you let go.

## v2.355
- Clicking the empty background with a piece selected lets go of it (a plain click; dragging still orbits). The piece keeps floating, grey and without handles; click it again to pick it up.

## v2.354
- With the EDIT panel closed, clicking a floating piece (a plain click; dragging still orbits) opens EDIT with the Select tool and that piece selected, ready to move, cut or weld.

## v2.353
- The piece library now says plainly where it lives: a "Where is my library saved?" drop-down under ADD TO LIBRARY / LIBRARY, and the same note at the top of the library panel (saved in this browser only, not in the project, not online; clearing site data deletes it; use DOWNLOAD PIECE (STL) or a project to move a piece).

## v2.352
- **Lasso and Razor work on floating pieces.** Draw a loop round a bit of a floating piece (e.g. the back of a loaded head) when the loop catches none of the main model: it turns red, then DELETE removes it from the piece, COPY makes it its own floating piece and CUT OFF takes it off as a new piece. The 'Which part' choice still applies (nearest layer / half way / everything). UNDO (button or Ctrl/⌘ + Z) puts the pieces back.

## v2.351
- **Floating pieces stay on screen when you close EDIT.** They are drawn plain (no handles) so you can cut a piece off, close the panel, work on the model, then reopen EDIT, pick the Select tool, click a piece and move or weld it later.

## v2.350
- **SAVE PROJECT / LOAD PROJECT / ADD TO LIBRARY / LIBRARY buttons are readable.** They were white with white text; they now match the other dark buttons in the EDIT card.

## v2.349
- **Red overlap is 50% see-through** (was 80% solid), so you can still see the part and model underneath while judging the join.

## v2.348
- **Undo a paste.** After WELD IT a message reminds you that Ctrl / ⌘ + Z (or UNDO LAST EDIT) undoes it, and undoing a weld now makes the piece float again where you left it, so you can nudge it and weld again.

## v2.347
- **Handle highlight.** The part handles (arrows, rings, flat squares) are blue; the one under the mouse turns green before you click, and stays green while you drag it.

## v2.346
- **Tidier part handles.** The arrows, rings and squares are about half the size, thinner and in the site green (three shades for the three directions).
- **Floating parts look like the model.** Same light grey and matt finish as the model, solid (no more see-through blue/green), with only a thin blue outline; the red overlap marking stays.

## v2.345
- **UPLOAD A PART** is now the only part-file button and sits at the top of the EDIT card as a wide dashed button. The old CHOOSE A PART FILE button inside Paste part is gone.

## v2.344
- **Easier to move a floating part.** The handles now include three flat squares next to the arrows and rings: the flat one slides the part along the ground (left/right and forward/back), the two upright ones slide it up/down with left/right or forward/back. The arrows and rings work as before.
- **Part looks like the model.** A floating part is the same resin grey as the model with a blue outline (orange outline when set to cut), so it is easy to see against the model. The red overlap marking is unchanged.
- **UPLOAD A PART** is now at the top of the EDIT card whatever tool is open; it switches to Paste part and places the part on top of the model.
- **Select tool brings the handles back.** With Select (or Paste part) a floating part shows its arrows, rings, squares and +/- again, and a waiting part is picked up automatically when you switch to the tool or click it.

## v2.343
- **DOWNLOAD PIECE (STL).** In the EDIT card, under DELETE / COPY: with a loop drawn (or a piece touched with the wand), this saves just the part inside the red area as its own STL, at the size it has on your model. The model is not changed. A floating green piece has the same button on its pad. A piece cut from a model with open edges is an open shell. You can open the saved file again later with Paste part, or add it to the library.

## v2.342
- **Piece library.** With a piece floating (copied with the Lasso, or opened from the library), press **ADD TO LIBRARY** and give it a name, such as "Paul's dagger". **LIBRARY** opens a grid of pictures; click one to add it to the workspace beside the model at the size you saved it, then move, turn, resize and WELD IT as usual. Rename (pencil) and delete (x) are on each tile. The library lives in this browser, so it survives reloads but not a different computer or cleared site data.
- **COPY works on a model with open edges.** Before, COPY on a leaky sculpt gave a red error and told you to run FIX IT. Now it lifts out the surface under your loop as an open shell, so you can keep it in the library or move it. To weld a piece on, the model it goes onto must be closed (FIX IT first); CUT and the shape tools still need a closed model.

## v2.341
- **SAVE PROJECT / LOAD PROJECT** (top of the EDIT panel). One `.shrinkproject` file holds the model as it is now (edits, shrink, hollow and all) and every floating piece you are holding, with their places and sizes. It works at any point, even before a SHRINK. Open it with LOAD PROJECT, or choose / drop it on the start screen. After loading, DOWNLOAD works straight away.
- SAVE PIECES / LOAD PIECES and the "also save my pieces" tick box are gone: the project holds the pieces.
- Not in a project: undo history, and the original upload (so Compare and RESET ALL EDITS treat the saved model as the starting point).

## v2.340
- **The Lasso / Razor selection now stays when you turn the camera.** The red area stays on the model while you orbit, so you can look round the back before pressing DELETE, COPY or CUT OFF. Only the flat outline you drew on the screen disappears. The cut still uses the view you drew it in. Draw a new loop, press Esc or change tool to clear it.

## v2.339
- **Finished height is now really above the green button.** It was meant to be there since v2.330 but stayed hidden inside ADVANCED (it was moved before the page had built it). The height box and RESIZE now sit at the top of the right-hand column.
- **HOLLOW IT: move the drain holes.** New sliders "Holes left / right" and "Holes forward / back" (-50% to +50% of the model size). The first hole lands on the nearest spot on the base with hollow space above it; the second stays as far from it as possible. The default first hole is now centred on the base. Changing a slider re-runs the hollow.

## v2.333
- **Small-model warning.** If a model reads under 30 mm tall (it is lifted to 30 mm on open), the first press of SHRINK or the green QUICK-FIX button shows a pop-up: "This model is only X mm high. Adjust the height in advance, before shrinking." SET THE HEIGHT jumps to the Finished height box; SHRINK ANYWAY carries on. It asks once per model, never if you have already typed a height, and never in BATCH.

## v2.332
- **Alt + left mouse turns the camera while an EDIT tool is on.** A plain left press still belongs to the tool (loop, razor, sculpt, grabbing a piece); with Alt held the drag orbits the model, so you can look around while selecting. Ctrl/Cmd + drag still works too.

## v2.331
- **SHRINK now keeps 50% of the triangles** instead of searching for the smallest version that still looks the same (that search lost too much detail). It goes through the same path as the Detail slider, so the slider shows 50 and you can move it up or down afterwards, then download. Do not press SHRINK again after moving the slider: it starts again from the original at 50%.
- If a model is still too big to fuse after 50%, QUICK-FIX keeps just enough triangles to fuse (about 90% of the fuse limit) and says so.
- Developers: `window.__shrinkShrinkTarget` sets the percentage; `0` brings back the old automatic search.

## v2.330
- **Finished height** (the box and its slider, with the RESIZE button) moved out of ADVANCED to the right-hand column, above the green SHRINK button. Uniform, Width and Depth stay in ADVANCED.

## v2.329
- New **Select** tool (first in the EDIT tool row). Click a green floating piece to pick it whole (it glows), drag it to move it, and use the pad (**COPY PIECE**, **DELETE PIECE**, **WELD IT**, **WELD ALL**) or Ctrl/Cmd+C, Delete and Ctrl/Cmd+V. Unlike Paste part it has no file chooser and no arrows / rings, so it stays out of the way.

## v2.328
- **Floating pieces survive.** Opening another model no longer throws the green floating pieces away, so you can cut pieces off one model and weld them onto the next.
- **SAVE PIECES / LOAD PIECES** at the top of the EDIT panel save every floating piece (shape, size, turn, position, Join/Cut) to a `.shrinkparts` file and bring them back in any later session.
- **DOWNLOAD IT keeps them too.** While pieces are floating a tick box "Also save my floating pieces" appears under DOWNLOAD IT (ticked). The solid STL downloads exactly as before (the floating pieces are never in it) and the `.shrinkparts` file downloads beside it.
- Positions are relative to the middle of the model they were saved against.

## v2.327
- The X / Y / Z arrows on the green piece are much longer (2.2 x the piece's radius instead of 1.3) and thicker, so they are easier to grab. The rings are unchanged.

## v2.326
- Cut or copied pieces now **stay floating in green until you press WELD IT**. Cut or copy as many as you like: each new piece floats beside the others instead of replacing them.
- **Click a green piece to pick it**: the picked one glows and gets the arrows, rings and − / +. Drag it to move it. The others wait, dimmer.
- New buttons: **COPY PIECE** (Ctrl/Cmd+C) makes another green piece like the picked one, **DELETE PIECE** (Delete) throws it away, **WELD IT** (Ctrl/Cmd+V) joins the picked piece on, **WELD ALL** joins every floating piece. The pad says how many are floating.
- The floating pieces stay on screen while you use the Lasso, Razor or other tools. (To grab one with the mouse, pick the Paste part tool.)

## v2.325
- The MOVE / TURN / SIZE buttons are gone. The handles are now **on the green piece**: three little arrows (red X, green Y, blue Z) slide it along that axis, three rings turn it (green = yaw, red = pitch, blue = roll), and **−** / **+** sitting on the piece make it smaller or bigger (the + and − keys do the same). Dragging the piece itself still moves it (Shift = nearer / farther).

## v2.324
- The first time you open EDIT the **Lasso** is already selected, so you can draw straight away. After that it remembers the tool you last used.

## v2.323
- Pasting a part: where the floating part overlaps the model it now turns **red**, so you can see it is joined there. A note in the pad says "Red = where it overlaps the model, so it will be joined there", or "Not touching the model yet" when it would stay a separate piece (and, for a Cut part, what will be cut away). It updates a moment after you stop moving the part. Models over 1,000,000 triangles do not show it.
- While the EDIT panel is open, the right-hand health box, SHRINK and DOWNLOAD modules step aside to give the model more room. They come back when you close EDIT.

## v2.322
- The MOVE / TURN / SIZE pad for a copied or cut part now sits at the top of the EDIT panel instead of the bottom-right corner of the 3D view, which could be below the visible screen. It shows as soon as a part is waiting.

## v2.321
- **EDIT** is now a button on the top menu, right of ADVANCED. Its tools (Lasso, Razor, Sculpt, Shape, Paste part, Slice) drop down in their own panel over the viewer, so the ADVANCED column can stay closed and the model keeps the room. Press EDIT again or the ✕ to fold it away. The old "1 · EDIT / 2 · SHRINK & FINISH" tabs in the side card are gone; that card is just the finish tools now.

## v2.320
- EDIT tab keyboard shortcuts (not while typing in a box): **Ctrl/⌘+Z** undo, **Delete** (or Backspace) removes the red part, **Ctrl/⌘+C** copies it, **Ctrl/⌘+X** cuts it off and keeps it, **Ctrl/⌘+V** places the floating part, **+ / −** make the Sculpt tip larger / smaller, and **X / Y / Z** turn the floating part about that axis (hold Shift for the other way; the step follows the pad's Fine / Medium / Big setting).

## v2.319
- Pasting a part: the green ghost is now always visible (a see-through copy shows even where the part sits inside or behind the model, a solid one where it is in front). A COPY now starts beside its source instead of hidden inside it; CUT OFF & KEEP still starts in its own hole.
- You can now grab the ghost with the mouse. The pad has **MOVE / TURN / SIZE**: MOVE drags it across the screen (hold Shift to push it nearer or farther), TURN spins it like a ball, SIZE enlarges (drag up) or reduces (drag down). The arrow buttons still work. Click and drag anywhere else to turn the model as usual.

## v2.318
- Lasso: the "How deep" choice is now **Which part**, and the default is **Nearest part (auto)**. Only the part closest to you under the loop is taken (a hand held up in front of a body), found from a gap in the distances behind the loop. The other choices read **Everything under the loop** and **Half way through**. The red preview shows exactly that nearest layer. The razor still cuts right through.
- DELETE now works on models over 1,000,000 triangles (up to 2,500,000) by removing the red triangles directly. That leaves an open hole, and the result message says to press FIX IT. COPY and CUT OFF still need under 1,000,000 and now say so.
- A failed cut or copy now also shows a red message in the viewer, because the text under the tool was easy to miss.

## v2.317
- The "too many triangles" warning in the EDIT tab now depends on the tool. Tools that use Manifold (lasso cut, razor, shape, paste part, slice) still need under 1,000,000 triangles and say which tool is blocked. **Sculpt** and the lasso with **Grab the whole loose piece** work on the mesh itself, so their limit is now 2,500,000 (was 1,500,000 for Sculpt). No tool selected: no warning. The "open edges, press FIX IT" warning only appears for the Manifold tools.

## v2.316
- EDIT tab: new **Sculpt** brush, like clay. Pick **Smooth** (blends lined faces, rough scans), **Pull out** (raises the surface) or **Push in** (presses it), set the **Tip size** in mm and the **Strength**, and paint on the model; a blue ring shows the tip. Ctrl / ⌘ + drag turns the model. Each stroke is one UNDO step (RESET ALL EDITS undoes them all).
- It moves the model's own vertices (no Manifold, so no repair first and the triangle count never changes). Sculpt before SHRINK, while there are plenty of triangles.

## v2.315
- Lasso / Razor: new tick box **Grab the whole loose piece**. Touch a separate shell (a horn, a leaf, a floating bit) with the loop and the whole piece turns red; DELETE removes it, COPY / CUT OFF & KEEP sends it to the paste pad. It works straight on the mesh (no Manifold), so it is quick and exact, and the model needs no repair first. On a model that is one connected piece it says so and changes nothing. It does not detect a branch that is fused into the body; use the normal loop for that.

## v2.314
- Lasso / Razor: when you finish a loop, the part of the model inside it turns **red** (what DELETE / CUT OFF will take). Changing "How deep" updates the red; Esc, a new loop, leaving the EDIT tab or doing the cut clears it. If nothing is under the loop it says so. The red is a `shrinkLassoRed` group in the viewer scene (never under the model, so it is not exported).

## v2.313
- EDIT tab rebuilt around two simple tools. The pink/orange Brush is gone (clay.js stays in the repo, switched off).
- **Lasso**: hold the mouse down and draw a loop round a part, then **DELETE** (or the Delete key) or **COPY**. Esc clears the loop, a second Esc puts the tool down; Ctrl / ⌘ + drag still turns the model. "How deep" picks front half only or right through.
- **Razor** (razor-blade cursor): same loop, cuts straight through; **CUT OFF** removes the piece, **CUT OFF & KEEP** takes it with you to paste. The hole is always closed flat (Manifold keeps the result a solid).
- A copied or cut piece pops up an **arrow pad** over the model: move up / down / left / right, nearer / farther, bigger / smaller, tilt and spin, in fine / medium / big steps, then **PLACE IT** (or CANCEL). An uploaded part now sits on top of the model first. The numeric boxes moved into a folded "Exact numbers".
- The old Copy / cut box tool is replaced by the lasso. Engine: `edit-core.js` `lassoPrism` / `lassoRegion`, `fuse-export.js` `editModel(model, {lasso})`. Tests E12–E19, ED10–ED25.
- Fixed: a copied piece's start position was read after its points had been centred, so it pasted at the model's middle height.

## v2.312
- EDIT tab: new **Copy / cut** tool. Put the blue box around a piece (an arm, a head, a horn), then **COPY** (the model stays as it is) or **CUT OUT** (the piece is taken out of the model). The piece goes straight into the Paste part tool, starting exactly where it came from, set to Join; move it, turn it or change its height and press **PASTE PART ON**. The Part tool is now called **Paste part** and also takes files, as before.
- A tool can be put down: click the pressed tool again, or press Esc (also puts the Brush down). With no tool selected nothing is previewed.
- **RESET ALL EDITS** (next to UNDO LAST EDIT): back to the model as it was before the first edit; also clears brush strokes, the loaded part and the tool settings.

## v2.311
- EDIT tab: new **Part** tool. Choose an STL, OBJ, PLY or GLB file (a closed solid, e.g. a new head), set its height in mm, turn and move it (a green ghost previews it), then **JOIN PART ON** or **CUT PART OUT**. **SIT ON TOP** drops it onto the top of the model, centred and sunk 1 mm so it fuses; **CENTRE** puts it in the middle. To replace a head: slice the old head off, then add the new one. Undoable like the other edits.

## v2.310
- EDIT tab: the tool (Brush / Shape / Slice off), the shape (cube, ball, cylinder, cone) and Join / Cut are now icon buttons (the old drop-downs stay in the page, hidden, for the tests and BATCH). ADD / CARVE on the Brush have icons too.
- Brush: a ring the size of the brush tip follows the mouse over the model (pink for ADD, orange for CARVE) with its width in mm. The size slider is now "Tip size" (the width, 1 to 30 mm, default 6; it used to be the radius).

## v2.309
- The screen now dims with one word while a job runs: **Checking…** (from the moment a model opens until the first health check has finished), **Shrinking…**, **Fixing…**, **Fusing…**, **Hollowing…**, **Editing…**, **Applying brush…**. During AUTO-SHRINK the word changes between steps. The old "This is a complex one!" note is gone.

## v2.308
- The side column now has two tabs: **1 · EDIT** (optional, do it first) and **2 · SHRINK & FINISH** (shrink, fix, fuse, hollow; still the default). Same viewer, same working model, same chips.
- New **Brush** tool in the EDIT tab (the old CLAY tool, switched back on and renamed): paint ADD (pink) or CARVE (orange) strokes on the model, then APPLY BRUSH NOW (FIX IT still applies pending strokes). Chip BRUSH. Ctrl/Cmd+drag turns the model, Esc leaves the tool.
- The Edit model card is no longer folded (the tab replaces the fold); its Tool menu is Brush / Shape / Slice off. A hint appears when the model is too big, has open edges (press FIX IT) or is already hollow; editing a hollow model with Shape/Slice is refused.

## v2.307
- New **Edit model** card (folded, above Hollow it). **Shape**: cube, ball, cylinder or cone, sized and moved in mm from the model's centre, **Join** (add on) or **Cut** (make a hole); a pink/orange preview shows where it goes. **Slice off**: cut across height, left/right or front/back at a position and tilt, removing one side (shorten a sword); a blue plane previews it. Both use Manifold, close the cut face, and can be undone (UNDO LAST EDIT, up to 6 steps). Chip: EDITED. Needs a watertight model (run FIX IT / FUSE IT if it says no). New `edit-core.js`; tests `edit.test.mjs`, `edit-ui.test.mjs`.

## v2.306
- HOLLOW card: a Hole size slider (2 to 8 mm across, default 3). Like Wall and Drain holes it rebuilds the hollow model when released, and the result line states the size used. Test HU13.

## v2.305
- HOLLOW: once the model is hollow, letting go of the Wall slider (or changing Drain holes) rebuilds it automatically so the new thickness shows in the cut-away; the cut-away stays where you left it. Test HU12.

## v2.304
- AUTO-SHRINK is grey from the moment a model opens until its first full health check (including the piece count) has finished, then green and it stays green: later re-checks no longer turn it grey again (it used to flicker green / grey / green, inviting early clicks). Test Q2.

## v2.303
- Once a model is hollow, a tall blue CUT slider appears at the left edge of the viewer (right of the ADVANCED column). Drag it down to slice the top away and see inside; it drives the same cut-away as the slider on the Hollow card and the two stay in step. Test HU11.

## v2.302
- A tick box "Hollow it too (saves resin)" under the green AUTO-SHRINK button (off by default). When ticked, AUTO-SHRINK finishes by hollowing (2 mm walls, 2 drain holes) after levelling and centring, so most people no longer need ADVANCED. Test HU10 (hollow-ui) covers it; clay test C8 allows the tick box between AUTO-SHRINK and DOWNLOAD.

## v2.301
- The green main button always reads AUTO-SHRINK (it no longer changes to AUTO-SHRINK AGAIN); after a settings change it reads AUTO-SHRINK — settings changed. Tim: the AGAIN wording was confusing next to SHRINK IT / FIX IT / HOLLOW IT.

## v2.300
- HOLLOW IT: the result line (resin volume before and after in ml, percentage saved, drain holes) is shown in the compact view; it was being hidden with the other tools' result text.

## v2.299
- Tim asked to undo the per-card colour tints of v2.297/v2.298: notes, results and dropdowns are back to the standard dark look, and the compact view hides the SHRINK/FIX/FUSE result text again.

## v2.298
- SHRINK, FIX and FUSE result messages show again in the compact view once that tool has run, in the card's own tint (HOLLOW already did).

## v2.297
- Tool cards (SHRINK green, FIX red, FUSE purple, HOLLOW teal): the note, result message and dropdowns inside each card now use a dark tint of that card's colour.

## v2.296
- HOLLOW IT card: a short note explains why to hollow (less resin, lighter) and why drain holes matter.

## v2.295
- HOLLOW IT is now visible to everyone (after SHRINK). `?hollow=0` in the address hides it.

## v2.294
- HOLLOW IT: pressing it again (after changing the wall) now starts from the solid you had before hollowing, not from the already hollow shell, which used to dig into the wall and leave only thin skins. The cut-away now shows the walls in blue (a blue back-face copy in the viewer scene, never part of the model or an export).

## v2.293
- HOLLOW IT merged into main (built as v2.281 on branch `hollow`). Hidden unless the address has `?hollow=1`: teal Hollow it card after SHRINK, wall thickness, drain holes, cut-away slider, HOLLOW change chip. Merged on top of v2.292.

## v2.292
- Fixed GLB uploads forcing the app into Gaming when 3D Printing was selected. The chosen tab is now respected, including uploads from the start screen; STL/OBJ/PLY still default to printing.
- Fixed MODEL HEALTH remaining stuck on “Checking…” when no health summary is available. For very large GLB files (over 400,000 triangles), expensive exact topology checks are deferred/skipped in the initial UI so conversion controls and AUTO-SHRINK remain responsive; the card says this explicitly rather than claiming health is 100/100.
- “Other formats / Convert” is now available for a loaded model before running AUTO-SHRINK, offering OBJ (Cinema 4D R25), GLB, 3MF and USDZ. The main DOWNLOAD button still requires a finished print workflow. OBJ is geometry-only; materials/textures are not exported.

## v2.291
- Renamed the main automatic action beneath MODEL HEALTH from SHRINK to AUTO-SHRINK. After an optimisation it reads AUTO-SHRINK AGAIN, or AUTO-SHRINK AGAIN — Changes made when printer or size settings have changed.

## v2.290
- Removed the confusing second DOWNLOAD IT and GLB buttons from the ADVANCED panel in 3D Printing. The existing hidden export controls remain in the DOM so BATCH, split export and other integrations still work.
- The visible DOWNLOAD below MODEL HEALTH is the only main download button, greyed out until initial automatic SHRINK completes or a manual detail update settles; printer/size changes require SHRINK AGAIN first.
- After a completed run the main action reads SHRINK AGAIN (or SHRINK AGAIN — Changes made when settings require another automatic pass). Optional other formats also follow DOWNLOAD readiness.

## v2.289
- Clear all-in-one workflow: open a model, press SHRINK (automatically optimises, repairs and attempts fuse), then DOWNLOAD. The DOWNLOAD button stays disabled until a completed run.
- Changing finished size, printer or custom printer detail after optimisation disables DOWNLOAD and changes the main button to “SHRINK AGAIN — Changes made”. Previous automatic re-SHRINK after a height change has been removed so the user chooses when to start again.
- Manual Detail kept adjustments are different: DOWNLOAD is temporarily disabled while the live preview updates, then becomes available for the chosen detail without requiring automatic SHRINK again.
- BATCH still uses the same automatic SHRINK and downloadable result; a status message by the buttons explains the current action.

## v2.288
- Aligned the horizontal ADVANCED button with Compare, Detail loss, Wireframe and Reset view in the viewer's normal toolbar flex row, instead of positioning it over the other buttons.
- Controls now align neatly, with wrapping available on smaller windows; the advanced panel toggle keeps its existing behaviour.

## v2.287
- Hid the redundant Original/Reduced segmented switch in 3D Printing (the Compare control remains visible, and the viewer's underlying controls are preserved for functionality). Gaming mode is unchanged.
- Moved the horizontal green ADVANCED toggle higher into the cleared upper-left viewer toolbar position, aligned neatly with the Compare controls.

## v2.286
- Moved the ADVANCED toggle into the upper-left of the 3D viewer, beneath the Original/Reduced controls, as a small horizontal green button. It no longer sits above the workspace or appears as a vertical sidebar tab.
- Kept the existing advanced panel expand/collapse behaviour and full-width viewer when collapsed.

## v2.285
- Repositioned the ADVANCED open/close toggle as a compact horizontal green button at the top-left of the main 3D Printing workspace, no sideways writing.
- When ADVANCED is collapsed the old 38 px left-hand sidebar column disappears, allowing the viewer to span the full available width. The toggle continues to expand and collapse the existing tools panel.

## v2.284
- After automatic SHRINK, changing the finished Height (including uniform scaling) triggers a fresh printer-based optimisation after a 1-second pause, using the original model rather than cumulatively simplifying the reduced mesh.
- Initial model size fitting and BATCH setup do not trigger redundant optimisation; changing height before the first SHRINK remains a normal setup action. The RESIZE tooltip now describes the automatic follow-up.

## v2.283
- Returned 3D Printing SHRINK to automatic optimisation using the selected printer's detail tolerance and finished height; removed the fixed 70% minimum. BATCH uses the same algorithm via QUICK-FIX.
- A second automatic SHRINK starts from the original upload rather than repeatedly simplifying an already reduced mesh. Manual Detail kept adjustments can restore additional triangles from the original; DOWNLOAD does not re-run automatic optimisation.
- Fixed footer Diagnostics overlay closing: ×, Escape and clicking outside now hide the overlay correctly, including its blocking backdrop (inline display:flex had overridden the hidden attribute).

## v2.282
- 3D Printing SHRINK now retains at least 70% of the original model's triangles during automatic optimisation, instead of searching as low as 1%. Gaming mode retains its existing behaviour.
- Repeated SHRINK presses use the original upload as the reference for the automatic 70% limit; if the working model has already dropped below that level, automatic SHRINK first restarts from the original.
- The Detail kept slider remains manually adjustable over its full range, including below 70%; after manual adjustment, DOWNLOAD saves the chosen result without running automatic SHRINK again.
- BATCH uses the same automatic print SHRINK limit because its QUICK-FIX invokes the shared SHRINK operation. Automatic reduction may retain more than 70% if quality checks require it.

## v2.281
- Fixed the automatic 30 mm minimum through SHRINK and DOWNLOAD: the guard now runs after the working mesh is replaced and immediately before STL export, and resynchronises the hidden native export height with the visible Finished height.
- Automatic sizing is tracked separately from deliberate Height, Width, Depth, or scale edits, so a manually selected size under 30 mm is preserved. BATCH's default “as uploaded” sizing remains automatic; a specified BATCH height remains manual.
- Diagnostics now include displayed height, native export height and automatic/manual sizing status to help identify unit mismatches.

This file records user-facing workflow and architecture changes. Git history remains the authoritative line-by-line record.

## v2.281 (test branch `hollow`)
- New HOLLOW IT card (only with `?hollow=1` in the address, and only after SHRINK): hollows the model for resin with a wall of 1-5 mm (default 2) and 0-2 drain holes in the base, shows resin volume saved, and a cut-away slider to look inside. The outside surface is untouched: the cavity comes from a coarse inward offset and is subtracted with Manifold. `hollow-core.js`, tests `hollow.test.mjs` and `hollow-ui.test.mjs`.

## v2.280
- Safety net for the 30 mm minimum: 0.6 s and 1.5 s after a model opens, a Height under 30 mm is raised to 30. BATCH's "keep each model's own size" now also raises under-30 mm models to 30 (it used to write 2.8).

## v2.279
- Detail kept at 100% now always restores the untouched upload even after a first slider move (the reducer used to be re-based on the fixed/fused model, so 100% meant 100% of the processed one: 231k of 1.47M triangles). The slider also shows the processed model's real share. Compare lines the original up with the working model (bottom and centre) so the split cuts through the same place.
- The RESIZE button glows when you change the Height, until you press it.

## v2.278
- A green tick appears on the SHRINK IT, FIX IT and FUSE IT buttons in ADVANCED once that step has been done on the model (it follows the CHANGES chips, so it clears if 100% detail restores the original).

## v2.277
- DOWNLOAD IT shows what it will export right now under its name (e.g. "70% detail · 42 mm"), updating as the slider or height changes.

## v2.276
- Detail kept at 100% now always shows the untouched upload. Before, if FIX/FUSE had barely changed the triangle count, 100% kept the fixed/fused model, whose shading (crease normals) and welded surface look different from the original.

## v2.275
- The start screen is one button again: "Choose a model file" (or drop a file anywhere on it). The file type picks the tools: GLB opens the game tools, STL/OBJ/PLY open 3D Print. The Home / 3D Printing / Gaming tabs still switch by hand, and BATCH UPLOAD shows on Home.

## v2.274
- A model that reads under 30 mm tall is brought up to 30 mm; 30 mm and taller keep their own height.
- Went back to the full SHRINK: the big button shrinks, fixes, fuses, levels and centres again (the v2.271 shrink-only change is undone). FIX IT and FUSE IT stay as their own buttons. The v2.270 Detail kept behaviour is kept.

## v2.270
- Detail kept is always a percentage of the ORIGINAL upload. After FIX IT / FUSE IT / QUICK-FIX it shows what the processed model holds (e.g. 1.1% for 15,958 of 1,469,542 triangles) instead of 100% of an already-reduced model. Dragging it above that goes back to the original model (FIX IT and FUSE IT are undone, the note says so), so 100% really is the full original detail; below it still reduces the processed model. Internals: `detailScale` in print-v2-ui.js maps the shown value to the reducer's own % of its (rebased) model.

## v2.269
- Fix: Detail kept showed 100% right after opening a model. The v2.267 "100% = the processed model" reset also fired on a freshly opened model; it now only applies after FIX IT / FUSE IT / CLAY / rebuild has really replaced the model.

## v2.268
- A newly opened model always starts at the recommended Detail kept of 70%, and the 3D view is reduced to match (it used to preview 50% while the slider read 70, and after a reload the browser put back whatever value you had left, such as 100%). The two Detail inputs in index.html now have `autocomplete="off"` so the browser cannot restore them.

## v2.267
- A model that reads under 10 mm or over 500 mm no longer fills the Height box with that number (it is almost certainly not in mm; a 2.8 mm dog made SHRINK keep only 1% of the triangles). The normal finished height stays instead.
- After FIX IT / FUSE IT / QUICK-FIX has made a new working model, Detail kept shows 100% with a note ("100% now means this processed model") instead of a leftover value such as 1%; dragging it used to count from the already-reduced model without saying so.

## v2.266
- Download file names are now just `name-SHRINK-71mm.stl` (SHRINK only if SHRINK ran, then the height). The `-16K`, `-FIXED`, `-FUSED`, `-CLAY`, `-REBUILT` parts are gone. In BATCH the optional set name still goes in front: `BOD set of 9 - Tarak-SHRINK-71mm.stl`.

## v2.265
- Undid v2.264: the BATCH window is back at the left edge. The BATCH UPLOAD button row under the drop zone is centred instead (that was the thing sitting off to the left).

## v2.264
- The BATCH window opens centred horizontally instead of at the left edge.

## v2.263
- BATCH: new **Set name (optional)** box at the top of the BATCH window. The name becomes the ZIP's name and a prefix on every file inside it, so "BOD set of 9" gives `BOD set of 9.zip` containing `BOD set of 9 - Tarak-SHRUNK-16K-FIXED-FUSED-71mm.stl` and so on (each model keeps its own name and the usual details). Empty = the old `shrink-batch-N-files.zip`. Applied when the ZIP is made, so it can be changed after the batch has run.

## v2.262
- A resin model always opens on 16K. Only FDM and Custom are remembered between models; an 8K/4K pick, or the automatic 16K/8K switch from a hand-set Detail kept, applies to the current model only.

## v2.261
- The Printer detail dropdown (Resin 16K / 8K fine / 8K / 4K, FDM, Custom) is visible again, directly above Detail kept. It had been moved into the hidden legacy block when the one big card was built, so the printer could not be changed from the screen.

## v2.260
- Under Detail kept: two buttons, **16K** and **8K** ("Smallest safe for"). A click selects that printer detail and runs the automatic search, so the slider jumps to the smallest level that still prints safely for it.
- Dragging Detail kept by hand: after each measurement the result says what it still prints safely at ("30% kept · 8K" or "below 8K"). On a 16K/8K printer the printer label switches between 16K and 8K to match (16K needs 99.5% of the surface within 0.018 mm, 8K 99% within 0.05 mm). live-ui.js fires `shrink:measured` with the p99/p99.5 movement in mm.

## v2.259
- Moving Detail kept by hand after SHRINK no longer leaves "16K" on the File size row, the "Reduced from" note or the download name (the tag described the automatic result). They now say e.g. "30% kept" until the next SHRINK finds its own level.

## v2.258
- After SHRINK finds its level, the Detail kept slider and number now show the real kept percentage (they stayed at the default 70). A note under them says why: "Limited by the printer detail…" when 50% or more was kept, otherwise "Smallest size that keeps 99.5% of the surface within 0.018 mm". live-ui.js fires `shrink:auto-found`; print-v2-ui.js listens (sets values without an input event, so the reducer is not re-run).

## v2.257
- MODEL HEALTH box: new first row "Height" (mm, from the Finished height box, updates as you change it).

## v2.256
- A newly opened model now starts at its own height in the Finished height box (STL/OBJ units are mm, a GLB is metres, clamped to 1 to 500 mm) instead of a fixed 75 mm. BATCH already did this when its Height field is blank, and still sets its own value afterwards. `window.__shrinkFitHeight()`.

## v2.255
- The big SHRINK and DOWNLOAD buttons (and SHRINK IT / FUSE IT / FIX IT / DOWNLOAD IT) stay grey for the whole run instead of flashing green between steps, in single and BATCH. `setWorking()` marks `<body data-v2-work>`; one CSS rule at the end of print-v2-ui.css does the rest.
- Processing no longer waits on `requestAnimationFrame` alone (it stops in a hidden or covered tab, which froze QUICK-FIX and BATCH until the window was looked at again). Every such wait now also ends on a 60 ms timer: print-v2-ui, fuse-export, split-print, split-fallback, bvh-support, clay, app.

## v2.254
- Removed Make watertight (its button, the batch row button, `makeWatertightCopy` and its tests): it always cost too much detail, and the 250-edge allowance means almost nothing needs it. The voxel rebuild file `watertight-remesh.js` stays only because the switched-off CLAY tool imports it.
- Removed the v2.248 surface-piece fuse route (`solidFromComponents`) and its test: it never fused a real model. A model that is already one watertight piece now just says "nothing to fuse" (v2.253).

## v2.253
- QUICK-FIX no longer reports a failure when the model is already ONE watertight piece (no open edges, at most a few flipped faces) and Manifold merely refuses it: the step says "Already one solid piece: nothing to fuse" and the verdict reads "ONE SOLID PIECE (nothing to fuse)". Tarak: 53,848 triangles, 9 flipped faces, repeatable "Not manifold" on every run. The extra repair passes could not remove those 9, and slicers accept them.

## v2.252
- The extra repair passes after shrinking now run while health is below 100 (was below 95) and keep improving. Tarak ended at 95 with 9 flipped faces and its fuse failed with "Not manifold"; flipped faces are what Manifold cannot take.

## v2.251
- QUICK-FIX's repair step after shrinking now retries (up to two more passes) while the health score keeps improving and is still below 95. Tamara in a batch ended at health 45 (14 open edges) and was not fused, while the same file alone reached 100.
- BATCH now starts each file like a person does: it waits until the health check belongs to the newly opened model (not a leftover "ready" from the previous file) and pauses briefly before pressing QUICK-FIX, so batch and single runs take the same path.

## v2.250
- Honest QUICK-FIX verdict: a model that is one piece but whose FUSE IT step failed used to read "FUSED into one solid"; it now says "ONE PIECE, but the fuse step could not finish". The diagnostics also stop showing the previous file's last fuse/verdict.

## v2.249
- Fewer warnings: a watertight model (no open edges) with up to 250 stray non-manifold edges / flipped faces together (was 10) now counts as fine to print: green in the health box and BATCH, no red box, no "NOT FULLY FIXED" verdict and no "Make watertight" nudge. Real holes (open edges) and bigger tangles still warn.

## v2.248
- FUSE IT has a new last-resort route for meshes Manifold rejects as "Not manifold" (the minotaur: 15 non-manifold edges, 5 flipped faces, 81 pieces): the triangles are cut into surface pieces joined only through edges shared by exactly two triangles, each piece is turned the same way round and made into its own solid, and the pieces are unioned. A piece that still fails is dropped only if it is a speck (under 1% of the triangles); otherwise the old message is shown, now with the reason. Untested on the real minotaur (not available here).

## v2.247
- A small "Diagnostics" link in the footer (single model and batch): opens one text box with the full report (copied to the clipboard). The Shift-click on the BATCH title still works.

## v2.246
- Batch diagnostic showed SHRINK silently doing nothing on some models (zombie, mud monster, monk, reacher, skeleton went out unreduced: file bytes identical to the input). `shrinkModel()` now waits (up to 90 s) for the SHRINK engine button and the health check, and fails loudly ("Could not shrink (...)") instead of returning quietly. The reason is in the diagnostic as `shrinkNote`; stale piece info no longer leaks between files.

## v2.245
- Secret batch diagnostic: Shift-click the BATCH title for a text box (also copied to the clipboard) with one JSON entry per file: triangles before/after, size in units and mm, quality and detail used, pieces, fuse result, file bytes in/out, seconds, health.

## v2.244
- Splitting is back: a folded "Split into parts" section above DOWNLOAD IT (2 parts, 3 parts, auto by height; flat cut or pegs; cut height; peg settings). Default is still one STL.
- The 3D view always fills the whole width of the window: the page is no longer capped at 1500 px wide once a model is open, ADVANCED stays a side column of its normal width and the view takes everything else; closed, it takes the lot.
- Removed the yellow "Too many triangles to fuse" banner (too confusing). FUSE IT still declines very large models in its own card.

## v2.243
- The SHRINK 3D logo (top left) now always goes to the Home screen (asks first if a model is open).
- Reloading the page always opens Home. A shared `#gaming` / `#3d-printing` link still opens that tab on a fresh visit. The saved start-screen choice is gone.

## v2.242
- The BATCH window (the list of models) now sits on the **left**, on the start screen and beside a loaded model.
- The Home / 3D Printing / Gaming tabs are now **always at the top**, also while a model is open. Clicking another tab with a model open asks first, because switching closes the model; the tab you are on does nothing.

## v2.241
- The 3D Printing card now shows a little green resin printer (an inline drawing, no image file) instead of the printer emoji.

## v2.240
- **Tabs in the top bar**: Home (the two big cards), 3D Printing and Gaming. They replace the small "switch" link and hide once a model is open.
- **Shareable links**: each tab has an address you can share, `#home`, `#3d-printing` and `#gaming` (for example `https://gunpowderstudios.github.io/shrink/#3d-printing`). The address bar follows the tab, and Back / Forward move between tabs. A link opens that tab without changing the visitor's remembered choice.

## v2.239
- **Start screen**: opening SHRINK now asks *What are you making?* with two big cards, **Gaming** and **3D Printing**. The choice is remembered on that browser; a small "Gaming · switch" / "3D Printing · switch" link in the top bar (before a model is open) brings the choice back. BATCH UPLOAD now only shows under 3D Printing.
- Clear-out: deleted the old Simple wizard (`simple-*.js/css`, not loaded since v2.38), the Racer preset (`racer.js`, `racer-core.js`, its target and its hook in `app.js`) and their tests (preflight, post-reduce, normals, racer). Old notes moved from CLAUDE.md to `ARCHIVE.md`; CLAUDE.md is about a fifth shorter. CLAY and the split/peg engine are still in the repo on purpose.

## v2.238
- Fixed: on the start screen the BATCH window was built inside the (hidden) 3D viewer, so it never appeared and queued files went nowhere. It now floats on the page until a model is open.
- The BATCH button in the top bar is gone; **BATCH UPLOAD** under the drop zone opens the window.

## v2.237
- Choosing or dropping **several files** on the main upload screen (STL, OBJ, PLY or GLB) now opens BATCH with all of them queued; before, only the first file opened and the rest were ignored. One file still opens as normal. Gaming mode still opens one GLB at a time.

## v2.236
- The little "download GLB" link under DOWNLOAD is now an **Other formats** drop-down: GLB, OBJ, **3MF** (new: millimetres, Z-up, opens straight in slicers) and **USDZ** (new: metres, Y-up, for Apple Quick Look / AR). Like the STL they are the working model at the Height you set; no colours or textures.
- The folding tab on the left now just says **ADVANCED**, open or closed.
- New `export-formats.js` (no DOM) and `tests/formats.test.mjs`.

## v2.235
- The big green all-in-one button (was DO EVERYTHING in the top bar) is now called **SHRINK** and sits under the health box on the right of the 3D view; the white "Reduced from…" note sits under it. The red DOWNLOAD button (grey until SHRINK has finished, then red) now sits under SHRINK, with a small "download GLB" link under it. The note is one message: old MB in red, new MB in green, and the triangle counts on a second line. RELOAD stays in the top bar. Same ids (`#v2MagicBtn`, `#v2MagicDownload`), so BATCH is unchanged.

## v2.234
- The two sections are now named **Gaming** and **3D Printing** (the 3D Printing label and status line used to say just "Printing" / "Print mode").

## v2.233
- Web / mobile now aims for a fixed ~60,000 triangles (about 100,000 vertices) instead of a percentage; a model already below that is left alone. Colour and normal maps are saved at 1024 px and data maps (metallic/roughness, AO) at 512 px (the existing half-size option, on by default), all WebP. After optimising, a status warning appears if a Web / mobile file is over 120,000 vertices or 2 MB.

## v2.232
- Game downloads now carry the settings in the file name: `bus-SHRINK-30pct-1024px.glb` (Detail kept, then largest texture size). Re-opening such a file does not stack the tags.

## v2.231
- Web / mobile target now keeps 30% of the original triangles (was a fixed ~25,000, which crinkled car panels up close) with 1024 px WebP textures at quality 85. The Detail slider still moves it, so 50% is one drag away.

## v2.230
- Racer preset removed from the Game targets (Web / mobile, PC / console and Close-up / hero remain). `racer.js` is no longer loaded; the racer files and tests stay in the repo, dormant.

## v2.229
- Car wheels panel: every adjustment slider has twice the range. Forward/back, up/down, axle width and the per-wheel up/down now go to ±200 (was ±100), left/right to ±300 (was ±150), wheel size and tyre width 25–200% (was 50–150% and 40–160%). 100 is still one tyre radius.

## v2.228
- After SHRINK the quality level (e.g. 16K or 8K) is shown next to the size: in the white note ("Reduced from 40 MB to 6 MB (16K)") and on the File size row.

## v2.227
- SHRINK IT is greyed out and cannot be pressed until the health check of the uploaded model has finished (same moment DO EVERYTHING turns green).

## v2.226
- Fix: the white "Reduced from X MB to Y MB" note could sit hidden behind the health box (it measured the box before the rows were drawn). It now follows the box height.

## v2.225
- The **Original** tab now shows your upload in the same position as the reduced model (levelled, centred on the plate, scaled to the Height) instead of wherever the file happened to load. It is put back untouched when you switch away. Nothing you download changes.

## v2.224
- White note under the MODEL HEALTH box: "Reduced from X MB to Y MB" (STL size estimate of the upload versus the current model), shown once the model has fewer triangles than the upload.

## v2.223
- The left panel is always closed when the page loads (the remembered open/closed choice is no longer used). Press the tab to open it.

## v2.222
- The MODEL HEALTH box is out of the side panel: it stays on the right of the 3D view and is always visible. The tools (size, detail, SHRINK/FIX/FUSE, DOWNLOAD IT) stay in the foldable left card.
- The red make-watertight message box is hidden for good (the logic and BATCH are unchanged).

## v2.221
- Saved file names now say what was done: `name-SHRUNK-16K-FIXED-FUSED-75mm.stl`. Only the steps you actually ran appear (SHRUNK with its detail level, FIXED, FUSED, REBUILT), and the height is always last. Resize only gives `name-75mm.stl`.

## v2.220
- The Height section's button is now just **RESIZE** (no download); use the big DOWNLOAD IT at the bottom to save.

## v2.219
- Height section has a **RESIZE ONLY & DOWNLOAD** button: scales the model to the height you typed and saves the STL, without shrinking, fixing or fusing.

## v2.218
- With the left panel folded away, pressing DO EVERYTHING (or any tool) now drops the cascading 0/1 matrix over the 3D view while it works.

## v2.217
- The left panel folds away again (tab "▸ Size, tools & download", choice remembered) and DOWNLOAD IT is full size again.

## v2.216
- Tidy-up: SHRINK / FIX / FUSE are now ordinary small buttons inside the health card; DOWNLOAD IT keeps its red colour but is half the size.

## v2.215
- Print page simplified: the left column is gone. One large MODEL HEALTH card now holds the file size, triangles and health rows, the **Height** (with width and depth following), the **Detail** slider, the SHRINK / FIX / FUSE tools and the big DOWNLOAD IT (with the GLB option).
- Splitting and pegs removed from the page (a model too big for the printer is just scaled to the Height you set). Printer type and the old controls stay hidden so BATCH keeps working.

## v2.214
- MODEL HEALTH box now starts with **File size** (about what the STL will be: 84 bytes + 50 per triangle) and **Triangles**, so you can judge before downloading. It updates after every tool.
- BATCH: only genuine problems get an amber warning. Minor edges ("fine to print") and several clean separate pieces now give a green tick with a short note (e.g. `health 95/100 · 4 minor edges, fine to print · 7 separate pieces, prints fine`). The "Not fused" explanation box only appears when something is really not fixed.

## v2.213
- Print page made clearer: the top QUICK-FIX button is now **DO EVERYTHING (shrink, fix, fuse, centre)** with a tooltip saying you never need it, and a short hint above the tools says to pick just what you need (resize = set the height and DOWNLOAD IT; every tool works alone, in any order). Only wording; ids (`#v2MagicBtn`), behaviour, BATCH and tests are unchanged.

## v2.212
- BATCH UPLOAD is back under the main drop zone on a fresh load (a plainer button than the green one removed in v2.184). It switches to the print tools and opens the BATCH window, exactly like the top-bar BATCH. It disappears once a model is open.

## v2.211
- STL page: "or download as GLB" under DOWNLOAD IT (and a hidden `#saveGlbBtn` next to Save STL/OBJ). It exports the working model (after SHRINK / FIX / FUSE / level) as one GLB in metres, Y-up, scaled to the Height box, named like the STL (`name-SHRINK-16K.glb`). Split pieces and pegs stay STL-only. Goes through `__shrinkCapture` so BATCH sees it. The GLTFExporter path was checked in a real browser in isolation; the whole page was not clicked through (the test harness failed to load the print page).
- Today's v2.202–v2.210 car-export work was reverted (v2.201 behaviour); this release is built on v2.201.

## v2.201
- Game models (GLB) now open with Detail kept at 50% instead of 10%. The target cards and the slider still change it.

## v2.200
- The tools now follow the file: STL/OBJ/PLY opens the 3D print tools, GLB opens the game tools. The two big Game/3D print cards are hidden (still in the DOM for scripts). A GLB shows a small "Use as a print model" link to switch. The saved `shrink-mode` choice is no longer used.
- The collapsed side tab ("Printer, size & tools") is green so it is easy to see and expand.
- Print mode: "Advanced optimisation settings" (Detail kept) is open by default.

## v2.199
- MODEL HEALTH: a handful of stray edges (no open edges, 10 or fewer non-manifold edges and flipped faces together) now scores 95/100 "Good" in green/amber instead of 65 "Needs attention" in red, with a note "N minor edges: your slicer will handle this. Fine to print." Real problems keep their big deductions. The batch rows therefore show "health 95/100 · N minor edges, fine to print".

## v2.198
- The red "This model isn't one clean printable solid" box no longer appears while a BATCH is running, is hidden when the batch ends, and is not shown for a model with no open edges and only a few (10 or fewer) non-manifold edges / flipped faces. Previously the last model's failed Fuse left it on screen even though every row was green.

## v2.197
- BATCH: a few flipped faces (up to 10 together with any non-manifold edges, and no open edges) are now also "fine to print" like a few non-manifold edges, so a model such as the one left at 80/100 with 9 flipped faces no longer stops the list on Make watertight.

## v2.196
- Repair: after closing holes, SHRINK untangles any edge that now has three triangles and closes again (kept only if it leaves fewer problem edges). This targets the "1 non-manifold edge" models that QUICK-FIX left at 65/100. The repair graph cache key moved to 2.196 so browsers pick up the new repair-core.js. Test: stray triangle on a sphere edge in `tests/repair.test.mjs`. Not yet confirmed on the real 44 MB model.
- BATCH rows: the file name no longer gets squeezed to nothing by a long message (the message wraps now).

## v2.195
- BATCH no longer flags a model whose only fault is a handful (10 or fewer) of non-manifold edges with no open edges and no flipped faces: slicers cope with that, and Make watertight would cost far more detail than it saves. The row stays green and says "1 minor edge, fine to print". Real problems still get the amber row and the Make watertight button.

## v2.194
- The "Keep detail" choice is gone from Make watertight: it always starts at High and only drops to Balanced (and, for a single model, Fast) if High cannot make a clean skin. (The select stays in the page, hidden, for tests.)
- Make watertight on a BATCH row opens the file QUICK-FIX already processed (shrunk, levelled) instead of the raw upload, and levels and centres the rebuilt model on the plate again, so it no longer ends up off the build plate.
- Make watertight from a BATCH row no longer falls back to the coarse **Fast** rebuild (it kept the row's file only if High/Balanced produced a clean skin; Fast could quietly shrink a detailed model to a rough one). The row now says which detail was used and the triangle count before and after. The diagnostic report has a "Last Make watertight" line.

## v2.193
- BATCH rows that are still not watertight get a small red **Make watertight** button. It opens the file, rebuilds it, puts the fixed STL in the ZIP in place of the old one (nothing is downloaded) and the row turns green with a tick.
- The single-model Make watertight box moved from the bottom of the viewer to the top-right, the same place as the BATCH window; while BATCH is open it sits at the top inside it. Same button id, same behaviour (`window.__shrinkMakeWatertight` is the same function the row button calls).
- The "complex one" note is a little smaller.

## v2.192
- The "This is a complex one! Hold tight while SHRINK works its magic!" note is now big and in the centre of the screen (it ignores clicks, so nothing underneath is blocked) while QUICK-FIX works on a very detailed model.

## v2.191
- A very detailed model (over 1,000,000 triangles) now shows a note under the top-right buttons while QUICK-FIX works: "This is a complex one! Hold tight while SHRINK works its magic!". It disappears when QUICK-FIX finishes.

## v2.190
- Degenerate (zero-area) triangles no longer take 10 points off the health score or show red. They are still listed, but slicers skip them and they never blocked printing, so a watertight, fused model now reads 100 "Excellent". (They are not deleted: removing a zero-area triangle can open an edge.)

## v2.189
- **Russ's tiger now fuses to one solid in the browser too.** The v2.188 report showed the main body fused but 8 inside-out specks (about -0.01 mm3 each) left over, from the repair fallback path (used when a mesh has a stacked duplicate shell). That path now splits into shells like the main one, and anything under 1e-5 of the biggest volume, or inside-out, is dust and dropped.
- Confirmed in the browser on Russ's real tiger (5,997,284 triangles at 16K): QUICK-FIX shrinks it, repairs it and fuses it to one solid (240,170 triangles), health 100.
- The QUICK-FIX verdict and BATCH no longer call a model "not fixed" just because it has degenerate triangles (they never blocked printing): FIXED means no open, non-manifold or flipped edges.

## v2.188
- **The v2.187 fuse fix never reached browsers.** `fuse-export.js` (and split-print, split-fallback, watertight-remesh) were loaded under a fixed old cache key (`?v=2.63`), so a browser kept running the old fuse after the update. They now load under the page release, so every release refetches them.
- New **COPY DIAGNOSTIC REPORT** button at the top of the Advanced drawer: copies release, which fuse build is loaded, working-model triangles, health, the pieces and their sizes, the last fuse result and recent console warnings, as plain text to paste back.

## v2.187
- **FUSE IT now really fuses STL models.** An STL loads as one mesh holding every shell, and the fuse treated that one mesh as already solid, so overlapping shells inside it were never merged: a model such as Russ's tiger came out of "fused" still in 39 separate pieces. The fuse now splits each mesh into its shells before the union, drops specks with no volume, and the tiger comes out as one solid.
- The FUSED chip tells the truth: "FUSED · 3 PIECES" when pieces remain (they do not touch).

## v2.186
- (v2.185 was the mobile-screen restyle, committed without a note.)
- QUICK-FIX now says plainly whether the model is fixed and fused. The MODEL HEALTH box has a **Pieces** row: "1 (one solid)" in green, or "N (not fused)" in amber (several closed pieces are valid, so it is not a health fault and does not change the score). QUICK-FIX's last line reads e.g. "FIXED · NOT FUSED: 35 separate pieces (it still has too many triangles to fuse)".
- When a model is still over the fuse limit after SHRINK (16K ultra can leave millions of triangles), QUICK-FIX now steps the printer detail down one level at a time (16K, 8K fine, 8K, 4K), shrinks again until it fits, and fuses. The file-name tag shows the level really used; your own saved printer choice is put back for the next model.
- BATCH flags a model that finished with separate pieces ("N separate pieces (not fused)") in amber, with "OPEN it, press FUSE IT".

## v2.184
- The green BATCH button on the load screen is gone. BATCH lives in the top bar next to RELOAD (it is there before a model is loaded too).

## v2.183
- BATCH: a flagged model now gets a plain amber note under its row saying what is NOT fixed (e.g. "13 non-manifold edges") and the three steps: OPEN it, press FIX IT (or Make watertight), then DOWNLOAD. Once the model open in the main window reaches 100/100 the note turns green and says to press DOWNLOAD (top right) to put the fixed file in the ZIP. It also says the ZIP already holds the file if you would rather ignore it.

## v2.182
- Width / Depth (with Uniform unticked): the model now follows as you type. The stretch applies about 0.7 s after you stop typing, on Enter, and when you leave the box. Before, it only happened on Tab/Enter, so it looked as if the box did nothing.
- Width / Depth no longer get stuck greyed out and empty: an empty size measurement (taken while a model was being swapped) is no longer remembered, the boxes re-check a few times, and unticking Uniform or opening the left panel refreshes them.

## v2.181
- The TURN pad is hidden (it was confusing). Its code and tests stay; delete the `#v2TurnPad{display:none}` rule at the end of `print-v2-ui.css` to bring it back. The BATCH window no longer leaves room for it.

## v2.180
- The "MODEL LOADED" strip (with its Change model button) is gone once a model is open; RELOAD does that job. Before a model is loaded the same area is still the drop zone.
- A BATCH button sits in the top bar right after RELOAD (the load-screen BATCH button stays).

## v2.179
- 3D Print screen fits the browser window: on a desktop-sized window (wider than 900 px) with a model loaded, the page no longer scrolls. The viewer takes whatever height is left between the header and the "Model loaded" bar, and the viewer canvas follows it. The opened left panel scrolls inside itself, and if the window is very short the page falls back to scrolling (viewer never smaller than about 340 px). Load screen, Game mode and phones/tablets are unchanged. This is CSS only (`@media(min-width:901px)` block at the end of `print-v2-ui.css`), no JavaScript sizing.

## v2.178
- The Matrix rain in the MODEL HEALTH box now shows whenever SHRINK is working, not only during QUICK-FIX: SHRINK IT, FIX IT, FUSE IT, Make watertight and any health check that takes longer than about a third of a second. It is counted, so nested steps keep it running until the last one ends.

## v2.177
- BATCH window: the × close button is gone. Click the title bar (or the little arrow) to fold the window up to just its header, and again to open it. It is open by default.

## v2.176
- The "Working…" spinner in the MODEL HEALTH box is now Matrix-style green 0s and 1s raining down the box, with "Working…" in a glowing pill in the middle (still at one fixed size until QUICK-FIX finishes; static frame if the computer is set to reduce motion).

## v2.175
- BATCH: viewing a model from the list (click its name) now ends with the same finishing view as QUICK-FIX: centred on the plate, X/Y/Z arrows and the front view (`window.__shrinkPlatePreview`).

## v2.174
- BATCH: click a model name in the list to load it in the main window (the processed STL/OBJ/PLY if there is one, otherwise the original) so you can rotate it and check its size. Not while a batch is running.

## v2.173
- The Clay tool is switched off for now: `ui-mode.js` no longer loads `clay.js` (flag `CLAY_ENABLED = false`), its card is hidden and the Advanced drawer is titled "Shrink, fix and fuse". `clay.js` / `clay-core.js` and their tests stay in the repo; set the flag back to true to restore it.

## v2.172
- The Advanced drawer (Clay, shrink, fix and fuse) inside the left panel is open by default.
- BATCH: hovering a flagged row (or its OPEN button) explains what to try. OPEN now also opens the left panel and the Advanced drawer. While that model is open for fixing, its next DOWNLOAD IT saves normally AND replaces its file in the batch ZIP (the row updates to "fixed · health N/100"). Start batch or Clear ends this.

## v2.171
- BATCH window moved to the top right of the viewer (below the Compare / Wireframe buttons, above the TURN pad); it scrolls inside if the list is long.

## v2.170
- The left column (printer detail, size, Advanced tools, Download) now folds closed to a slim tab on the left edge so the viewer gets the whole width. Click the tab to open it and "Hide panel" to close it; the choice is remembered in this browser. It starts closed.
- Make watertight: if the rebuilt skin is not clean at the chosen Keep detail (High often leaves a pinched edge), it now quietly tries Balanced, Fast and High in turn before giving up, shows what it is trying, and the failure message lists what was tried. Before, one failed attempt just repeated the same message and looked like nothing happened.

## v2.169
- BATCH: a model flagged as still unhealthy gets an **OPEN** button in the list. It opens that file in the main viewer (the original file is kept in memory, no re-upload) so you can QUICK-FIX it again, use Clay/TURN and download it on its own.

## v2.168
- BATCH: a model that is still below 100/100 health after QUICK-FIX is highlighted in amber with a warning mark and "still has issues". Its file is still in the ZIP (use it as it is, or open it alone to fix it), and the finish message says how many there are.

## v2.167
- BATCH: the memory bar and its text are hidden while memory is fine. They only appear (amber or red) when the queue is getting too big; a red bar still blocks START unless "Try anyway" is ticked.

## v2.166
- One detail choice for single models and BATCH: the Resin/FDM/Custom cards and the Quality row (Standard, Fine, 16K ultra, Large / fast) are replaced by a single **Printer detail** dropdown (12K/16K, 8K/9K fine, 8K/9K, 2K–4K, FDM, Custom). BATCH uses the same list and the two stay in step. The old buttons remain in the page, hidden, for code and tests.
- Downloads carry the detail in the name: `name-SHRINK-16K.stl` (also `8K-fine`, `8K`, `4K`, `FDM`, `custom`); split files too (`name-SHRINK-16K-SPLIT2.zip`).

## v2.165
- The MODEL HEALTH box keeps one fixed size (its width and height at the moment QUICK-FIX starts) until QUICK-FIX finishes, then goes back to normal sizing.

## v2.164
- While QUICK-FIX runs, the MODEL HEALTH box no longer flicks between checks: it shows one rotating green disk with "Working…" in the middle, then the final result in one go.

## v2.163
- The final front view now **fits the whole model** in the window and centres it exactly, measured from where the model's corners land on screen. A wide model is kept narrower (half the window or more) so the health box and the TURN pad do not cover it; a tall figure fills about 84% of the height.
- The TURN pad now sits at the bottom-right of the viewer, level with the bottom of the MODEL HEALTH box; the BATCH window sits to its left.
- The X / Y / Z arrows on the plate now start at the middle of the whole model (sideways and in height) instead of at the base, so they are centred on the figure.

## v2.162
- QUICK-FIX (and so BATCH) now always finishes in the **front view**: the camera goes to the +Z side, a little above, centred on the model, so the plate's blue Z arrow points at you and the model's front faces you (`window.__shrinkFaceFront`).

## v2.161
- **TURN pad** in the viewer, to the right of the figure: ↺ ↻ turn the model about the upright axis, ⤓ ⤒ tip it forward or back, ⇠ ⇢ lean it left or right, in steps of 5, 15, 45 or 90 degrees. After each move the model is put back flat on the bed and centred, and the move is recorded for Compare. It needs the model unstretched (Uniform on). In the viewer the green arrow is up (Y) and the blue arrow (Z) points towards you; the STL itself is written Z-up for slicers when "Z-up for slicers" is ticked.

## v2.160
- **Over the fuse limit** (1,000,000 triangles, common at 16K ultra): the yellow banner now says why FUSE IT / QUICK-FIX's fuse step are skipped and what to do (choose Fine detail or Standard and SHRINK IT again, or carry on as it is: separate closed pieces print fine, the slicer can merge them).

## v2.160
- The yellow size banner now explains what happened when a model is still over the fuse limit after SHRINK IT or at 16K ultra ("Too many triangles to fuse"): FUSE IT and QUICK-FIX's fuse step are skipped, and it says what to do (pick Fine detail or Standard and SHRINK again, or carry on unfused: separate closed pieces print fine and DOWNLOAD still works).

## v2.159
- **Your printer and quality are remembered** in this browser (`localStorage['shrink-printer']`: printer type + quality) and put back the next time the print tools open. The BATCH printer list starts from the same choice.
- **Highest detail by default:** with nothing saved yet, the print tools start on Resin with **16K ultra** (0.018 mm), and BATCH starts on Resin 12K / 16K. Pick Standard or another quality any time; that choice is then remembered instead.

## v2.158
- **Phones and tablets are blocked** with a full-screen, non-dismissible message in big type: "Please use a laptop or desktop for better shrinking!" Detection is unchanged (a mobile browser, or a small touch screen); a narrow desktop window is not blocked. This replaces the small dismissible note.

## v2.157
- The BATCH window now sits at the bottom-right of the viewer; the MODEL HEALTH box stays bottom-left.

## v2.156
- The **MODEL HEALTH** box moved to the bottom-left of the viewer, and the BATCH window docks above it, so neither covers the other.
- Phones and tablets see: "Please use a laptop or desktop for better shrinking!" (the existing dismissible mobile note, new wording). Its script is now cache-keyed with the page release.

## v2.155
- The top-right **BATCH** button is gone: BATCH lives on the load screen only.
- BATCH Height is now optional and starts empty ("as uploaded"): each model keeps its own size (file units taken as mm, a small GLB read as metres, capped at 500 mm). Type a height to force every model to that size. Resize afterwards as usual.

## v2.154
- **BATCH on the load screen**, under the main drop box. It switches to 3D print mode and opens the BATCH panel before any model is loaded.
- The BATCH panel has its own **Printer** (resin 12K/16K, 8K/9K fine, 8K/9K, 2K-4K, FDM) and **Height (mm)**. They are applied to every model in the batch just before its QUICK-FIX, through the real printer / quality / height controls (scoped to the print dashboard, because other elements on the page share the `data-quality` name).

## v2.153
- **BATCH works before any model is loaded.** The panel floats at the top right until a model is open, then docks above MODEL HEALTH. A batch can be started from an empty page.

## v2.152
- The **BATCH** window now docks directly above the MODEL HEALTH box (it moves with it) instead of floating at the top.
- The QUICK-FIX step report box is switched off for now (CSS only; the code still fills it, so it can come back).

## v2.151
- **BATCH** button (top right, beside RELOAD). Add many STL / OBJ / PLY / GLB files (drop them or choose them), press START BATCH and each one is opened, QUICK-FIXed and exported in turn; DOWNLOAD ZIP then gives every result in one file. A model that fails is marked and the run carries on. STOP AFTER THIS ONE ends it early.
- A **memory bar** warns before you start: it estimates the biggest model's working memory plus the finished results against the browser's limit (green / amber / red). Red blocks START unless you tick "Try anyway", and a running batch stops itself if the browser reports its memory nearly full.
- Every `saveBlob` (print-tools, fuse-export, split-print, split-fallback) first offers the file to `window.__shrinkCapture`; that is how BATCH collects downloads instead of saving them one by one. `__shrinkApp.openFile` is now exposed.

## v2.150
- New **16K ultra** quality button (and a "Resin 12K / 16K" printer choice) for very fine resin printers: smallest detail 0.018 mm and the surface check tightens from 99% to 99.5%, so SHRINK / QUICK-FIX keep far more triangles. Files get bigger, and a model that stays above 1,000,000 triangles is not fused (the usual size guard).

## v2.149
- The top-right **RESET** button is now **RELOAD**: it opens the file chooser so you can load a different model (it no longer reverts the current one).
- **QUICK-FIX is grey and unclickable** (like DOWNLOAD) while the health check is running and turns green when the check has finished, so it is clear when to press it.


## v2.148
- QUICK-FIX no longer wraps a model on its own. If the model is still not watertight after repair, the report says so, says detail was kept, and points to Advanced > Make watertight (Balanced) as a choice that can soften fine detail. The remaining flipped slivers in repair were not changed (no test file in that session).

## v2.147
- **QUICK-FIX repairs first.** A model under 600,000 triangles is now repaired at full detail *before* it is shrunk (then shrunk, then repaired again only if it still needs it). Shrinking a model that still had holes baked the holes into a coarse mesh that was much harder to close, which is why some figures ended at health 45 and needed the voxel rebuild. Bigger models are still shrunk first.
- **Repair closes more holes.** After the usual hole filling, anything still open (thin slits and boundaries that run both ways next to a flipped triangle) gets a second, direction-free pass. It is kept only if it leaves fewer problem edges than before. On the test part that pass closes all 98 open edges (but leaves 61 flipped slivers, so that part still needs Make watertight).
- New **RESET** button at the top right (next to DOWNLOAD): puts the model back exactly as it was when opened. It reloads the untouched upload through the normal open path, so shrink, fix, fuse, clay, turning, resizing, the reducer and the change chips all start fresh.
- Repair cache key bumped 2.27 → 2.147 (repair-core, repair-worker, solid-rebuild and their importers).

## v2.146
- The **ADVANCED** drawer (Clay, Shrink, Fix and Fuse) starts folded again; click its heading to open it.

## v2.145
- **Darker, contrasty lighting with real shadows** in the 3D Print viewer: much less flat ambient light and one strong lamp that casts shadows (and the model shades itself), so folds, creases and fine sculpted detail stand out. Game mode is unchanged (it shows the file as it is).
- New red **DOWNLOAD** button beside **QUICK-FIX** at the top. It is greyed out until QUICK-FIX has finished, then downloads exactly what the DOWNLOAD IT card would. It greys out again when a new model is opened or QUICK-FIX is run again.
- The **ADVANCED** drawer now holds **CLAY** as well as Shrink, Fix and Fuse, so one click folds or opens all of them (it still starts open).

## v2.144
- The **ADVANCED** drawer (Shrink, Fix and Fuse one at a time) is now open by default; click its heading to fold it away.

## v2.143
- **Compare** lines up again. QUICK-FIX (and the Width/Depth stretch) move, turn and stretch the working model on the print bed, but the untouched original stayed where it was, so the two halves of the split screen no longer matched. The viewer now puts the original in the same pose while Compare is on (and puts it back when you leave Compare).

## v2.142
- The QUICK-FIX report no longer drops down from the top-right button. It now sits directly above the **MODEL HEALTH** card (same width, bottom-right of the viewer) with a small **×** in its corner to close it (clicking anywhere on it still closes it too).

## v2.141
- New **CLAY** card in the 3D Print tools. **ADD CLAY** paints bright pink clay over a hole or gap; **CUT AWAY** marks (orange) parts to carve off. Brush size is in mm, with Undo and Clear. Nothing changes until **FIX IT** or **QUICK-FIX** runs: then the clay is joined to the model (or carved out of it), the result must pass the shared health check, and it becomes the working model with a CLAY change chip. If the model is already a proper solid the join is exact and loses no detail. If the surface leaks (Manifold cannot read it) the clay balls are added to the surface and the voxel wrap seals everything (Balanced, then Fast). On failure the model and the clay are left as they were.

## v2.140
- New **Uniform (keep proportions)** tick box under Finished height, on by default. Untick it and Width and Depth can be set on their own (the stretch is applied to the model on screen, so exports and splits follow it); Height and the −10% / +10% buttons still scale everything together. Ticking Uniform again snaps Width and Depth back to the original proportions. The stretch is applied to the model's world X/Z, so it works on a levelled/rotated model without shearing; QUICK-FIX clears an unbaked stretch before it levels. A new model opens with Uniform ticked.

## v2.139
- **Width and Depth** now sit under Finished height in the printer & size card, showing the model's size in mm at the chosen height. Type a new Width or Depth (or Height) and the other two follow, so the model is always scaled in proportion; the new **−10% / +10%** buttons make it smaller or bigger in proportion. They refresh after shrinking, QUICK-FIX levelling or opening a new model, and are greyed out until a model is loaded. Height is still capped at 500 mm.

## v2.138
- The big top-right button is now labelled **QUICK-FIX (shrink, fix and fuse)**. It still also levels and centres the model on the bed.

## v2.137
- Fix: SHRINK AND FIX MY MODEL could report "flat on the bed" while the model hovered above the grid. Levelling and centring now work in world space (the model can sit inside a parent with its own scale or rotation), refresh the parent matrices first, and measure the model's true extents from its vertices instead of a cached bounding box. Checked with a model inside a scaled and rotated parent: base exactly at y=0, centred.

## v2.136
- **SHRINK AND FIX MY MODEL** now lays the model flat as well as centring it. Step 4 finds the flattest, most stable face within 50° of "down" (so a standing figure is never tipped onto its back, but a tilted wall section or a model that arrived at an angle is turned to sit flat on the bed), then turns it about the vertical so its long side runs along X, square to the grid, then centres it and drops it on the bed. The report says how far it tilted and turned. Rounder models are not turned; ones already flat are left alone. Wheeled models (several small contact patches) can end up a degree or two off.

## v2.135
- The top-right button is now labelled **SHRINK AND FIX MY MODEL** (it still also fuses and centres where it can).

## v2.134
- The 3D Print multitool's SHRINK / FIX / FUSE cards are now tucked into a collapsed **Advanced** drawer in the left column (SHRINK MY MODEL! does them all in one click). Click it to use them one at a time. Download stays visible below it.

## v2.133
- The little Model Health box on the right is now a report only: its FIX IT button is gone (the big FIX IT button in the left column does the job). Its progress bar stays.

## v2.132
- **SHRINK MY MODEL!** now shows a matrix-style green gridded print bed under the centred model, with red X, green Y and blue Z arrows from the origin (like a 3D program). The grid cell size scales with the model. It is a viewer-only guide: it is never exported, and it disappears when a new model is opened or you switch to Game mode.

## v2.131
- Fix: after **SHRINK MY MODEL!** the model could vanish from the viewer. Centring moved the model to the origin but left the camera looking at the old spot. The camera and orbit target now move by the same amount, so the model stays in view.

## v2.130
- New friendly **SHRINK MY MODEL!** button top right (3D Print mode, once a model is loaded). One click runs SHRINK IT, then FIX IT (skipped if the model is already clean), then FUSE IT, then centres the model on the origin with its base flat on the bed, each step only if it can. A small report under the button says what each step did (click it to dismiss); a step that cannot be done is flagged and the rest carry on. Download is still your decision.

## v2.129
- 3D Print tools are now in the order people actually use them: **1 SHRINK IT, 2 FIX IT, 3 FUSE IT, 4 Download**. FIX IT is a new large button/card between Shrink and Fuse (same repair and progress bar as the small FIX IT in the Model Health box, which still works). The yellow "very detailed" warning sits above the first card.

## v2.128
- Game export: new tick box **Centre on origin & sit on ground** (on by default). The saved GLB's model is moved so its bounding box is centred left/right and front/back on the origin and its lowest point is exactly on y = 0, wheels included. Only the translation of the top-level nodes changes (no rotation, scaling or geometry changes). `ground-core.js`, tested by `ground.test.mjs`. 3D Print downloads are not changed.

## v2.127
- FIX IT (the Model Health box on the right) now shows a small progress bar with what it is doing: getting ready, repairing, putting the result on screen, checking. The repair is one blocking step, so the bar is staged and has a sliding stripe that keeps moving while it works.

## v2.126
- 3D Print downloads are now simply `<original name>-SHRINK` (e.g. `dwarf-SHRINK.stl`): the height, FIX, FUSE, REBUILD and reduction tags are gone. A split still names its parts `-PART1of2` and the zip `-SPLIT2` so they stay distinguishable.

## v2.125
- A yellow warning triangle now appears above the tools as soon as a model is too detailed to fuse or fix safely (over 1,000,000 triangles), with the triangle count and what to do: press SHRINK IT first, then FIX IT or FUSE IT. It clears itself once the model has been shrunk.

## v2.124
- FUSE IT no longer freezes the page on a huge model. The solid work runs on the page's main thread, so a model of several million triangles (a 226 MB STL) gave Chrome's "Page Unresponsive" box. Above 1,000,000 triangles FUSE IT now stops straight away and says to press SHRINK IT first (shrink, then fuse is the order that works).

## v2.123
- Stamp ghost really hides now. The dashed ghost is a canvas inside the viewer, and the viewer's `canvas { display:block }` rule overrode its `hidden` attribute, so it was never hidden at all once it had been shown (this was the real cause of the ghosting after Esc or a paste). Added `.stamp-ghost[hidden]{display:none!important}`.

## v2.122
- Stamp: **Esc now cancels the stamp completely** (the copied patch is forgotten, so it does not come back the next time Stamp is switched on). The dashed ghost can no longer appear after you have left Stamp: a slow copy or paste on a big model used to finish after Esc and show it again. A paste still keeps the patch for pasting again.

## v2.121
- Exported file names always write **SHRINK** in capitals (GLB, STL, project and settings files), and a file that already ends in -SHRINK (re-opened output, in any case) is not tagged twice.

## v2.120
- Wheel splitter: after the cut, each wheel's pivot is moved to the true centre of its tyre (a circle fitted to the outer tread, and the middle of the tyre's width), with the geometry shifted back by the same amount so nothing moves on screen. A wheel that spins or steers in the game no longer wobbles about an off-centre pivot. It is skipped when the fit is not trustworthy (partial arc, big jump) and when you have nudged the wheels by hand.

## v2.119
- New **Racer** target card (Game mode): a one-click export for a browser racing game on phones. Base colour and metal/rough (ORM) go to 1024×1024, the normal map to 512×512, all as WebP. **High: 2048 base colour** is a tick box. Occlusion is packed into the metal/rough map; emissive and unused textures are dropped and listed with the reason.
- **Merge into one texture set** (on by default): if the wheels or other parts have their own materials, they are re-packed into one atlas (UVs remapped, material factors baked, plain-colour parts become colour tiles) so the whole vehicle has one material and three textures. If it cannot (transparent materials, tiling UVs, textured part with no UVs) the panel says why and warns that the memory multiplies.
- The panel shows the estimated GPU memory (width × height × 4 × 1.33 summed over all textures), before Optimise and after: green within about 12 MB, amber above, red FAIL at 46 MB or more. The triangle count is whatever Detail kept says.
- New `racer-core.js` (no DOM, tested by `racer.test.mjs`) and `racer.js` (card panel + hook called from `optimizeModel`).

## v2.118
- Game mode: the "Find the smallest that still looks the same" row is hidden (the slider, now 10% by default, and the target cards set the detail). The button stays for 3D print, where SHRINK IT uses it.

## v2.117
- Game models now open with **Detail kept 10%** (was set from the target card, about 100k triangles). The target cards and the slider still change it. The simplifier still stops early where the surface would visibly change (error limit 0.05), so a model with many UV seams may end above 10%.

## v2.116
- Wheel splitter: wheels that are identical copies (the four wheels from Add part, merged into one shared mesh by Optimise's dedup) are now each given their own mesh before cutting, so all four separate (before: only one, "Only 1 wheel(s) separated"). A part that gave all its triangles to a wheel is removed with its empty nodes, so no empty wheel_1..4 nodes are left behind.

## v2.115
- Add part: a **Name** box names the selected part's node in the file. The first part is `Wheel_FL`; Mirror copy gives the opposite side (`Wheel_FR`, `Wheel_RR` <-> `Wheel_RL`), Copy the next free of FL/FR/RL/RR; two parts cannot share a name. Names survive Edit added parts.
- The wheel splitter now leaves a model alone that already has root nodes named `Wheel_FL/FR/RL/RR/F/L/R`, so no name appears twice.
- Cancel in an Edit added parts session puts the parts back (it undoes the pick-up).

## v2.114
- Add part: **Edit added parts** picks the parts added earlier in this session back up as movable ghosts (move, rotate, size, Copy, Mirror copy), then **Add to car** puts them back. New **Flip** button turns the selected part 180 degrees about the upright axis in place. The merged wrapper node carries `extras.shrinkPart` (key of the part file); the part files are kept in memory for the session only, so parts from a reopened project are part of the model and cannot be picked up.

## v2.113
- Brush ring (Paint / Clone / Stamp) now has exactly the Brush size slider's width in screen pixels (4–250 px) and the paint dab uses the same number, so the ring visibly grows and shrinks with the slider. Before, it was scaled by texture size and capped, so it barely changed. Brushes are about 1.5x larger than before at the same slider value.

## v2.112
- **Add part** (Game mode, viewer toolbar): pick another .glb (a separate wheel, say), place it with the move / rotate / scale gizmo, Size slider and 90° turn buttons, make Copies or a Mirror copy for the other side, then **Add to car**. The part is merged into the model under its own node (`add-part-core.js`, tested in Node), so Optimise, the download and Save project include it. "Undo last add" shares the Remove/Weld undo stack.

## v2.111 — Weld tool (bring cut-out parts back)

- New **Weld** button beside Remove. In Weld mode every cut-out triangle shows as a blue ghost; brush over it (green) and press **Weld back selected**. **Select all cut** brings everything back.
- The edit is now a **mask over a baseline copy** of the model (`remove-part-core.js`: `prepare`, `select`, `applySelection`, `rewrite`). The baseline is read once per opened model and never changed, so cut parts can always be restored exactly (a cut + weld returns the original triangle count). `rewrite()` rebuilds touched primitives of the current document from the baseline's vertex data, matched by path key (mesh-node ordinal : primitive index).
- A primitive that loses every triangle stays as one collapsed triangle flagged `extras.shrinkEmpty`, so its path stays valid; `stripEmpty()` removes those from documents that are exported (Optimise, Save project, edited download).
- Undo remove now restores the masks too. The baseline lives for the session only: after reopening a saved project the earlier cuts are baked in.
- Test: remove-part.test.mjs (weld back, placeholder flag, masks). Browser-checked on the Dodge: cut 141, weld back 141 = original 9,944 triangles, undo, Optimise.

## v2.110 — Save project (GLB), wheel adjustments open by default

- **Save project (GLB)** (settings-file.js `saveProject`): applies pending paint into the model, bakes the Look change, and writes the source GLB (which already has any Remove-brush cuts) with the settings stored in the glTF root `extras.shrinkProject` (the same object as the settings .json). It is a normal GLB that opens anywhere. The wheel split is *not* baked: it stays a setting so the wheels remain adjustable.
- Opening a project GLB as the model restores every control and wheel slider (`projectFromBytes` reads only the file's JSON chunk, then the existing pending-apply path waits for `shrink:live-ready`; allow a few seconds). Optimise strips `shrinkProject` from the game file it builds.
- The old **Save settings** is now **Settings only** (.json). Adjust wheels is `open` by default.
- Tests: settings-file.test.mjs (save, read back, reopen). Browser-checked on the Dodge: remove a part, move a wheel slider, save, reopen in a fresh page.

## v2.109 — Remove brush (Game mode)

- New **Remove** button in the viewer toolbar (`remove-part.js`, loaded by `ui-mode.js`). Brush over triangles (they turn red, Alt-drag or Unselect un-picks, "Only what I can see" limits it to faces pointing at you), then **Remove selected** cuts them out of the source GLB. Unused vertices are dropped; a primitive that loses every triangle is removed. **Undo remove** restores up to the last 5 cuts.
- The cut is written into the source file (`app.replaceSource`, the same route as applying a texture edit), so Optimise, the wheel split and Download all use the trimmed model. Paint on the model is applied first so it is not lost. No hole-filling: a cut leaves an open edge.
- Picking works on the *document's* triangles (`remove-part-core.js`: `prepare` / `select` / `removeSelected`), never on three.js indices, because the BVH reorders the preview's index buffer.
- `game-flow.js` goes back to "Optimise" on `shrink:source-replaced`. Test: `remove-part.test.mjs`.

## v2.108 — One-axle wheel layout (caravans, trailers)

- New Wheel layout **2 wheels (one axle)** (`adj.layout = '2'`). `layout2()` searches the axle anywhere in -0.35..+0.35 body lengths with radii from 0.03 L (`fitAxle` got an `opts` range), grounded first, then free. Nodes `Wheel_L` / `Wheel_R`; there is no front/back, so the **Front** sliders drive the axle and the Rear pair of per-wheel sliders is hidden. Per-wheel up/down: Left wheel / Right wheel.
- **Auto** now tries 4, then 3, then 2. A caravan can still fool the 4-wheel search, so pick the 2-wheel layout by hand if Auto gets it wrong.
- Test: "one axle" (centred, off-centre, length along Z).

## v2.107 — Result box fits the left column

- Game mode result box: file + saved % on one row, Triangles / Vertices in two equal columns, Kept line wraps. It no longer overflows into the viewer on a narrow column (CSS only).

## v2.106 — Front / rear wheel size, shallower Optimise bar

- **Wheel size** is now **Front wheel size** and **Rear wheel size** (`sizeFront`, `sizeRear`, 50–150%), each inside its Front / Rear group. The old single `size` still works in the core and multiplies both. The "All wheels" group is gone. Each split wheel now reports its own `radius`; markers scale per axle.
- Old settings files with `wheelSize` skip that id (unknown control); re-save to get the two new sliders.
- Game mode: Optimise / Download buttons 54 -> 40px high, tighter note and settings row, and the result box is a compact two-row grid (file + saved % on one line with triangles and vertices). CSS only (`ui-mode.css`, v2.106 block).
- Test: "front/rear size".

## v2.105 — Front / rear axle width, sliders grouped Front then Rear

- "Wheels in / out" is now two sliders: **Front axle width** and **Rear axle width** (`trackFront`, `trackRear`; the old `track` still works in the core and in old code, but the panel no longer has it, so an older settings file's `wheelTrack` entry is skipped).
- Adjust wheels is grouped: All wheels (size), then every Front slider (forward/back, left/right, axle width, up/down, tyre width), then every Rear slider. Markers follow the new sliders live.
- Test: "axle width front / rear".

## v2.104 — Wheels take whole tyre shells (no half tyres left on the body)

- A wheel used to take only the triangles whose centre was inside its cut zone. A tyre that sticks out of the zone (the inner tyre of a twin rear wheel, a wide flange) was cut at the edge, leaving half of it on the body: stray texture pieces next to the spinning wheel (motorhome). Now a connected piece of the mesh that is mostly (>= 50%) inside one wheel's zone goes with that wheel completely.
- Pieces welded to the body are one big component, never mostly inside a wheel, so they are still cut per triangle (as before). A hand-set tyre width (Front/Rear width sliders) keeps the plain cut for that axle. Skipped above 800,000 triangles (the Mini is unchanged).
- Motorhome: each rear wheel gains its inner tyre (+~700 triangles); Mini and Dodge splits are identical.
- Test: "whole shells" (flange car) in `wheel-split.test.mjs`.

## v2.103 — Wheel size 50–150%

- The Wheel size slider now runs 50–150% (was 70–150%).

## v2.102 — Wheel size up to 150%

- The Wheel size slider now goes 70–150% (was 70–130%). The core had no limit, only the slider.

## v2.101 — Wheel finder: lopsided wheelbases and grounded wheels

- The wheel finder only looked for axles 0.22–0.42 body-lengths from the middle on BOTH ends. A motorhome (cab hanging out past the front wheels: front axle ~0.17) failed with "No clear wheel circles". Search now covers 0.10–0.45.
- A wheel must stand on the ground: circles whose lowest point is not near the lowest point of the model (−0.02…+0.035 of the body length) are tried only if nothing grounded fits. This also fixed a bad fit on a previously saved Dodge (r 0.22 high on the body instead of 0.10 on the tyre). Mini and Dodge results are unchanged.
- Known limit: on a model whose tyres have few vertices (motorhome: sparse tyre mesh, twin rear tyres, tight wheel arches) the circle can still be off in size/position; the markers show it and the sliders correct it. Tried and rejected: lower-half-only ring scoring and inner-band scoring (both worse on the Dodge).
- Test: lopsided wheelbase (`wheel-split.test.mjs`).

## v2.100 — Paint/stamp fixes, Redo, colour swatches, settings from the start screen

- **Stamp**: one click pastes and the stamp is finished (ghost gone, Stamp switches off, the copied patch is kept; press Stamp again to paste another, or hold **Shift** while clicking to keep Stamp on). The ghost only shows while aiming and hides when the pointer leaves the viewer.
- **Esc / lost mouse-up**: Esc now always ends a stroke in progress and leaves the tool; a mouse-up anywhere in the window (e.g. over the wheel sliders), a lost pointer capture or the window losing focus also ends the stroke. Before, a missed mouse-up left the brush (especially Spray) painting and Esc was ignored.
- **Undo / Redo**: Redo button + Ctrl/Cmd+Shift+Z (or Ctrl+Y); 20 steps each way (was undo only). Ctrl/Cmd+Z now works in any mode, not only while a paint tool is on. A new stroke clears Redo. The bumps (normal map) part of a stroke follows undo and redo too.
- **Colours**: Paint now has a colour picker in the tool strip with swatches of the last 12 colours used or picked (this browser only); click one to use it again.
- **Settings file**: "Load settings" is also under the drop zone on the start screen; the file is applied once the model has opened. Saving settings while there is paint says the paint is not in that file (Download GLB keeps the painted model).

## v2.99 — Save / load settings (JSON)

- Under the Optimise button (Game mode): **Save settings** writes `name-SHRINK-settings.json`; **Load settings** reads one back. It stores the target card, Detail kept, texture size/quality, WebP/quantize/meshopt, protect options and every Car wheels setting (on/off, layout, all sliders).
- Loading sets the controls and fires their normal events, so the markers move and the button turns red ("Optimise again"). It does not build or download by itself.
- Not in the file: the model itself, paint edits and Look (material) changes. Unknown or invalid entries are skipped; other JSON files and files from a newer SHRINK are refused with a plain message.
- `settings-file.js` (+ `tests/settings-file.test.mjs`).

## v2.98 — Wheels left / right, on by default

- Adjust wheels: **Front wheels left / right**, **Rear wheels left / right** (shift the axle's wheels sideways) and **Wheels in / out** (wider or narrower track for every pair). Markers move live. `splitWheels(doc, adj)` takes `shiftFront`, `shiftRear`, `track` (tyre radii; positive = the car's right / outward).
- "Separate the wheels" is now ticked by default and the Car wheels box starts open. On a model with no wheels the note says nothing was separated and the model is saved as it was.

## v2.97 — Three-wheelers

- Car wheels panel: **Wheel layout** = 4 wheels (default), 3 wheels (one on the middle line at the front, two at the back) or Auto (try 4, then 3). The three-wheeler gives `Wheel_F`, `Wheel_RL`, `Wheel_RR`; the sliders work on the single front wheel too (a "Front wheel (single)" up/down slider appears in the 3-wheel layout). A single wheel must stand on the ground; a lump on the underside is refused.
- Tested on a synthetic three-wheeler and the Mini (forcing 3 wheels on a four-wheeler is refused). Not yet tried on a real three-wheeler GLB.

## v2.96 — Wheel width

- Adjust wheels: **Front wheel width** and **Rear wheel width** sliders (40–160%). The width decides how far in and out from the tyre's middle triangles count as wheel; markers show it live. `splitWheels(doc, adj)` takes `widthFront` / `widthRear` (factors). Making a wheel wider than the tyre takes in arch/body triangles.

## v2.95 — Plain Game download name

- Game mode saves as `<name>-SHRINK.glb` (no height/adjustment tag like `H953p6`). The Print tools keep their own naming.

## v2.94 — Wheel height per axle and per wheel

- "All wheels up / down" is replaced by **Front wheels up / down** and **Rear wheels up / down**, plus an "Each wheel up / down" fold with a slider for each of the four wheels (added on top of the axle setting). Markers follow live. `splitWheels(doc, adj)` takes `dyFront`, `dyRear` and `dyW: { Wheel_FL, ... }` (tyre radii); the older `dy` still works.

## v2.93 — Game mode: one Optimise button

- New `game-flow.js`. The Save card is now a sticky bar at the bottom of the left panel with **Optimise** and **Download GLB**. Optimise builds the file and no longer downloads it by itself in Game mode.
- Button states: green **Optimise** (nothing built yet), **✔ Optimised** (the built file matches every setting), red **Optimise again** (a setting changed since the build; Download is disabled). Putting a setting back turns it green again. It compares a signature of the left-panel controls on input/change/click; no page-wide observer.
- "Wheels separated!" now shows under the bar. The wheel sliders, markers and reset moved into an "Adjust wheels (only if the markers look wrong)" fold inside Car wheels.
- Print mode is untouched.

## v2.92 — Adjust the wheels

- Car wheels panel: sliders for **front wheels forward/back**, **rear wheels forward/back**, **all wheels up/down** and **wheel size**. With the markers showing they move live; press Optimize again and the split uses the adjusted wheels (`splitWheels(doc, adj)`, units of one tyre radius).
- Markers are now depth-tested. Before, the far-side wheels were drawn through the car and, seen at an angle, looked misplaced when they were not (the detector puts both wheels of an axle at the same position by construction). Turn the car to check the far side.

## v2.91 — Wheel splitter tells you what it did

- After Optimize with "Separate the wheels" ticked, a green "Wheels separated!" line shows in the Car wheels panel, under the result card and in the status line (or "No wheels separated: <reason>"). The panel opens by itself.
- **Show / Hide wheel markers** button: coloured discs in the viewer at the wheels it found (FL red, FR blue, RL amber, RR green). They are for looking only and are never saved.
- Checked on the Dodge GLB Tim sent: its saved file already had Wheel_FR/FL/RR/RL as separate parts; there was just no feedback.

## v2.90 — Separate the wheels; Tron removed

- **Car wheels panel (Game mode).** Tick "Separate the wheels" and press Optimize (or download an edited GLB): the four wheels are cut out of the car as their own parts, `Wheel_FL`, `Wheel_FR`, `Wheel_RL`, `Wheel_RR`, each with its pivot at the wheel's centre, so a game can spin and steer them. It runs on the normal reduce path, so the car keeps its real shape, arches, textures and reflections. Off by default. If no wheels are found the model is saved as it was and the panel says why.
- The preview looks the same as before; the wheels are separate in the saved file only.
- **Tron removed** (tron-core/ui/worker and tests). It could not hold concave shapes such as wheel arches and lost the reflection maps.
- New `wheel-split-core.js` + `wheel-split.js`, test `wheel-split.test.mjs`. Real-browser harness renamed `tests/browser/run-wheels.py`.

## v2.89 — Tron: Baked picture, much smaller files

- **Baked picture (new default).** Tron now paints the original car's colours onto the flat body as one small image. Each face is looked at from the side it faces most (front, back, left, right, top) and takes its picture coordinates from that flat view, so window rims, grille, headlights, door lines and the number plate are as sharp as the picture, instead of one colour per triangle (which gave the jagged, speckled look). "Flat colour per triangle" stays as an option; a **Picture size** menu (512 / 1024 / 2048) sets the image size.
- **Much smaller files.** The saved body now shares corners between neighbouring faces, stores no normals (any viewer flat-shades without them) and stores colours as bytes. Flat colours: 3,000 triangles about 160 KB, 5,650 about 250 KB (was roughly 3x that). Baked at 1024 is about 600 KB, nearly all of it the picture.
- Default is now 3,000 triangles. The wheels, snap and slider are unchanged.
- Real-browser check: `tests/browser/` (headless Chromium with local bundles of the esm.sh libraries). The 1.6M-triangle Mini takes about 6 s in the real page.
- Note: the cream roof Tim saw in v2.88 was the real colour of his 2CV model, not a bug.

## v2.88 — Tron much closer to the real car

- Tron's slider now runs **300 to 20,000 triangles** (logarithmic, so both ends have room) and a higher setting uses a finer voxel grid.
- New **snap** step: after the flat faces are made, every vertex is moved along its normal onto the real skin of the original (the average of the original's points facing the same way), so edges, door handles, lights, window frames and the number plate come back. The Mini at 5,000 triangles now shows them; at 12,000 it is crisp. About 4-5 s in Node for the 1.6M-triangle Mini.
- Colour fix: a model whose normals are missing or all zero (the viewer's copy can be) now gets normals computed, so the roof is no longer painted with the colour of the interior lining.
- The **Make Tron version** button was white (no colour): it now uses the accent colour.

## v2.87 — Tron (beta): flat low-poly cars

- New **Tron (beta)** panel in Game mode (left column, above Retouch textures). It turns a dense car (e.g. a Meshy download) into a solid, flat-faced low-poly car with **four separate wheels** (`Wheel_FL/FR/RL/RR`, origin at the wheel centre, axle along Z, so rotate about Z to spin and about Y to steer). A slider sets the body triangles, 300 to 5,000; a finer slider setting also uses a finer voxel grid.
- Each face is painted one flat colour sampled from the original (facing the same way, so the inside of the roof is ignored). The interior, wipers and aerial are dropped. The loaded model is never changed: Tron shows its car in place of the model, and **Back to the normal model** (or Original/Reduced/Compare, a new model, or a reduction) returns to it. **Download Tron GLB** saves it with vertex colours and no textures (`<name>-TRON<faces>.glb`).
- A car that is long in Z is turned a quarter turn so the output is always length-along-X, Y up. The front is guessed from where the roof sits (the roof is nearer the rear); rename the wheels if it guessed wrong.
- The maths is `tron-core.js` (pure, runs in `tron-worker.js`): wheel fit -> voxel skin from the triangles -> close gaps, fill slice by slice (a real car is not watertight, a 3D flood would leak) -> open (drops spikes) -> cut wheel arches -> blur + Surface Nets -> meshoptimizer simplify -> per-face colours. The 1.6M-triangle test Mini takes about 3 s in Node.
- New tests: `tron.test.mjs` (maths on a made-up car) and `tron-ui.test.mjs` (panel, wheels, slider, save, leaving Tron). Not checked in a real browser: the worker start-up, the texture colour sampling from a real GLB, and the viewer swap are the parts to watch.

## v2.86 — Paint / Clone / Stamp keep your view

- Clicking a paint tool while the Reduced model was showing used to switch to the Original and re-frame the camera. It now switches without re-framing and puts the camera back exactly where you had rotated it.
- Not checked in a real browser.

## v2.85 — One-line header

- The header is now a single row: **SHRINK 3D** [version] · *Reduce your models, keep the detail* … [Runs locally in your browser]. The "GUNPOWDER STUDIOS" line above the title is gone (the footer still credits Gunpowder Studios) and the subtitle no longer changes between Game and Print.
- Not checked in a real browser.

## v2.84 — Switching Paint / Clone / Stamp off

- Click the tool that is already on to switch it off again, press **Esc**, or use the new **Done · Esc** button at the right of the brush strip. The model then goes back to plain rotating (the hidden Navigate mode).
- Not checked in a real browser.

## v2.83 — Viewer really is full height, with a drag handle

- Why it was still short: `ui-mode.css` forced every viewer to `calc(100vh - 200px) !important`, which beat the v2.80 rule. In Game mode on a desktop-width window the viewer is now `calc(100vh - 36px)` tall (the rule is in `ui-mode.css`, after the old one).
- New **drag handle** along the bottom edge of the viewer: drag down to make it taller (up to 2.5 screens), drag up to shrink it, double-click to reset. It is not remembered between visits.
- `style.css` and `ui-mode.css` now carry the release as their cache key (`?v=2.83`), so a changed style sheet is not served stale.
- Not checked in a real browser.

## v2.82 — Paint, Stamp and Clone now handle the bumps too

- The raised lettering and panel edges that stayed visible under repainted areas live in the **normal map**, which 3D painting never touched. A new tick-box in the brush strip, **Flatten the bumps too** (on by default), makes Paint smooth the relief under the paint (gradually when Opacity is low or Spray can is on), makes Stamp smooth what it covers, and makes Clone (**Copy the bumps too**) copy the source area's relief along with its colour.
- The change is made on a private copy of the normal map, shown live, and written into the GLB by **Apply texture to model** along with the colour edits. Undo restores it step by step (multi-undo now numbers its steps and announces undo events).
- The first stroke on a texture reads the whole normal map once, so on a 4096px map it can pause for a moment.
- Stamp's copy no longer adds a spurious entry to the Undo list.
- The pure parts (normal blending across different texture sizes, undo rectangles) are tested in `stamp.test.mjs`; the 3D parts were not run in a real browser. Not handled: a normal map that uses a different UV set from the colour map.

## v2.81 — Paint: Softness and Spray can

- The brush strip under the viewer toolbar gains **Softness** (edge fade, 2–100%; the old fixed look was 28%; 100% = airbrush) for Paint and Clone, and a **Spray can** tick-box for Paint. Spray makes each dab faint, so colour builds up as you go over a spot again and while you hold the button still (a dab every 60 ms).
- Paint is still fully opaque by default (Opacity 100%, 28% soft edge): lower Opacity, raise Softness, tick Spray can for a spray-paint feel.
- Not checked in a real browser.

## v2.80 — Game mode: bigger viewer, brush options on the viewer

- On a desktop-width window the Game viewer is now the full height of the browser window (minus a small margin) and stays in view while the left panel scrolls.
- The big red "Find the smallest…" button under the viewer is gone; the one in the left panel is the only one.
- A tool-options strip sits under the Paint / Clone / Stamp buttons: **Brush size** and **Opacity** (mirroring the left-panel sliders, both ways) for Paint and Clone; Opacity plus Size / Rotate / Flip for Stamp. It hides in Navigate mode so the model gets the room.
- Not checked in a real browser.

## v2.79 — Stamp tool: copy part of the model and paste it somewhere else

- New **Stamp** button next to Clone. Drag a box around something on the model (a number, a badge); that part is copied *as you see it*. Turn the car, aim at the destination (a ghost outline shows size, rotation and flip), click to paste. Paste as many times as you like; Undo works as usual.
- Size (25–300%, 100% = same real-world size as the original), Rotate (-180…180°) and Flip are in a small bar over the viewer. Option/Alt-drag copies something new.
- The copy is a projection, so it comes out upright however the texture's pieces are laid out (unlike Clone, which only works within one view).
- Works on the colour texture only (the one painted in 3D). Details held in the normal or metallic/roughness pictures are not changed.
- The maths is in `stamp-core.js` and tested (`stamp.test.mjs`). The 3D copy/paste itself (raycasting, painting) was not run in a real browser.

## v2.78 — Smaller GLBs without losing looks: data maps at half size

- Pictures that only feed metallic/roughness or AO are now saved at no more than 512px (never enlarged); colour and normal maps keep the chosen size. These maps hold smooth values, so this is the cheapest saving that is barely visible. On by default, with a tick-box in Material look › Smaller file ("Save these two maps at half size") to turn it off. The file-size estimate and the drop-map savings follow it.
- A picture that is also used as base colour, normal or emissive keeps the full size.
- Not run against a real GLB in a browser (the resize happens in the WebP step).

## v2.77 — Game mode viewer: no more washed-out models

- The preview was lit three ways at once (studio reflections + three bright lamps) and tone-mapped with ACES, which brightens and desaturates colours. Game mode now uses the studio light with low-key lamps and Khronos Neutral tone mapping, so a model looks like its textures. Print mode is unchanged.
- This only changes the preview. The GLB file and the colour sliders are untouched. Not checked in a real browser.

## v2.76 — Material look: colour correction and Reflection

- **Colour** (Game mode, Material look): Hue, Saturation and Brightness sliders plus Reset colour. They repaint the base-colour picture (or the plain colour value) of the whole model, in the preview and in the saved GLB. The preview uses a corrected 1024px copy with its own image source; the original texture is never touched. The export repaints at the texture's own size before it is resized (JPEG stays JPEG, others PNG, then WebP if on).
- **Reflection (shininess)**: scales roughness down (sharper, glossier reflections), from the file's own value, preview and saved GLB. It cannot make a surface rougher than its roughness map; use Metallic for less reflection.
- Whole-model only: no masking, so a yellow car's yellow lights shift too.
- Not tested in a real browser: the canvas repaint path ran against a fake canvas in the tests.

## v2.75 — One button: "Make it game-ready" merged into "Find the smallest…"

- Removed the separate 🎮 button. In Game mode, **Find the smallest that still looks the same** (panel and the red button under the viewer) now also reports the file size split (textures / mesh), warns if above the chosen triangle target, and hints at texture size, WebP/Meshopt if off, and droppable maps.
- It no longer switches WebP/Meshopt on or caps triangles at the target; it only tells you. Print mode is unchanged (geometry only).
- Untested in a real browser; the search itself is unchanged.

## v2.74 — Game mode: size breakdown, "Make it game-ready", drop maps that add little

### Why
On a scanned car at 37k triangles the GLB was still ~5 MB: the mesh is ~0.4 MB, the three 2048px textures are ~4.8 MB (and ~64 MB of graphics memory). More triangle reduction does not help; texture work does.

### Added
- **Size breakdown** under "GLB file ≈": *of that: textures ≈ X · mesh ≈ Y*.
- **🎮 Make it game-ready** (Game mode, under "Find the smallest…"): turns WebP + Meshopt on, runs the smallest-that-still-looks-the-same search, never goes above the chosen budget (web 25k / PC 100k / hero 300k), then says where the remaining megabytes are and what else could go (e.g. a smaller "Largest texture size", or the maps below).
- **Material look → Smaller file**: *Drop the metallic/roughness map* (flat roughness slider, default 50%; metal falls to 20% so the car does not turn chrome without its map) and *Drop the occlusion (AO) map*. Each row says what it would save (file + graphics memory, sized at the current texture cap). A packed ORM image is only freed when both maps are dropped, and the panel says so; an image that is also the base colour/normal/emissive map is never offered. Rows hide when the model has no such map.
- Applies to the live preview (original and reduced; un-ticking restores the real maps) and to the saved game GLB / Save edited GLB (`prune()` removes the orphaned images).

### Not covered by an automated test
- The **Make it game-ready** button flow itself (it drives the real reducer's `runExact`); verified by reading only. The size breakdown line and the maps logic are covered (`tests/material.test.mjs`, 245 checks pass overall).

### Version boundaries
- Visible release **v2.74**; `live-ui.js` key 2.57 → 2.74 in `index.html` (it changed); `live-reduce.js` stays 2.57.

---

## v2.73 — Game mode: Material look (turn down the metallic effect)

### Added
- **Material look → Metallic** slider in the Touch up step (Game mode only), with "Car paint (20%)", "No metal (0%)" and "As in the file" buttons. glTF "metallic" makes a surface mirror the room and tint the reflection with its own colour, so a scanned silver car with metallic = 1 looks like chrome. The slider scales every material's metallic factor (a metallic texture too, since glTF multiplies the two).
- It drives the **live preview** (original and reduced, so Compare stays fair, and rebuilt live previews inherit it) and is written into the **saved game GLB** (`optimizeModel`) and **Save edited GLB** (`downloadEdited`). The uploaded file is never touched; opening a new model resets it to "As in the file". The panel says how metallic the model is, or that there is nothing to turn down.
- New file `material-look.js` (loaded from `ui-mode.js`); `app.js` calls `window.__shrinkMaterial.applyToDocument(doc)` at the two write points.

### Not changed
- Roughness is not adjustable: glTF multiplies roughness by a texture and the factor cannot exceed 1, so a rougher-than-texture surface cannot be written back.

### Tests
- `tests/material.test.mjs` (13 checks): preview scaling from the file's own value, rebuilt previews, buttons, export factors, reset on new model. 230 checks pass in total.

### Version boundaries
- Visible release **v2.73**; `app.js` key bumped 2.62 → 2.73 in `index.html` (it changed).

---

## v2.72 — the best cut is found automatically, and the search no longer freezes the page

### Fixed
- **"Find best cut" crashed/froze the page on a big model** (v2.71). It re-walked the entire mesh for every cross-section (~175 passes) in one blocking call. Now `buildSlicer()` takes one pass over the mesh and sorts the triangles into 512 height bins; each cross-section only looks at the triangles near its height (preview and search are several times cheaper too). The search runs in small steps (`await` between heights, progress shown, coarser steps above 600k triangles), is cancelled by a newer search, never spreads huge arrays into `Math.max`, and any error is caught and reported on the card instead of crashing.
- `split-print.js` ignores a second load (`window.__shrinkSplitLoaded`): a duplicate copy used to add a second download handler and replace `__shrinkSplit` with one that had no preview data (this showed up in the test harness, which loads it twice).

### Changed
- **Best cut is automatic.** Choosing 2 parts picks the cut for you (after a short pause, once per model/height) and the card says what it did. The tick-box "Pick the best cut for me" stays on until you drag Cut height yourself, which switches it off and leaves your cut alone; ticking it again, opening a new model, or **FIND AGAIN** re-runs it.

### Tests
- Group N renumbered 40–45 (they collided with groups 20–24). New: auto pick on the axe model, drag takes over, FIND AGAIN, re-tick, dense 130k-triangle model finishes with the page still responsive. 217 checks pass.

---

## v2.71 — split pegs: see at a glance whether they fit, and the file matches the preview

(v2.58–v2.70 were GPT's peg work — draggable pegs, true-size X-ray pegs, axis sliders, pink exposed areas — and are not itemised here. This release builds on it.)

### Added
- **Peg report.** Every peg is checked against the model along its whole depth (the lower part's cross-sections at 9 heights down the peg, plus one just above the cut for the peg's root). The Download card lists each peg in plain words with a green / amber / red dot — "fits inside the model, 16.8 mm of wall", "tight: only 0.3 mm of wall", "sticks out of the model by 2.2 mm (the lowest 6 mm of the peg)", "its socket would break through the surface". A status ring on the cut plane in the viewer uses the same colours; the pink X-ray colouring of exposed areas is kept.
- **Better automatic placement.** The old preview picked the roomiest point of the cut *face* only. Auto now maximises the worst cross-section anywhere down the peg (grid of candidates, shortlist, then a small pattern search), so the peg sits in the thickest part of the model rather than near the middle of the bounding box.
- **Find best cut** (2 parts; automatic since v2.72). Scans 20–80% of the height and prefers a cut through ONE solid outline (not a plank, axe or cape as well), with room for two pegs; cuts within ~1% of the height of a ledge/arm are treated as fragile. Moves the Cut height slider.
- **Manual sliders can go into the red.** A manual peg may be slid anywhere on the material so the problem is visible; red pegs are left out of the files and the message says so. "Snap pegs to safest spot" (the old Reset) returns to the automatic spots.

### Fixed
- **Pegs disappeared when the cut landed exactly on a ring of vertices** (a flat plateau, a sphere's equator): the cut outline came out doubled and unusable, so the split silently became a flat cut. Outlines are now taken a hair (0.02% of the height) above or below such a ring. This was also why 4 checks in the v2.70 suite failed.
- **The file now uses the pegs the preview shows** (auto as well as manual), so what you see is what is exported. The Manifold volume check still guards each peg. The direct-split fallback uses the same pegs (`__shrinkSplit.shownPegPoints()`).
- Stale peg data is cleared when split is switched off.

### Performance
- Cut outlines skip triangles that do not reach the cut height before allocating anything: preview 340 ms on a 240k-triangle model, Find best cut ~3 s.

### Tests
- `multitool.test.mjs` group N (N1–N5): green report for a central cut, no pegs/flagged near the bottom, manual peg slid to red then snapped back, Find best cut avoids a plank (new `models.axe`), cut exactly on a vertex ring (and inside-out). A1 updated to GPT's `…-H40-SHRINK-SPLIT2.zip` / `…-PART1of2.stl` names. 211 checks pass.

### Version boundaries
- Visible release **v2.71**; cache key unchanged scheme (`PRINT_RELEASE` in `ui-mode.js`).

---

## v2.57 — the Detail kept slider drives the picture again (regression from v2.56)

### Fixed
- **After SHRINK IT the Advanced "Detail kept" slider changed the numbers but not the picture** (Compare showed the same faceted model at 1% and at 100%).
  - **Cause (mine, v2.56).** The slider drives the live reducer's own preview (`engine.root`). v2.56 tidied the reduced model by building a *different* repaired model and installing it as the preview, so the model on screen was no longer the one the slider modifies. Pressing FIX IT after SHRINK always did this; v2.56 made it happen on almost every SHRINK of a many-piece model.
  - **Fix.** The tidy now happens **inside** the live reducer: `live-reduce.js` `apply()` health-checks each reduction and, if the model was clean going in (`engine.setTidy(true)`, set by SHRINK IT) and the reduction left it unclean, repairs it there and builds the display geometry from the repaired mesh. The model on screen is always the engine's own preview, so the slider, Compare and the working model all agree. `print-v2-ui.js` no longer installs a second model after SHRINK; the result card reads `engine.last.tidied` ("Tidied N edges the reduction disturbed").
  - A reduction that stays clean, or a model that was unhealthy before SHRINK, is not touched.
- **The slider re-bases after another tool replaced the model.** If FIX IT, FUSE IT or Make watertight has installed a new working model, the next move of "Detail kept" first re-bases the live reducer on that model (`__shrinkLiveUI.rebaseWorking`, tidy flag set from its health), then applies the slider. Percentages are then of the current model, and the picture follows.
- Cost of the in-place tidy (1M-triangle source): health check 125–250 ms per update; repair 0.4 s at 50k triangles, 0.9 s at 216k, only when needed. It is skipped above 300,000 triangles while sliding (the health card flags it; FIX IT repairs).

### Tests
- `multitool.test.mjs` groups K, K2, K3, K4 now use the **real live reducer and real simplifier** wired like `live-ui.js`: SHRINK keeps a clean model clean; the slider at 50% / 100% / 10% changes the geometry on screen (triangle count, original vertices at 100%) and the model stays clean; after FIX IT the slider re-bases and the picture follows; a clean reduction and an unhealthy model are left alone.
- `livereduce.test.mjs`: tidy off vs on (13 non-manifold edges kept vs tidied), valid normals/indices, 100% restores the original exactly. All 188 checks pass (`cd tests && npm test`).

### Version boundaries
- Visible release **v2.57**. Multitool graph **2.57** (`print-v2-ui.*`, `print-export-safety.js`, `fuse-export.js`, `split-print.js`, `split-fallback.js`, `raw-split.js`, `watertight-remesh.js`).
- `live-ui.js`, `live-reduce.js` and `crease-normals.js` carry **2.57** (`live-reduce.js` now also imports `repair-core.js?v=2.27`). `reduce-core.js`, `mesh-tools.js`, `app.js` stay **2.18**; repair graph stays **2.27**.

---

## v2.56 — SHRINK no longer breaks a clean model; no more dark patches on the base

### Fixed: MODEL HEALTH fell from 100 to "Needs attention" after SHRINK IT
- **Cause.** The simplifier (meshoptimizer, via `reduce-core.js`) does not promise to keep a mesh manifold. On a model made of many small closed pieces (the repaired dwarf has ~94) a reduction can leave a few edges shared by three triangles. Reproduced with the app's own reducer settings on a clean test model: 1 / 13 / 2 non-manifold edges at 50% / 20% / 4%. `LockBorder`, `Prune` and `Sparse` change nothing.
- **Fix.** SHRINK IT notes whether the model was clean going in (it reuses the health result already measured for the card). If it was clean and the reduction left it unclean, SHRINK runs the same gentle repair as FIX IT on the reduced model and installs the result through `__shrinkInstallWorkingModel`. The result card says what it did ("Tidied 13 edges the reduction disturbed."). On the test model 6,410 → 6,384 triangles (13 tangled edges removed); it takes ~50–120 ms.
- A model that was **not** clean before SHRINK is left alone: FIX IT stays the person's decision. A reduction that happens to stay clean is used as it is.

### Fixed: dark patches on flat areas (the base) of the reduced model
- **Cause.** Display only. A heavily reduced mesh has big triangles, and `computeVertexNormals()` averages the faces around a vertex even across a hard edge (the rim of a base), so a big flat triangle is shaded as if it were curved. The geometry was fine: on the test base 0% of the top faces pointed the wrong way or were tilted, while 9–10% of the top surface was shaded more than 12° wrong. An STL stores only triangles, so **the downloaded file never contained these patches**; a slicer shades from the triangles.
- **Fix.** New `crease-normals.js` (`creaseSplit`): vertices on a crease (faces more than 55° apart) get one copy per smoothing group, each with its own normal. Positions and triangles are unchanged (health, points and triangle counts are identical once welded), original vertex numbers stay valid (extra copies are appended). Used by the live reduced preview (`live-reduce.js`) and by FIX IT / FUSE IT results (`fuse-export.js`). A preview at 100%, or a mesh with extra vertex data (colours), uses the previous path; going back to 100% restores the original normals exactly.
- Measured: top of a decimated base shaded >12° wrong: 9.3% → 0.04% (20% reduction), 10.4% → 0.06% (5%). 1,000,000 triangles take 0.4 s.

### Tests
- `tests/crease.test.mjs`, `tests/livereduce.test.mjs` (the real reducer and the real simplifier), and groups K, K2, K3 and L in `tests/multitool.test.mjs` (SHRINK on a clean model, a clean reduction, an unhealthy model, and a model with crease-split vertices through health, STL export, FUSE IT and split).
- Against v2.55 the new K group fails exactly as reported (13 non-manifold edges remain; health never returns to 100).

### Version boundaries
- Visible release **v2.56**. Multitool graph key **2.56** (`print-v2-ui.*`, `print-export-safety.js`, `fuse-export.js`, `split-print.js`, `split-fallback.js`, `raw-split.js`, `watertight-remesh.js`).
- `live-reduce.js` and `live-ui.js` are engine-graph files and now carry **2.56** (`live-ui.js` in `index.html`, `live-reduce.js` from `live-ui.js`). `crease-normals.js` is **2.56** everywhere it is imported (`live-reduce.js`, `fuse-export.js`).
- Reducer core `reduce-core.js`, `mesh-tools.js`, `app.js` stay **2.18**; repair graph stays **2.27**.

---

## v2.55 — Split and Make watertight fixed in the multitool

### Fixed: splitting into sections (DOWNLOAD IT → 2 parts / 3 parts / Auto by maximum height)
- **DOWNLOAD IT no longer switches Fuse on.** It used to tick the legacy `fuseSolidToggle` whenever a split was chosen. The Fuse export listens in the capture phase and calls `stopImmediatePropagation()`, so it swallowed the click and the split never ran (on a model made of several closed pieces it failed with "disconnected solids" and saved a plain STL instead). Fuse is only ever used through **FUSE IT**; the Fuse export also steps aside whenever a split is requested.
- **Several separate closed pieces are valid.** `split-print.js` and the Fuse export no longer require `components === 1`. The cut planes slice every piece, and the Fuse export reports "N separate watertight pieces" instead of failing.
- **Pegs only where material exists on both sides of the cut.** The probe used to look only below the cut, so on multi-piece models a peg could be attached to nothing. A peg that cannot be built now leaves a flat cut for that joint instead of failing the whole split, and the status message only claims pegs that were really added.
- **Inside-out meshes.** A closed mesh whose triangles face inwards gave Manifold a negative volume, which silently disabled pegs and could invert cut parts. `fuse-export.js` now turns such parts outward; `raw-split.js` does the same for the direct fallback.
- **Direct (capped) fallback** left open edges when a cut plane passed exactly through a ring of vertices. Such cuts are nudged by 0.02% of the height so the cap outline is complete.
- **Cut slider:** `print-v2-ui.js` read/wrote `splitCutPct`, which does not exist. It now uses the real `splitCutHeight`, so the cut position reaches the split engine.
- **Auto by maximum height** now has a visible **Maximum part height** box (`v2MaxHeight` → `splitMaxHeight`). The engine never makes a part shorter than 20 mm.
- `syncSplitControls()` is called from a page-wide `MutationObserver`; it now writes only when a value actually changed, so it cannot re-trigger itself.

### Fixed: Make watertight
- It rebuilt `app().originalModel`, downloaded a `-watertight.stl` and then disposed the result. It never replaced the working model, never refreshed health and never cleared the warning.
- It now rebuilds the **current working model** and installs the result like every other tool, through the new shared helper `window.__shrinkInstallWorkingModel(root, kind)` in `print-v2-ui.js` (the same steps FIX IT uses): `setPreview` → `setWorkingModel` → `show('optimized')` → restore the camera → `notifyReduced` → change chip → clear the red panel. Health is refreshed straight away and a **REBUILT** chip appears.
- The rebuilt skin must pass the shared `meshHealth` check before it replaces anything. If the rebuild is refused (gaps too big, too heavy) or unhealthy, the working model, the warning panel and the camera are left exactly as they were and nothing is downloaded.
- Position, orientation and scale are those of the model being rebuilt (tested inside a scaled, rotated, moved parent).

### Tests (new)
- `tests/mt-harness.mjs` loads the **real** `print-v2-ui.js`, `fuse-export.js`, `split-print.js`, `split-fallback.js`, `raw-split.js`, `print-export-safety.js` and `watertight-remesh.js` into jsdom with the real Manifold library, and the tests click the visible buttons.
- `tests/multitool.test.mjs` (76 checks): flat 2/3 parts, keyed pegs, auto by maximum height, the cut slider, no self-triggering page watcher, multi-piece models, inside-out models, the direct fallback (flat and pegs), a failing peg, splitting the working model rather than the original, a stale Fuse toggle, FUSE IT then split, Make watertight (replace, viewer, camera, health, chips, transform, refusal).
- Run against the previous v2.54 code the split groups fail; against this release all 128 checks in the six test files pass.

### Version boundaries
- Visible release: **v2.55** (`index.html`). Print-multitool graph key: **2.55** (`print-v2-ui.js`, `print-v2-ui.css`, `print-export-safety.js` and what it imports).
- Repair graph (`repair-core.js`, `repair-worker.js`, `solid-rebuild.js`) stays **2.27**; reducer/core engine stays **2.18**.

---

## v2.37–v2.54 — reconstructed from commit titles (these releases were not documented here)
This summary comes from `git log`, not from release notes. Check the commits before relying on any detail.
- **v2.37–v2.38** consolidated the Simple Print layout and made the full print dashboard the only print interface.
- **v2.39–v2.42** made 3D Print a multitool (Fuse / SHRINK / Download, any order), added Protect Detail to the SHRINK tool and stacked the tools beside a larger viewer.
- **v2.43–v2.45** detail-preserving repair before the voxel Fuse fallback; watertight fallback defaults to high detail; watertight multi-part meshes count as healthy.
- **v2.46–v2.48** automatic MODEL HEALTH chart on the viewer with a **FIX IT** action; FIX IT uses a gentle, non-Boolean repair that keeps the original surface.
- **v2.49** cumulative tools: `window.__shrinkWorkingModel()` / `__shrinkSetWorkingModel()`; Fix, Fuse, SHRINK, export and split all act on the latest working model; the live reducer can rebase onto it.
- **v2.50** download file names standardised to `<name>-SHRINK…`; applied-change chips.
- **v2.51–v2.54** FIX IT re-arms when later tools create issues; FIXED/FUSED/SHRUNK chips; corrected compare rendering and normals; NaN triangle labels fixed.

---

## v2.36 — Restore actual Oct 3 layout

### Restored from history
- Restored `simple-wizard.css` from the last Oct 3 build, commit `67ce3c` (v2.25).
- Restored `simple-preflight.css` from the same historical commit.
- This is the real pre-movable-panel layout rather than a new approximation.

### Preserved
- Current v2.31–v2.33 repair/reduction/shared-health reliability work.
- v2.32 Download as it is / Continue anyway behaviour.
- v2.33 STL orientation and camera/view preservation.
- v2.33 stable live reduced preview.
- New amber warning colour for a bypassed mesh remains, but no newer layout rules remain.

### Scope
- No engine or geometry algorithm rollback.
- `simple-mode.css`, `print-v2-ui.css`, and `style.css` were already identical to the Oct 3 state.

---

## v2.35 — Natural-height controls

### Layout
- Controls / Check-Repair on the left now use natural content height instead of being forced to match the viewer depth.
- The viewer remains the dominant right-hand panel with a tall browser-relative height.
- Desktop grid is roughly 32% controls / 68% viewer.
- Returned to normal document flow and normal page scrolling.
- Removed the remaining equal-height assumptions from the v2.34 CSS reset.

### Scope
- CSS/layout only.
- No repair, reduction, mesh-health, camera or orientation logic changed.

---

## v2.34 — Layout reset

### Removed
- Removed the v2.28+ draggable/dockable panel system.
- Deleted `panel-layout.js` and `panel-layout.css`.
- Removed drag handles, saved left/right panel preference and JavaScript workspace-height recalculation.

### Restored
- Returned desktop Simple mode to the fixed pre-v2.28 two-column layout:
  - Controls / Check-Repair on the left
  - 3D viewer on the right
- Workspace sizing is CSS-only again.
- Both columns use the same browser-relative height.
- Controls and preflight cards scroll internally when their content is taller than the workspace.
- The 3D viewer fills the remaining column height.

### Preserved
- v2.33 orientation fix and camera/view-state preservation.
- Stable live reduced preview during reduction.
- v2.31/v2.32 reliability, shared mesh-health, reduction and repair improvements.
- No geometry algorithm was rolled back.

---

## v2.33 — Viewer stability

### Orientation / camera
- Fixed repaired/rebuilt STL reopen orientation: internal Y-up geometry is exported with `zUp:true` before re-import, matching SHRINK's STL importer.
- Added camera/view-state capture and restore around the repair/rebuild reopen.
- User rotation, zoom and OrbitControls target now survive that internal reopen.

### Flicker
- During Simple reduction the live reduced preview remains on screen instead of the wizard switching back to Original between updates.
- Showing the same model repeatedly is now idempotent, avoiding scene remove/add churn.

### Desktop viewport
- Loaded Simple mode is locked to the desktop browser viewport; controls scroll internally instead of forcing page scroll.
- Workspace height is capped to the visible viewport even if the page had previously been scrolled.
- Removed the permanent body-wide MutationObserver from `panel-layout.js`.
- Layout mounts via a short startup retry and explicit SHRINK events instead of reacting to every text/result DOM mutation.
- The layout module exposes an explicit resize hook and the Simple wizard calls it when model-loaded state changes.

### Scope
- No reduction algorithm, repair algorithm or mesh-health rule changed.
- User-facing release: **v2.33**.
- Repair graph remains **v2.27**.
- Reducer/core algorithm graph remains **v2.18**; `app.js?v=2.33` is a viewer-shell cache key only.

---

## v2.32 — P1 Simple-mode tidy-up

### Simple quality presets
- Removed misleading millimetre claims from the home-user quality choices.
- Simple presets are now described as what they actually are: conservative triangle targets for dense models:
  - Maximum detail: ~450k
  - Best detail: ~320k
  - Balanced: ~240k
  - Smallest file: ~170k
- The internal mm values remain only for explicit Compare/Tools measurements and rebuild-detail estimates.
- Compare still opts into the real BVH surface-loss measurement.

### Reduction ownership
- Deleted `simple-focus.js`.
- Moved its target-selection logic into `simple-mode.js`, so one controller owns Simple reduction.
- Removed the click interception / temporary fake “saved percentage” state.
- Fine-tune now updates the target silently and performs one awaited `runExact()` reduction instead of two overlapping reductions.
- Simple exports keep Fuse off unless the user deliberately chooses it in Tools.

### User choice
- A clean model now offers **Download as it is** before any reduction.
- If normal repair fails, choices are **Stronger fix**, **Continue anyway**, **Download as it is**, or **Tools**.
- If the stronger rebuild also fails, the user can still **Continue anyway** or **Download as it is**.
- Continuing with known mesh faults keeps an amber warning visible; SHRINK does not pretend the model passed.

### Cleanup
- Removed the duplicate `viewer-auto-button.js` dynamic import; the helper now loads once.
- Added regression assertions for unchanged download and preflight bypass.

### Version boundaries
- User-facing Simple/UI release: **v2.32**.
- Repair graph remains **v2.27**.
- Core reducer remains **v2.18**.

### Next
Browser-test Duric again. If stable, prototype the new recipe/job-state flow beside the existing UI behind a flag rather than adding another override layer.

---

## v2.31 — P0 reliability cleanup

### Reliability
- Restored the missing repair regression cases: flipped triangles, tangled edges, duplicates, inside-out shells, overlapping clean parts, large holes, degenerate triangles and pre-weld equivalence.
- Added GitHub Actions CI to run the regression suite on every push/PR plus the dense-mesh performance smoke test.
- Simple Print now skips the expensive BVH visual-loss measurement during normal operation; Compare can still request it explicitly.
- Simple reduction now awaits `live-reduce.runExact()` / the reducer promise rather than polling `#verdict`.
- Removed the remaining Simple-mode verdict polling from fine tuning.
- Replaced Simple's post-reduction Manifold validation with the shared v2.27 mesh-health worker.
- Removed the remaining legacy Simple repair Manifold validation; Manifold is now reserved for deliberate Fuse/Split work.
- `print-export-safety.js` now reports topology through the same `healthOfModel/meshHealth` definition used by preflight and repair.

### Consistency
- `index.html` owns the visible app version; `simple-wizard.js` no longer writes the badge.
- The Simple shell and its helper imports use a single v2.31 cache key.
- User-facing navigation uses **Tools** consistently; old **Advanced** wording has been removed.
- Main Simple reduction action is now **Make smaller** rather than **SHRINK IT**.

### Version boundaries
- User-facing Simple/UI release: **v2.31**.
- Repair graph remains **v2.27**.
- Underlying reducer/core engine remains **v2.18**; no reducer algorithm rewrite was made in this release.

### Next
Stop here for a real-browser Duric test before beginning the proposed recipe/state-machine Simple workflow.

---

## v2.30 — Full-height repair module

### Fixed
- Step 1 **Check / Repair** now stretches to the same full desktop module height as the 3D viewer.
- Removed the old `align-self:start` behaviour from the preflight card.
- Repair/preflight content scrolls internally if it exceeds the available height.
- Preflight CSS gets a fresh v2.30 cache key so browsers do not retain the older short-card layout.

---

## v2.29 — Fill the desktop window

### Changed
- Desktop workspace height is calculated from its real top position to the bottom of the current browser viewport.
- Controls and Viewer now stretch to the same available height.
- Controls scroll internally when their content is taller than the screen.
- Viewer expands to fill the available workspace instead of stopping at a fixed maximum height.
- Removed the old 900px Simple-workspace height cap.
- Dockable left/right panel preference from v2.28 is preserved.
- Mobile layout is unchanged.

---

## v2.28 — Dockable left/right panels

### Added
- Desktop **Controls** and **3D viewer** now behave like dockable modules.
- Drag one module onto the other to swap left/right.
- Clicking the small ↔ module strip also swaps sides.
- Layout choice is saved in `localStorage`, so each browser/user can keep a personal preference.
- Works in Game mode and Simple Print mode.
- Mobile/tablet layouts remain stacked and ignore the left/right preference.

### Architecture
- Added `panel-layout.js` and `panel-layout.css`.
- No repair/reduction engine code changed.

---

## v2.27 — One definition of "clean", and repair off the main thread

### Fixed
- Preflight, post-reduction guard and repair now share one mesh-health check (open, tangled and flipped edges fail; empty triangles are reported but never block). Removes the "repaired, then could not confirm a clean mesh" loop.
- Repair is substantially faster and lighter on dense meshes and now runs in a Web Worker with progress and Cancel where supported.
- A new upload now cancels any running repair/rebuild; stale timers and results from an older upload are ignored.
- A reduced mesh that already passes the shared check is accepted as it is instead of being sent through needless back-off/repair.
- Reduced-model normals are recomputed once per connectivity change rather than on every UI change.

### Removed
- Unused `simple-goals.js` / `simple-goals.css`.

### Cache keys
- Repair graph (`repair-core.js`, `repair-worker.js`, `solid-rebuild.js`) is on key **2.27**; the core engine graph stays on **2.18**.

### Testing note
- Claude's supplied regression suite reports 51 checks passing on the handoff pack. Browser/Duric acceptance testing is still required.

---

## v2.26 — Game viewer controls separated

### Fixed
- Moved the **Drag to rotate · Scroll to zoom · Right-drag to pan** help pill inside the actual 3D viewer area.
- Kept the large red **Find the smallest that still looks the same** action in its own row below the viewer.
- Prevents the help text and action button overlapping in Game mode.
- Loaded the viewer layout helper with its own v2.26 cache key without retagging the v2.18 core engine graph.

---

## v2.25 — Simplify and stay responsive

### Changed
- Reframed Simple Print around **Repair → Reduce → Prepare/Download**.
- Simple mode now aims for a sensible print mesh rather than the absolute smallest possible mesh.
- Replaced the normal exhaustive reduction search with conservative starting targets.
- Typical Simple starting targets:
  - Maximum detail: ~450k triangles / minimum ~42% kept
  - Best detail: ~320k / minimum ~30%
  - Balanced: ~240k / minimum ~22%
  - Smallest file: ~170k / minimum ~16%
- If the first reduced candidate damages topology, SHRINK makes one safer attempt rather than launching repeated repair/remesh passes.
- If that still fails, Simple mode prefers the full repaired mesh rather than forcing a broken reduced version.
- Simple download no longer Boolean-fuses everything by default.
- **Advanced** was renamed **Tools** in the user-facing switch.
- Power-user controls are hidden from the normal Simple journey but preserved in Tools.
- Loaded desktop layout now collapses the large header and lets the right panel scroll independently while the viewer stays in place.
- Removed unnecessary broad DOM watching from the simplification layer.

### Why
A million-triangle print sculpt could trigger too many expensive reduction, detail and topology checks, making Chrome jumpy or temporarily unresponsive. The product goal is now “small enough, clean and responsive”.

---

## v2.24 — Topology-aware reduction backoff

### Changed
- After reduction, if the visually smallest candidate was structurally invalid, SHRINK progressively kept more geometry until it found a clean candidate.
- Corrected the result headline so an invalid reduced mesh no longer said **Ready to print**.
- Recomputed vertex normals after heavy reduction to prevent the reduced preview appearing artificially dark.

### Why
A repaired ~1M triangle sculpt could reduce to ~15% visually, but the resulting topology was no longer printable.

### Superseded by v2.25
The multi-step backoff worked but could still be expensive. v2.25 simplified it to a conservative first target plus a limited fallback.

---

## v2.23 — Automatic post-reduction tidy

### Changed
- Added a second safety check after reduction.
- If aggressive reduction introduced small topology faults, SHRINK tried to tidy the reduced copy automatically.
- Only exposed stronger repair/rebuild options if that automatic tidy failed.

### Why
Users should not be asked to manually “repair again” immediately after already completing the repair stage.

### Superseded by v2.24/v2.25
Repair-after-reduction was replaced by keeping more geometry when possible.

---

## v2.22 — Simple Print wizard

### Changed
- Reorganised Simple Print into:
  1. Check / Repair
  2. Printer & size
  3. Reduce
  4. Prepare / Download
- Removed the old three-choice “What do you want to do?” decision from Simple mode.
- Added a repair checkpoint:
  - **Download repaired STL**
  - **Continue to printer & size**
- Hid Original/Reduced and Compare controls until a real reduced result exists.

### Why
Repair is a complete useful job by itself, and technical operations such as Fuse should not be the first decisions presented to home users.

---

## v2.21 — Upload preflight gate

### Added
- Automatic mesh health check immediately after print-model upload.
- Simple workflow is locked until a broken model is repaired or rebuilt.
- Conservative repair is tried before stronger voxel rebuild.
- Repaired geometry becomes the new in-memory working source.
- Separate closed printable pieces are accepted and do not require fusion.
- Failure state offers original download / Tools / re-upload rather than continuing on a broken mesh.

### Why
Reduction should never be the first operation on geometry SHRINK already knows is broken.

---

## v2.20 — Compact Simple layout

### Changed
- Stopped the right Simple panel stretching to the full viewer height.
- Removed large dead gaps between controls.
- Kept action controls grouped near the content they belong to.

---

## v2.19 — Three workflow goals experiment

### Added
Simple Print briefly offered:
- **Make it smaller**
- **Make it one solid**
- **Do both**

### Important behaviour
- Fuse-only forced 100% geometry so it did not secretly reduce.
- Fuse/Do both could attempt safe repair.

### Superseded by v2.22
The three-goal choice was removed because Simple mode should decide the technical path rather than asking the user to understand Fuse vs Reduce.

---

## v2.18 — New Simple-mode baseline

### Added / established
- Large Simple-mode print workflow layered over the existing engine.
- Repair core and stronger solid rebuild path.
- Background worker for heavier rebuild work.
- Save/load printer settings.
- Fine tuning, compare and detail-protection tools.
- Simple/Advanced split, later renamed Simple/Tools.
- Current core engine graph remains based on this v2.18 generation.

---

## v2.04 — Voxel/parity remesh direction

### Changed
- Replaced the earlier nearest-normal inside/outside remesh test with a voxel/parity-style rebuild approach.
- Treated sculpt subtools as separate volumes before union-style rebuild.

### Why
The earlier remesh could create floating shards/spikes around dirty overlapping sculpts.

---

## v2.03 — Remesh crash safety

### Added
- Workload/triangle safety gate before heavy browser remeshing.
- More conservative remesh limits.
- Friendly “too heavy to remesh safely in your browser” message.

### Why
Dense sculpts could make Chrome run out of memory during synchronous remesh work.

---

## v2.02 — Mobile warning

### Added
Non-blocking mobile/tablet warning encouraging users to use a laptop/desktop for large 3D files, fusion, rebuild and splitting.

---

## v2.01 — Print upload state

### Added
- Dedicated large **Drop a sculpt here** print-mode upload panel.
- After load, upload collapses to a smaller **Change model** control.

---

## v2.00 — Four-step Print UI

### Added
First major home-user print dashboard:
1. Printer & size
2. Fuse it baby!
3. SHRINK my model
4. Download

### Notes
- Generic Resin / FDM / Custom printer choices.
- Height and quality controls.
- Viewer integrated into the dashboard.
- Split and peg options available on download.
- Existing Game mode preserved.

### Later direction
The v2.00 “Fuse first as a visible step” concept evolved into the current approach where Repair and Reduce are headline jobs and Fuse is an internal/Tools preparation operation.

---

## Earlier print-tool milestones

### v1.92–v1.93
- Added first **Make watertight** repair/remesh UI.
- Added a large automatic “find the smallest that still looks the same” button.

### v1.90–v1.91
- Adjustable split-height slider and live cut plane.
- Fuse diagnostics panel.

### v1.87–v1.89
- Direct split fallback with peg/socket joints and topology warnings.
- Pre-Fuse weld/degenerate/duplicate cleanup.
- Standardised joint orientation: upper section = male pegs; lower/base = sockets.

### v1.77–v1.86
- Introduced Fuse and Split workflows.
- Browser Manifold loading and construction fixes.
- Safety fallbacks.
- Fixed Game mode accidentally inheriting Print protection state during GLB save.

---

## Maintenance rule

For future releases:
- keep this file focused on meaningful behaviour/architecture changes
- do not list every tiny CSS commit
- preserve Git commit messages for implementation-level detail
- update `CLAUDE.md` whenever the handoff rules or architecture change
