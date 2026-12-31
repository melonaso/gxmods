# Estado del proyecto (para empezar un chat nuevo) — 26 dic 2026

Leer primero `CLAUDE.md` (reglas, estadísticas y lecciones del canal). Este archivo resume dónde quedó el trabajo.

## Cómo trabajar con el dueño
- Español breve, directo y formal (de «usted»). Explicar las cuentas como proceso y, entre paréntesis, cualquier
  concepto técnico. Usar «they/them» si se habla del dueño en tercera persona.
- No mencionar TikTok ni Instagram. No subir canciones comerciales al repositorio. Nunca pedir claves en el chat.
- Rama de trabajo: `claude/eager-lovelace-lirq6o`. Hacer commit y push al terminar cada cosa; no crear PR.
- Un Short en 0 vistas no se borra ni se vuelve a subir.

## Tanda de cada domingo
Tarea programada (domingos 7:40 a. m., México) que abre un chat nuevo para los 14 Shorts de la semana. Guía: `brand/DOMINGO.md`.
Último Short usado: **141**. Última fecha ocupada: **5 ene 2027**.
**Semana del 4 al 10 ene (138–151):** los 4 primeros ya están **entregados** el 29 dic con video y textos (`brand/guiones/guiones-138-141.md`,
`brand/textos-138-141.md`): 138 + 139 el 4 ene y 140 + 141 el 5 ene, los dos de cada día a las 12:00. **La tarea del domingo 3 ene hace solo
los 10 que faltan: 142–151, del 6 al 10 ene**, aunque su mensaje diga 14.
Piezas nuevas en `engine2d/cine3.js` (sección «Tanda 138–141»): `placa()` (fondo fijo guardado en memoria), `cama`, `zetas`, `ronca`, `linterna`,
`tanques`, `aletas`, `ramaSeca`, `bergantin`, `timon`, `farol`, `barril`, `vecino`/`vecinoLejos` (gente bailando), `entramado`, `antorcha`;
sonido de ambiente `ronquido` en `tools/sfx.py`.
Si el dueño pide videos nuevos en otro chat: primero «Aviso de tanda repetida» de la guía, sin generar nada.

## Flujo de un Short con voz
1. Guion en `brand/guiones/` (campo `say` con números en palabras). El dueño lo graba en lovevoice.ai y manda el mp3.
2. `episodes/<ep>/voice.mp3` + `script.json` (copiar uno reciente, p. ej. `short103-supernova`: `tempo 1.15`,
   `semitones 2`, `loop 0.45`, `hookZoom 0.12`, `whip`, `grade`) + `episode.js` (una función por escena).
3. `python3 tools/voice.py <ep>` → `python3 tools/qa/st.py <ep>` (inicio y frases de cada escena).
4. Vista previa: `bash tools/qa/pv.sh <ep> 0.3,2.8,... out/qa/pv.jpg` (cuadros sueltos a 1080×1920);
   más rápido con muchos cuadros: `bash tools/qa/pv2.sh <ep> out/qa/x.jpg 0.05,3 5,7 9,11` (cada grupo se dibuja a la vez).
5. Construir: `setsid nohup bash tools/qa/qy.sh <ep> > /dev/null 2>&1 &` (cola con candado; avisa en `out/qa/qy.txt`,
   registro en `out/qa/build-<ep>.log`). Tarda ~5–10 min por Short.
6. Revisar: `bash tools/qa/seam.sh <ep>` (duración, unión final–inicio, volumen ≈ −17 dB medio) y
   `bash tools/qa/finalsheet.sh <ep>` → `out/qa/final_<ep>.jpg` (3 cuadros por escena).
7. Textos: entrada en `brand/copy.json` (indent 2) → `python3 brand/build_copy.py` → `brand/VIDEOS.md` y
   `out/subir/<título>.mp4`. Mandar al dueño el mp4 y su bloque de `VIDEOS.md`.
- `out/` y `build/` no están en git: en una máquina nueva hay que correr `bash tools/preparar.sh` y volver a construir.

## Último trabajo
- Shorts 100–107 terminados y entregados (con textos). Orden de publicación, 2 por día a las 12:00:
  día 1 vaciar el mar + dos lunas · día 2 marea 16 m + explotar una estrella · día 3 cascada en el mar + dos soles ·
  día 4 Amazonas seco + año sin verano.
- Nichos 2027: resumen del video de referencia y propuesta en `brand/NICHOS_2027.md`.

## Pendiente
- **Shorts 116–123 (23 dic):** los ocho con voz y animados (textos en `copy.json`); el 121 (tormenta sin fin) llegó el 23 dic. Los siete entregados el
  22 dic tenían un parpadeo sin parar en el último segundo (`blinkAt` con tiempo negativo): corregido y vueltos a mandar. Calendario, dos por
  día a las 12:00: 24 dic 116 + 117 · 25 dic 118 + 119 · 26 dic 120 + 121 · 27 dic 122 + 123. Recordar publicar el comentario fijado.
- **Shorts 124–137 (26 dic): con voz, animados y con textos** (guiones y cifras en `brand/guiones/guiones-124-137.md`; textos juntos en
  `brand/textos-124-137.md`, hechos con `tools/qa/textos.py`). Calendario, dos por día a las 12:00: 28 dic 124 + 125 · 29 dic 126 + 127 ·
  30 dic 128 + 129 · 31 dic 130 + 131 (el 131, Año Nuevo dos veces, tiene que salir ese día) · 1 ene 132 + 133 · 2 ene 134 + 135 ·
  3 ene 136 + 137. Recordar publicar el comentario fijado.
- **Nicho nuevo (18 dic):** el dueño eligió un canal aparte de **la Biblia explicada con su stickman dibujado a mano**
  (es cristiano y estudia la Biblia; descartó derecho, fitness, dinero, ajedrez y dibujo por no dominarlos). Propuesta
  completa en `brand/BIBLIA_STICKMAN.md`. Esperando: nombre del canal, hoja del personaje (24 poses + bocas +
  accesorios) y prueba de comentarios.
  - **Short de Goliat armado** (`episodes/biblia01-goliat/`, ~54 s con tiempo de lectura): usa los PNG de
    `biblia/dibujos/personaje/` + Goliat, David, honda, brazo, mano y rollo dibujados en código con trazo tembloroso.
    Guion para grabar: `brand/guiones/biblia01-goliat.md`. Muestra: `biblia/prueba-goliat.jpg`. Falta: voz del dueño
    (`voice.mp3` → `tools/voice.py`), música tranquila y render final.
  - **Historia larga de Jonás v2 (19 dic)** (`episodes/biblia04-jonas/`, ~8.5 min sin voz, 30 escenas): rehecha con las
    correcciones del dueño (sin gancho, versículo en la esquina, pausas de lectura, música por escena, siluetas
    rellenas, ciudad feliz). Reglas en `brand/BIBLIA_STICKMAN.md` («Historias largas»). Falta: revisión del dueño y su
    voz (guion en `brand/guiones/biblia04-jonas.md`). Se suben cada 3 días.
    **v3 (20 dic):** contornos de color por personaje (Jonás celeste, gente por tipo, asirios bronce) y ritmo más ágil
    (8:31 → 7:10 sin voz). **Aprobada por el dueño (20 dic).** Guion de voz enviado
    (`brand/guiones/biblia04-jonas-voz.txt` y `-voz-partes.txt`, 7 partes ≤ 1,000 caracteres). Recibidas las 7 partes
    (`episodes/biblia04-jonas/voz/`, identificadas por sus pausas) y unidas en `voice.mp3` (411.5 s → 341.5 s sin silencios).
    Voces de personajes **aprobadas por el dueño (21 dic)** (`"voces"` en `script.json`; muestra en
    `out/qa/jonas-voces-muestra.mp3`). **Video final con voz (22 dic):** 5:54, 2560×1440, 60 fps, −16 LUFS
    (`out/biblia04-jonas.mp4`; revisión `out/qa/biblia04-jonas-voz-720.mp4`). Paquete de publicación (títulos, 3
    miniaturas, descripción con capítulos) en `brand/biblia/04-jonas.md`. **Aprobado por el dueño (22 dic): listo para subir.**
  - **4 Shorts de datos curiosos (23 dic), ya con voz (24 dic)**: reyes magos (`biblia05-reyes`, 34.0 s, subir antes
    del 6 ene) y la Serie El diluvio: arca (`biblia06-arca`, 37.0 s), animales de dos en dos (`biblia07-animales`, 28.4 s),
    Matusalén (`biblia08-matusalen`, 36.3 s). Guiones de voz en `brand/guiones/biblia05…08-*.md`; detalle en
    `brand/BIBLIA_STICKMAN.md`. Las 4 voces de Lovevoice llegaron sin nombre: se identificaron por duración y pausas
    (reyes 54.3 s, arca 57.2 s, animales 44.3 s, Matusalén 55.7 s; mismo ritmo que Goliat → `tempo` 1.15).
    La voz del arca y la de los animales hace pausa larga al final de cada línea de `say` aunque la oración siga:
    esos dos llevan `"lineas": true` en `"voice"` (nuevo en `tools/voice.py`: el fin de línea cuenta como pausa opcional).
    Renders con voz en `out/biblia05…08-*.mp4` (−14 LUFS; copias de revisión `out/qa/*-voz-720.mp4`, enviadas el 24 dic).
    El presentador «pensando» va en el arca y en los animales; «contando con los dedos», en Matusalén.
    **Aprobados por el dueño (24 dic).** Paquetes de publicación (títulos A/B, descripción, comentario fijado, etiquetas,
    ajustes): `brand/biblia/05-reyes.md` … `08-matusalen.md`; archivos en `out/subir/`. Fechas propuestas, 12:00:
    reyes 26 dic · arca 27 · animales 28 · Matusalén 29 (tiene que salir en 2026 por el «1057»).
  - **Shorts 2 (referencias, 31.7 s) y 3 (manzana, 37.0 s) con voz (25 dic).** El dueño mandó 3 mp3: dos eran la misma
    voz de la manzana (60.6 s, 21 pausas; se usó una) y la otra, la de referencias (50.4 s, 17 pausas). Los dos llevan
    `"lineas": true`. `tools/voice.py` ahora corta oración también tras el énfasis («*Fruto.* No dice cuál.»): antes la
    tomaba como una sola y todo el reparto de la manzana se recorría una frase. Copias `out/qa/biblia02/03-*-voz-720.mp4`
    enviadas. **Aprobados (25 dic).** Paquetes de publicación: `brand/biblia/02-referencias.md` y `03-manzana.md`;
    archivos en `out/subir/`. Fechas propuestas, 12:00: referencias 30 dic · manzana 31 dic.
  - **25 dic (noche):** los 6 Shorts de la Biblia se le mandaron al dueño en orden de publicación, cada uno con su ficha
    (copias numeradas y con fecha en `out/programar/`), para que los programe en Studio: reyes 26 · arca 27 · animales 28 ·
    Matusalén 29 · referencias 30 · manzana 31 dic, a las 12:00. Cuando haya datos, anotar vistas y «se quedaron viendo».
    **Jonás (largo) también el 26 dic a las 12:00** (Shorts y largos se prueban por separado; el Short de las letritas lo
    enlaza). **Goliat no estaba publicado:** sale el viernes 1 ene 2027; los videos relacionados de reyes y arca pasan a Jonás.
    Lista de dibujos que faltan (el dueño los va a dibujar): `brand/biblia/dibujos-pendientes.md`.
  - **26 dic: segunda historia larga, «El significado de la Navidad»** (`episodes/biblia09-navidad/`, pedido del dueño):
    25 escenas, 68 frases, 8 capítulos, ~5:22 sin voz, mismo formato que Jonás (sin gancho, versículo por frase). El dueño
    hace de narrador (verde); María celeste, José naranja, ángeles blancos con alas y luz, Jesús en rojo. Guion y voz en
    6 partes de < 900 caracteres: `brand/guiones/biblia09-navidad*.{md,txt}`; ficha `brand/biblia/09-navidad.md`;
    miniaturas `biblia/canal/miniatura-navidad-*.jpg`. **Con voz (27 dic):** 4:28, capítulos en la ficha; las 6 partes
    llegaron en orden inverso y se identificaron por el patrón de pausas (comas ≈ 0.3 s, puntos ≈ 1 s) contra el texto.
    **Aprobado por el dueño (27 dic)**; mandado para el **mar 29 dic 12:00** (`out/programar/4b - …`); si no sale antes del 3 ene, guardarlo para dic 2027.
  - **27 dic: tercera historia larga, «David y Goliat: la historia completa»** (`episodes/biblia10-david/`, 1 Samuel 16–17;
    el dueño pidió «preparar siguiente largo»): 24 escenas, 69 frases, 13 capítulos, 4:59 con voz. Sale el **vie 1 ene 2027,
    12:00**, junto con el Short de Goliat (que lo lleva como video relacionado). David amarillo, Saúl morado, Samuel gris claro,
    Eliab turquesa, filisteos y Goliat bronce; Jesús en rojo al final («Hijo de David», el buen pastor). Voz en 6 partes:
    `brand/guiones/biblia10-david*.{md,txt}`; ficha `brand/biblia/10-david.md`; miniaturas `biblia/canal/miniatura-david-*.jpg`.
    Los 6 mp3 llegaron (`episodes/biblia10-david/voz/parte1…6.mp3`). El dueño pidió agregar los gigantes antiguos (escena `anac`):
    sus 3 frases llegaron el 28 dic (`voz/extra.mp3`, dentro de la parte 6 en 11.76 s) y `voice.mp3` ya es la voz completa.
    Antes hubo una prueba con «sentence mix» (`tools/sentencemix/`), solo de muestra. **Aprobado por el dueño (28 dic)**; mandado para el **vie 1 ene 12:00** (`out/programar/7b - …`).
  - **28 dic: guiones de 7 Shorts de la Biblia** (`brand/guiones/biblia11…17-*.md`; voz junta en `biblia-shorts-11-17-voz.md`), del
    2 al 8 ene, 12:00: cinco piedras · Sansón · once días · treinta monedas · cinco mil · «ayúdate» · versículo más corto. Citas y
    cuentas comprobadas contra el texto de la Reina-Valera. **Aprobados por el dueño (28 dic)**; llegaron 6
    voces (la de Judas dos veces; la de «cinco mil», biblia15, llegó el 29 dic). Los 7 episodios ya están animados y los 6 con voz, armados; fichas en
    `brand/biblia/11…17-*.md`. **Los 6 videos con voz, aprobados por el dueño (29 dic)**
    y mandados con su ficha para el 2, 3, 4, 5, 7 y 8 ene, 12:00; el del 6 ene (cinco mil)
    llegó con voz y fue aprobado el 29 dic: **los 7 están completos**. Siguiente propuesta: largo de Sansón (falta que el dueño lo elija).
  - **31 dic: el dueño está de viaje y no puede subir videos.** Las fechas de la Biblia (26 dic – 8 ene) quedan **en pausa**: al volver, preguntar
    cuáles alcanzó a subir o programar y repartir el resto en el mismo orden, uno por día a las 12:00.
    **Matusalén (`biblia08`): si sale en 2027, «1057» pasa a «1058»** (2027 − 969): regrabar esa frase, `ANO = 2027` en `episode.js` y el texto en
    `script.json`, y volver a construir.
  - **31 dic: cuarta historia larga, «Sansón: la historia completa»** (`episodes/biblia18-sanson-largo/`, Jueces 13–16; pedido del dueño): guion escrito,
    **por aprobar**; 27 escenas, 81 frases, 14 capítulos, 8 partes de voz de menos de 900 caracteres (≈ 7 min). `brand/guiones/biblia18-sanson*.{md,txt}`;
    `script.json` ya tiene frases, versículos, ánimos y voces. Falta: aprobación, voz, `episode.js`, efectos y ficha.
- Cuando lleguen estadísticas de los Shorts 100–107: comparar «se quedaron viendo», % visto y me gusta contra el
  promedio (~70 %) y anotarlo en `CLAUDE.md`.
- Siguientes guiones de Cuentas Locas: temas de escala planeta (agua, Sol, Tierra, mar), 2 por día de series distintas.
