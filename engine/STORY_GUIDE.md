# How to add stories and species
Read engine/rt.js, engine/rig.js, engine/species.js(+species-kit.js) and engine/stories/islands.js (the quality bar: study it and `node engine/sheet.mjs islands-later-now 0.3,1.7,3,4.6,6,7.6,8.6,9.7,11.4 /tmp/x.jpg`).
Rules
- draw(ctx,t,env) must be a pure function of t (deterministic, no state, no Math.random/Date), browser + node safe. Use env.cast.left/right ({species,outfit}) so any animal can play, env.labels for the titles.
- 10-13s. Original ideas and designs only: no copy of the "Wish/Work farm with fence and sugarcane" reel, no known characters, logos or brand names. No gore, deaths, sexual or demeaning content: slapstick only.
- Arc: t=0 opens mid-danger (visible threat, both characters reacting, loud hook, understandable muted in 1s) -> split choices by 1.2s -> something changes on screen every ~0.7s -> first peak by 5s -> bigger peak ~7s -> winner's payoff + loser's screaming regret -> last 0.8s a transition that covers the full screen and matches t=0, so the loop is seamless. A visible countdown, rising meter or approaching danger throughout helps retention.
- One shared world, not two panels with a hard border line. No frames, borders, watermark, emoji glyphs, or explanatory text beyond the 2 labels (tiny in-world text/number ok).
- Layout 1080x1920: labels centred ~x278/806,y372, max width 400. Keep faces/action within x 40-1040, y 420-1520. Below 1540 is covered by app UI: fill it with nice scenery. Character feet ~y1370, scale ~1.02 so heads are big. Never let characters cover labels or each other's faces; hands/props must not hide the mouth/eyes unintentionally.
- Draw props with `ink` (thick outline + cel shade), bright saturated colours, layered depth, secondary motion (sway, particles, dust, sparkles), anticipation + overshoot, squash & stretch, camera shake/punch-in on hits.
- sfx list synced to the action; drops at the 1-2 main hits; types listed in CONTRACT/audio.mjs.
- Provide 3-5 altLabels, cast lists with 3+ species each side that suit the script, 3 hooks, 3 captions (first line = strong hook, end with a natural question or "send this to..."), tags, coverT (most dramatic frame), coverText (<=3 words, not used in frames, only on the cover).
- Check with sheet.mjs (path or id), LOOK at the images, fix layout faults, test another cast with LEFT=.. RIGHT=.. env, and check frames every 0.15s through fast actions at least once.
Species: object keyed by name in your species-X.js using species-kit helpers; must include `look` (default outfit). Check with all faces via your own test sheet.
