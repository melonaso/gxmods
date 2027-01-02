# Mensajes para Claude local

Envíelos **uno por uno**. Espere a que termine cada uno y revise el resultado antes de enviar el
siguiente. Tenga abierto **un solo juego** en Studio a la vez.

## A. Juego de los muñecos (Don't Blink)

1. Abra Studio con el juego de los muñecos ("Posición 1").
2. En CMD, uno por uno:

```
cd C:\Users\JJ\SnowmenGame
```

```
claude --continue
```

El juego ya es público. **Guardar en Roblox** no cambia lo que ven los jugadores; **Publicar** sí.
Publique solo cuando haya probado los cambios.

### A1. Remake del muñeco

```
We are working on the live snowmen game. First confirm the open place is "Don't Blink: Survive the Snowmen" (it has Workspace.Stages and ServerScriptService.Services). If it is not, stop and tell me. The game is public: save your work, but do not publish until I approve. Before changing anything, run all tests and the backup export.

Task: remake the snowman, both forms. Keep the idea, raise the quality a lot.
1. Normal form: still clearly a snowman, but unsettling. Replace the perfect spheres with uneven packed snow, ice and dirt patches, mismatched coal eyes, a crooked carrot nose, a pebble smile that is slightly too wide, a worn scarf, and branch arms with twig fingers.
2. Monster form: the same creature with its body cracked open, so players see it is the same snowman. Hunched and taller, long jointed arms with claws, cracked ice skin, layered teeth of different sizes, a jaw that opens, and deep sockets with glowing eyes. No blood and no gore, so the age rating does not go up.
3. Quality: use real meshes and PBR materials instead of stacked parts where possible. If your Studio tools can generate meshes or materials, use them. Free Creator Store assets are allowed only if you delete every script inside them and tell me which ones you used. No paid assets. The design must be original, not a character from another game or film.
4. Animation: small idle twitches, a jerky chase, a head that snaps toward the nearest player, a moving jaw, and a better transformation between forms. Use the new model in the jumpscare, and show the whole face clearly for a moment before the close-up.
5. First build 2 variants of each form in a test area outside the map. Show me screenshots and wait for me to choose. Do not replace anything before that.
6. After I choose, gameplay must stay the same: speeds, catch distance, hitbox, the "moves only when nobody is watching" rule, berserk and revive. Check FPS with 8 snowmen on normal and low graphics, and keep the low-graphics fallback.

At the end, run all tests, test a full death in Play, save, run the backup export, and tell me what changed.
```

### A2. Interfaz y letras (cuando el muñeco esté aprobado)

```
Task: redesign the whole UI of the snowmen game. It looks plain right now. Save your work, but do not publish until I approve.
1. Fonts: use Creepster for titles and danger messages (DON'T BLINK, TIME'S UP., YOU WERE CAUGHT, SHOP), and one bold condensed font such as Oswald for everything else (timer, presents, prices, buttons, descriptions). Long text must stay easy to read.
2. Style: dark night-blue panels with frosted edges, icy white text, blood red only for danger, gold only for coins, and green only for buy buttons. Add outlines or shadows so text is readable over snow. Put colors, fonts and sizes in one shared theme module, so every screen matches.
3. Screens to redesign: lobby countdown, stage and presents HUD, timer, players alive, carried present, shop (cosmetics and Robux tabs), revive window, spectating, results and loading.
4. Motion: short pop when a present is delivered, timer that pulses in the last 30 seconds, shake on TIME'S UP., and smooth opening and closing of the shop. Keep it short, and never block the player's view during a chase.
5. It must work on PC and on a small phone. Text must not be cut off, buttons must be easy to tap, and nothing may cover the mobile jump button or joystick. Test with Spanish and Portuguese text, because the game is auto-translated: accents and ñ must display correctly, and longer words must fit.
6. Fix two things in the shop: item previews are blank the first time it opens, and check that an account that does NOT own the passes sees the price and can buy. On my account both passes show OWNED, and I need to be sure other players do not see that.
7. Do not change product IDs, prices, saved data or gameplay.

First show me screenshots of 2 style options for the HUD and the shop, and wait for me to choose. At the end, run all tests, test in Play on PC and phone size, save, and run the backup export.
```

## B. Juego de derecho penal (JuicioPenal)

1. Cierre el juego de los muñecos y abra Studio con **JuicioPenal**.
2. Active los servicios de API: Archivo → Configuración de experiencia → Seguridad.
3. En CMD, uno por uno:

```
cd C:\Users\JJ\JuicioPenal
```

```
claude --continue
```

### B1. Terminar el modo estudio

```
Continue from PROGRESS.md. First confirm the open place is placeId 74269695126927. If it is not, stop and tell me. I turned on Studio access to API services.

Build what is left of the study mode: the remaining modules, the server script, the Spanish menu, the case screen and the courtroom. Keep the legal text exactly as it is in casos.json.

Make the UI look designed, not plain: an elegant serif font for titles, a clean and very readable font for the cases, a dark wood, cream and gold palette, clear green and red feedback after answering, and short animations. Reading comes first: comfortable text size, good spacing, and no long text on busy backgrounds. Accents and ñ must display correctly. Put colors, fonts and sizes in one shared theme module.

Get all tests to pass, test it in Play on PC and phone size, and confirm that progress is still there after leaving and rejoining. Save to Roblox, run the backup export, and update PROGRESS.md. Do not build the city, roles or trial yet.
```

### B2. Modo 1: Patrimonio (cuando el modo estudio esté aprobado)

```
The study mode is approved. Read 2026-12-28-juicio-penal-design.md again. Now build only the city phase of "Modo 1: Patrimonio", with 1 human criminal against police controlled by the game. Do not build the exam, custody, trial or the other 4 modes yet.

1. Map: one small original Mexican town at night: plaza, grocery store, jewelry stand, shoe store with a display window, a few houses, a police station, and a hideout. All player-facing text in Spanish.
2. Five objectives, each possible once per round. Each one uses its case id from casos.json:
   - robo-tienda: take headphones from the store and leave without paying.
   - abuso-bicicleta: a neighbor lends you a bicycle; give it to your cousin instead of returning it.
   - fraude-joyas: sell a glass necklace as diamonds through a short dialogue.
   - extorsion-cuota: demand a weekly payment from a shopkeeper through a short dialogue.
   - dano-escaparate: break the shoe store window with a stone.
3. Stealth: cameras and witnesses have a visible field of view. If a crime is seen, the police go to that place. Hiding makes them lose track.
4. Fact log on the server: for each crime, record the case id, time, place, who saw it, and 1 to 3 pieces of evidence. The exam and the trial will use this later, so keep it in its own tested module.
5. Round: 6 minutes. The hideout opens after 3 objectives. The round ends with an arrest, reaching the hideout, or time running out. Then show the list of facts without naming the crimes.
6. No loot selling, fuel or getaway cars. No blood. Everything must be original.

Use test-driven development, keep the study mode working, and test full rounds in Play: one escape and one arrest. Check it on phone size, save, run the backup export, and update PROGRESS.md.
```

### Después

Examen, custodia y juicio, y luego los modos 2 a 5. Se escriben cuando el modo 1 funcione, porque
dependen de cómo quede.
