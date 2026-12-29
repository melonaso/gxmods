# Cuentas Locas — reglas del proyecto

> **ANTES DE GENERAR SHORTS NUEVOS (regla del dueño, 27 dic 2026):** los domingos a las 7:40 a. m. (México) una tarea programada ya hace
> los 14 de la semana. Si el dueño pide videos o guiones nuevos de «Cuentas Locas», sobre todo en domingo, **no generar nada todavía**: seguir
> «Aviso de tanda repetida» de `brand/DOMINGO.md`, recordarle lo que ya hay y preguntarle si quiere más o cancelar. No aplica al chat que abre la tarea.

> Al empezar un chat nuevo, leer también `brand/ESTADO.md` (dónde quedó el trabajo y cómo se construye un Short).

Canal de YouTube en español: animaciones «¿Qué pasaría si…?» con cuentas reales.
Responder al dueño del canal en español, de forma breve, directa y formal; explicar el proceso de
las cuentas, y entre paréntesis, de forma breve, cualquier concepto técnico que se mencione.

## Formatos
- **Videos largos 3D** (`episodes/epNN-*`, motor `engine/`): **sin voz**. Subtítulos, música y
  efectos de sonido. Pulir modelos, texturas y física; revisar con `tools/qa.mjs` (choques y parpadeo).
- **Shorts 2D** (`episodes/shortNN-*`, motor `engine2d/`): **con la voz del dueño**. Primero se le
  mandan los guiones (campo `say` de `script.json`, números escritos con palabras); él graba en
  lovevoice.ai y manda los mp3. Se guardan como `episodes/<ep>/voice.mp3` y `tools/voice.py`
  quita silencios, acelera (×1.15), sube el tono (+2 semitonos) y sincroniza.
  Si mandan varios mp3 sin decir cuál es cuál, identificarlos por número de pausas y duración.
- **Videos largos 2D con voz** (desde el 22 nov 2026, p. ej. `ep12-estrellas`): mismo motor y estilo HQ que los
  Shorts, pero horizontales (`"landscape": true` → 1920×1080 lógicos, lienzo 2560×1440; subtítulos abajo con
  `"captionY": 0.86`; mezcla a −16 LUFS). Cada frase cambia de imagen (sub-escenas por frase) y cada escena lleva
  `"chapter"` para los capítulos. Amplían los Shorts que mejor funcionaron y se enlazan desde ellos.
- Ideas de suscriptores: dar crédito en pantalla («IDEA DE @usuario») y en la descripción.

## Publicación (ver `brand/PUBLICACION.md`)
- **Usuario del canal: `@cuentaslocasloquisimas`** (desde el 4 dic 2026; antes `@baldstoriesorsumidk`). Las descripciones
  anteriores decían «Suscríbete: @CuentasLocas», que no es este canal: corregir las publicadas que siguen recibiendo vistas.
- Textos de cada video en `brand/copy.json` → `python3 brand/build_copy.py` → `brand/VIDEOS.md`.
- **No mencionar TikTok ni Instagram** hasta que existan (se activan con `"social"` en `copy.json`).
- **Entregar los textos en el chat, no como archivos .md** (lo pidió el dueño, 29 dic 2026): título, descripción, comentario
  fijado y etiquetas de cada video, en bloques para copiar. El .md se guarda solo en el repositorio.
- Primera línea de la descripción ≤ 150 caracteres (lo que sale en la búsqueda).
- Comentario fijado: un dato + **una pregunta** al final.
- Cada video lleva: listas temáticas (`themes`), siguiente video para pantalla final o video
  relacionado (`next`), y nombre de archivo con el título (`out/subir/`).
- Videos largos: capítulos a mano desde los tiempos reales (`tools/chapters.py`).
- **Ritmo de publicación (23 nov 2026):** el dueño subía 2 Shorts por día y el de los árboles se quedó en 0 vistas
  («0 view jail») mientras el del centro de la Tierra, del mismo día, sí arrancó. Desde ahora: **1 Short por día**,
  separados unas 24 h, a la misma hora (público mayormente de México: tarde-noche). Un Short en 0 vistas **no se borra
  ni se vuelve a subir** (el duplicado puede contar como contenido repetido); se espera 48–72 h.

## Lo que dicen las estadísticas (primeros 3 días, al 7 nov 2026)
- Shorts: ~1,470 vistas de promedio, ninguno bajo ~900; el mejor fue «¿Y si el Sol se apagara?»
  (2,967). Temas de espacio y catástrofe universal funcionan mejor: priorizarlos.
- Vistos vs. deslizados: 62.5 % (meta: más de 70 %). Me gusta ≈ 3.5 % de las vistas; +36
  suscriptores (≈ 4.3 por cada 1,000 vistas); 96.7 % del tráfico viene del feed de Shorts.
- Por eso cada Short nuevo arranca con: la pregunta en grande arriba desde el fotograma 1
  (`hookTitle`), movimiento inmediato (`hookZoom`), sin fundido desde negro (`fadeIn: 0`) y la imagen
  más impactante primero, sin introducción ni fondos quietos.
- Videos largos: ~7 vistas de promedio. Formato intermedio (1:30–2:45) y temas distintos a los
  Shorts. Siguiente paso: videos largos de 6–10 min que amplíen los Shorts ganadores (ej. «el Sol
  se apaga, minuto a minuto») y enlazarlos como «video relacionado» desde esos Shorts.

## Estadísticas por video (YouTube Studio, 20 oct – 16 nov 2026)
- Total: 53,929 vistas, 0:27 de duración media, **81.4 % medio visto**, 78 suscriptores.
- **Lo que mejor funciona: temas a escala del planeta** (la Tierra, el Sol, el agua), todos con ≥ 85 % visto:
  agua del mundo 7,460 vistas · 97.5 % · **38 suscriptores (la mitad del total)**; Tierra el doble 4,570 · 85.4 %;
  Sol apagado 3,853 · 88.9 %; islas 3,481 · 91.5 %; nave al Sol 3,277 · 94.0 %.
- **Lo que menos: temas personales o del cuerpo y los más largos** (63–77 % visto, 1,300–2,600 vistas): rayo 73.9 %,
  dormir 73.9 % (los dos primeros con la estructura nueva), globos 63.4 %, contaminación (0:42) 72.4 %.
- Regla: a más % visto, más vistas. Priorizar **«¿Y si…?» de escala mundial** con un dato vital (agua, Sol, Tierra),
  de 30–36 s, buscando ≥ 85 % visto. Las horas de Shorts (267 h en el periodo) **no cuentan** para las 4,000 h.

## Lección del Short 40 (café, 18 nov 2026)
- El dueño lo dejó de ver en la palabra «adenosina»: el inicio decía demasiado, daba la respuesta («no te da energía,
  te engaña»), era largo y la voz sonaba confusa. Reglas desde ahora:
  - **Gancho = una sola pregunta corta** (≤ ~3 s) + como mucho otra pregunta de 1 s. Sin respuesta, sin anunciar el
    final, sin listas de promesas.
  - **Cero nombres científicos en la voz y en pantalla** (adenosina, hipocampo, glándula óptica…): decirlo con palabras
    de todos los días («una sustancia que da sueño», «la parte del cerebro que guarda recuerdos»). Los nombres van en la
    descripción.

## Short 46 «¿Y si el Sol fuera el doble de grande?» (datos al 22 nov 2026, 2 días)
- 7.2 K vistas (+4.7 K sobre lo habitual del canal), 5,845 en 48 h; 77.6 % se quedó viendo (meta: > 70 %);
  **96.8 % medio visto**, 0:30 de 0:32; 140 me gusta; +11 suscriptores; 237 vistas desde la búsqueda de YouTube.
- Retención: empieza en ~165 % (la gente lo repite) y termina en ~70 %, bajando suave, sin caídas bruscas.
  Actividad detallada: ~3,300 → ~2,500 personas en los primeros 3 s (los que deslizan), baja algo más rápido de 0:03 a
  0:11 (la explicación de «quema su combustible») y casi plano de 0:13 al final (mares, distancia, vida corta, Sirio).
  Regla: la escena 2 debe ser la consecuencia más visual; la explicación, corta y después.
- Por qué funcionó: tema del Sol (escala planeta); gancho de una pregunta + «¿Seguiríamos aquí?»; algo que cambia en
  el segundo 1 (el Sol crece); preguntas encadenadas (brillo → mares → distancia → vida corta); final con algo real
  («esa estrella existe: Sirio») **y una acción para el espectador** («búscala: sigue las Tres Marías»).
- Punto débil: 1.5 suscriptores por cada 1,000 vistas (el de agua sacó ~5). Repetir esta fórmula y probar temas
  gemelos del ganador (p. ej. el Sol a la mitad) y un largo que lo amplíe, enlazado como video relacionado.

## Short 48 «¿Y si el mar fuera de agua dulce?» (datos al 24 nov 2026, 2 días) — récord del canal
- **22.6 K vistas** (+20.1 K sobre lo habitual), 19,953 en 48 h; 79.5 % se quedó viendo; 135 h vistas; 396 me gusta;
  +33 suscriptores; 453 vistas desde la búsqueda. 98 % usuarios nuevos; México solo 16 % (llegó a todo el mundo
  hispano). Retención: empieza en ~170 % (repeticiones) y baja suave hasta ~60 %.
- Los 3 mejores del canal tienen la misma forma: **algo que todos conocen (el mar, el agua, el Sol) + un solo cambio
  simple (dulce, se acaba, el doble) + cadena de consecuencias + un dato real al final**. Priorizar «gemelos» de estos.
- Suscriptores: ~1.5 por cada 1,000 vistas (igual que el del Sol doble). Gusta mucho pero convierte poco: hace falta
  una serie reconocible y un largo enlazado como video relacionado para que valga la pena suscribirse.

## Short 75 «¿Y si el mar bajara 120 metros?» (datos al 7 dic 2026, ~30 h) — nuevo récord
- **27.9 K vistas** (+26.2 K sobre lo habitual), 27,919 en 48 h; 76.6 % se quedó viendo; 105.5 h vistas (≈ 13.6 s
  por vista de 0:23, si ya están todas contadas); 346 me gusta (1.2 %); +33 suscriptores (≈ 1.2 por cada 1,000);
  feed 27.3 K, búsqueda 550, otros 56. Pico enorme en una sola hora del gráfico de 48 h (empujón del feed).
- Confirma la fórmula del de mar dulce: el mar + un solo cambio simple + consecuencias que se pueden recorrer
  (caminar de Asia a América) + «y ya pasó» (hace 20,000 años). Gemelo directo: Edad de Hielo (85), que repite
  el mar 120 m más abajo y Bering: enlazarlo como video relacionado del 75 en cuanto se publique.
- Sigue el punto débil: convierte poco en suscriptores. Probar comentario fijado que invite a la serie y gemelos
  (Golfo de México seco, océanos vacíos).

## 2 Shorts por día otra vez (7–9 dic 2026): cada día despega solo uno
- 7 dic: Everest 1,517 · olas ×10: 4. 8 dic: iceberg 1,450 · mar brilla: 20. 9 dic: nieve en México 1,456 ·
  mar de miel: 0 (a pocas horas). Tres días seguidos con el mismo patrón: el que despega saca lo normal del canal
  (~1.5 K) y el otro se queda atorado. Se confirma la regla del 23 nov: **1 Short por día, a la misma hora**.
  Los atorados no se borran ni se vuelven a subir: se les manda tráfico como video relacionado de los que sí jalan.
- Matiz (10 dic): el 6 dic salieron tres (mar baja 120 m, Edad de Hielo 1,203, granizo 1,092) y los tres arrancaron.
  Los tres atorados (olas ×10, mar brilla, miel) son todos de «El mar» y salieron como segundo del día. Nieve en
  México es el mejor de la tanda (1,931 al 10 dic, sigue subiendo).
- Confirmado por el dueño: el primero del día sale a las 12:00 y el segundo a las 20:00. Del 7 al 9 dic los de las
  12:00 promedian ~1,640 vistas y los de las 20:00 ~10. **Regla: 1 Short por día, a las 12:00.**
- **Corrección (15 dic, el dueño):** cuando subía 2 **a la misma hora** sacaba más vistas que con 2 a horas distintas.
  Encaja con los datos: del 25 nov al 6 dic arrancaban los dos (~1.6–1.7 K cada uno, ≈ 3.3 K por día; el 6 dic, tres y
  arrancaron los tres); del 7 al 9 dic (12:00 y 20:00) el de las 20:00 sacó ~8 vistas (≈ 1.65 K por día). Lo que falló
  fue separarlos (o el horario de las 20:00), no subir dos. **Regla nueva: 2 por día, los dos a las 12:00**, de temas
  distintos (nunca dos de la misma serie). Hacen falta ~14 Shorts por semana.
- **Guiones 100–107 (15 dic, esperan voz):** estructura nueva desde cero: la primera línea dice la pregunta del título
  + la imagen más fuerte; la última es el dato real; bucle normal (0.45 s), sin «Así que si…». Temas de escala planeta:
  vaciar el mar + dos lunas · marea de 16 m + explotar una estrella · cascada en el mar + dos soles · Amazonas seco +
  año sin verano (por pares, en ese orden).

## Política de YouTube 2026–2027 — ver `brand/POLITICA_2026.md` (24 nov 2026)
- Julio 2026: no monetiza el canal que tenga demasiado contenido **genérico/intercambiable**, **insatisfactorio**
  o **falsos expertos de IA** en temas sensibles (se revisa el canal completo).
- Desde el **1 feb 2027**, para entrar al Programa de Socios: 1,000 suscriptores + **8,000 h** de videos largos en
  12 meses, o 20 M de vistas de Shorts en 90 días. Para cobrar por Shorts ya dentro: 10 M cada 90 días.
- Decisión: **seguir con los «¿Y si…?» animados**, pero en **series visibles** (marca «SERIE · n/3» y lista por
  serie), con **Shorts puente** hacia videos largos, **prioridad a los largos** de temas ganadores, un **personaje
  fijo** en todos los videos y 1 Short por día. Nada de consejos de salud o dinero.

## Estado al 25 nov 2026 y series (Shorts 55–60)
- Vistas (lista de Studio): mar dulce 24,578 (sigue sumando) · oxígeno doble 3,065 · Sol mil veces 2,276 · hielo 1,632 ·
  centro de la Tierra 1,551 · Sol a la mitad 1,489 · lluvia salada 1,329 · árboles 2 (atorado). El dueño volvió a subir
  2 por día (hielo y lluvia salada el mismo día) y esta vez los dos arrancaron. Lo normal del canal: ~1.3–2.3 K por Short.
- **Series visibles** (decisión de la política 2026): `"series": "SERIE EL AGUA · 4"` en `script.json` dibuja la marca
  bajo la pregunta del gancho (deja libre y ≈ 375–445 en la escena del gancho). En `copy.json`, `channel.series` define
  cada serie (nombre de la lista, orden de las partes) y `"series"` en cada video agrega a la descripción la lista de
  partes (con 👉 en la actual) y la lista de reproducción de la serie.
  - «El agua»: mar dulce (1), hielo (2), lluvia salada (3), mar 10× salado (4), mar congelado (5), hierve a 50 °C (6).
  - «La Tierra»: gira al revés (1), día de 12 h (2), acostada (3).
  - «El aire» (Shorts 67–72): el doble de espeso (1), mitad de oxígeno (2), cielo negro de día (3), sin viento (4),
    sonido lento como bici (5), sin capa de ozono (6).
  - «El mar» (Shorts 74–79, 3 dic 2026, con el criterio «mar + imagen del planeta transformado»): asteroide en el mar
    (1), el mar baja 120 m (2), Luna a la mitad de distancia (3), continentes juntos (4), el mar quieto (5), olas ×10 (6).
    Piezas compartidas del mar (agua translúcida, flotador, ola gigante, Luna, globo con continentes movidos) en
    `engine2d/sea.js`. Publicarlos alternados con los de «El aire», no seis seguidos.
  - **Tanda de calidad (6 dic 2026, Shorts 80–92):** el dueño dijo que el problema era la calidad (dibujo y
    movimiento), aprobó la muestra del 80 (`engine2d/fx.js`: cielo en capas, cordilleras, hielo con volumen,
    reflejos, cada escena con una acción principal) y pidió 12 más a ese nivel.
    «El hielo» (nueva): Antártida (1), iceberg B-15 en tu ciudad (2), nieva en todo México (3), granizo de balón (4),
    Tierra bola de nieve (5), vuelve la Edad de Hielo (6). «El agua» 13–15: el agua del mundo en una botella,
    cae toda el agua del cielo, la Ciudad de México vuelve a ser lago. «El mar» 7–10: el mar se abre en dos,
    mar de miel, el mar brilla de noche, el Everest en el fondo del mar. Publicar uno de «El hielo» + uno de
    «El agua»/«El mar» por día.
  - **Voz desde el Short 80:** la velocidad y el tono se ponen en Lovevoice (Velocidad +15 %, Tono ≈ +12 %, al
    oído); en `script.json` va `"tempo": 1.0, "semitones": 0` y `tools/voice.py` ya no pasa la voz por rubberband
    (sonaba menos natural). Lovevoice (lovevoice.ai) no tiene API ni MCP pública y **genera como máximo 1,000 caracteres por voz** (guiones
    largos: mandarlos en partes de ≤ ~900 caracteres, cortadas entre frases, una por mp3); LuvVoice (luvvoice.com, otro
    servicio) sí, con plan Plus o superior y token.
    **Ojo:** los mp3 de los Shorts 81–92 llegaron **sin** la velocidad ni el tono de la app (mismo ritmo que los
    anteriores), así que esos `script.json` llevan `"tempo": 1.15, "semitones": 2`. Antes de construir, comparar la
    duración del mp3 con la de voces anteriores: si llega sin ajustar, usar 1.15 / +2.
- **Voces de personajes (21 dic 2026, idea del dueño en Jonás):** en `script.json`, `"voces": [...]` por escena (mismo
  orden que `say`, `null` = narrador) y `tools/voice.py` cambia la voz solo de lo que va entre «comillas»: Dios grave
  con eco, rey grave, capitán áspero, marineros en coro, Jonás más agudo (con eco dentro del pez), Jesús cálido.
  Presets en `PERSONAJES` (voice.py); se pueden cambiar en `"voice": {"personajes": {...}}`.
- `build/` no se guarda en git: los capítulos de los videos largos se recuerdan en `brand/chapters.json` (lo actualiza
  `brand/build_copy.py` cuando el render está en la máquina). En una máquina nueva hay que correr `npm install`.
- **27 nov 2026: «¿Y si el mar fuera 10 veces más salado?» (Serie El agua · 4) llevó 17 K vistas y 325 me gusta en
  9 h**, mejor arranque del canal (el de mar dulce, el récord, tenía ~20 K a las 48 h). Confirma la fórmula: el mar +
  un cambio simple + final real (el mar Muerto) + prueba en casa (el huevo). En la ficha de YouTube sale la etiqueta
  «Creado con IA» (contenido alterado o sintético).
- **30 nov 2026 (lista de Studio, 11 p. m.): «tope de las ~1,500 vistas».** El dueño volvió a subir 2 Shorts por día.
  Despegaron solo los del mar con imagen fuerte: mar congelado 5,138 · mar con el doble de agua 3,883 (más mar 10× salado
  y mar dulce, los récords). Se quedaron en ~1.6–1.8 K: día de 12 h 1,578 · Tierra acostada 1,794 · agua a 50 °C 1,791 ·
  Tierra al revés 1,612 · mar caliente 1,662 (los de agua sin evaporar 1,617 y Mediterráneo 1,474 tenían horas).
  Casi 0 comentarios en todos. Los días con 2 subidas sacaron como máximo un ganador. Lectura: el «tope» es el tamaño
  del grupo de prueba de YouTube para este canal (~1.5 K); para pasar hay que ganarle en «se quedó viendo vs. deslizó»
  (primer segundo) y en repeticiones. Reglas que se refuerzan: 1 por día, la imagen más extrema en el cuadro 1,
  prioridad a temas del mar.
  Comparación (Studio, 30 nov): mar congelado (pasó) vs. Tierra acostada (atorado). Se quedaron viendo 70.5 % vs. 68.1 %
  (casi igual, y ambos bajo el 78–80 % de los récords); me gusta 132 vs. 14 (2.6 % vs. 0.8 % de las vistas);
  retención al inicio ~165 % vs. ~150 % (repeticiones); ~17 s vs. ~13 s vistos por vista; +13 vs. +3 suscriptores;
  México 52 % vs. 93 % (el ganador salió a todo el mundo hispano). Conclusión: lo que separa al ganador no es el primer
  segundo sino la reacción (me gusta y repeticiones): tema concreto y «wow» (cruzar el mar a pie) contra uno abstracto
  (el eje inclinado). Para los récords hace falta además subir el primer segundo a ≥ 78 %.
- **3 dic 2026 (pestaña Shorts):** «se pasa a mar» 7.5 K · solo asoman los volcanes 4.1 K · el resto 1.5–1.8 K
  (fuego/oxígeno, nubes, calor de horno, refresco, al revés, 50 °C). **«¿Y si desaparecieran las nubes?» está subido
  dos veces**: el segundo, 3 vistas (YouTube lo trata como repetido; ponerlo privado). Mediana de los maduros ~1.7 K,
  igual que el 25 nov (~1.6 K): el piso no bajó; lo que da la sensación de baja es que hay menos éxitos grandes
  (24 K y 17 K la semana anterior) y que los más nuevos llevan horas. Los que despegan siguen siendo mar + imagen de
  todo el planeta transformado.
- **4 dic 2026 (Studio, 3:26 p. m.):** mar 10× salado 28,899 · mar dulce 24,894 · mar transparente 7,551 · lluvia salada
  5,331 · congelado 5,158 · doble de agua 4,206 · Sol mil 3,814 · hielo 2,835; el resto 1.5–1.8 K. «El aire» quedó más
  abajo: espeso 1,227 · mitad de oxígeno 1,528 · cielo negro 1,088 · sin viento 1,045 (sonido y ozono tenían horas).
  Mediana de los maduros desde el 25 nov: ~1.7 K. **Posible error de subida:** el Short publicado como «¿Y si el agua no
  se evaporara?» (30 nov, 1,716) muestra en su miniatura el gancho de «¿Y si desaparecieran las nubes?»: sería el video de
  las nubes con otro título; el de las nubes del 1 dic (5 vistas) sería el duplicado, y el Short 64 real (sin evaporar)
  nunca se habría subido. Programados: 5 dic asteroide + continentes, 6 dic mar baja + olas (dos de la misma serie por día).
- **28 días (6 nov – 3 dic 2026):** 189.8 K vistas (≈ 6.8 K/día, pero las últimas 48 h fueron 6,404 ≈ 3.2 K/día: el
  promedio lo inflaron los dos éxitos), 899.8 h (de Shorts: no cuentan para monetizar), **+199 suscriptores (total 201)**,
  99 % usuarios nuevos. **El 56 % de los suscriptores salió de 3 Shorts de agua/mar:** mar 10× salado 38 (28.9 K →
  1.3 por mil), mar dulce 36 (24.9 K → 1.4 por mil), **agua del mundo 38 (7.5 K → 5.1 por mil)**; mar transparente 3
  (7.6 K → 0.4 por mil), lluvia salada 0 (5.3 K). Los ganadores tienen **78–81 % «se quedaron viendo»** y 94–100 % visto
  (el canal: 70.9 % y 85 %). Tráfico (tarjeta del canal): sugeridos 48 %, búsqueda 27 %.
- **4 dic 2026 — ritmo de subida revisado:** con 2 por día la mediana por Short no bajó (~1.7 K vs. ~1.6 K con 1 por día)
  y el «0 vistas» del 23 nov pasó una sola vez. Recomendación: **2 por día, separados 6–8 h** (p. ej. 1 p. m. y 8 p. m. de
  México), **nunca dos de la misma serie el mismo día** (uno de «El mar» + uno de «El aire» o de otro tema), sin volver a
  subir nada. Revisar en una semana: si la mediana cae de ~1.5 K o dejan de salir ganadores, volver a 1 por día.
- **4 dic 2026, ritmo de subida:** con 2 por día el piso no bajó (mediana ~1.6–1.7 K, igual que con menos subidas) y la
  mitad de esos días salió un éxito. Decisión: **2 por día como prueba de una semana**, separados al menos 6 h
  (p. ej. 14:00 y 20:00, hora de la Ciudad de México), nunca dos de la misma serie el mismo día, y el más fuerte en la
  noche. Al terminar la semana comparar mediana y número de éxitos (≥ 4 K) contra la semana anterior.
- **Personaje fijo**: `HERO` en `engine2d/props.js` (colores del logo: camisa verde, pantalón azul, pelo oscuro). Desde
  el Short 55, cualquier persona protagonista se dibuja con `hq.toon(ctx, x, y, h, { ...HERO, … })`.

## Requisitos de monetización (YouTube Studio, datos al 11 nov 2026)
- 78 / 1,000 suscriptores; **0 / 4,000 horas válidas** (365 días); **21 K / 10 M vistas de Shorts** (90 días).
- Conclusión: la vía de Shorts (10 M en 90 días ≈ 111,000 vistas diarias) está muy lejos; la vía realista son
  **videos largos de 8–15 min** (4,000 h ≈ 69,000 vistas a ~3.5 min de duración media). Los Shorts sirven para
  sumar suscriptores (~3.7 por cada 1,000 vistas) y mandar gente al largo.

## Retención (14 nov 2026)
- Problema: la gente se va a la mitad (~67 % visto). Causas probables: sin pregunta abierta, el dato
  fuerte sale pronto y el cierre «Deja tu ¿Y si…? abajo» avisa que ya terminó (deslizan).
- Prueba en curso: Short 26 (gota que se duplica) **sin voz**, ~27 s, con una pregunta fija arriba que
  se contesta al final (~85 % del video), números que escalan cada ~3 s y final en **bucle**
  (`"fadeOut": 0`; el último cuadro empata con el primero). El llamado a comentar va en el comentario
  fijado, no al final del video.
- Comparar su % visto contra los Shorts con voz antes de decidir el formato.
- Opinión del dueño sobre el Short 26: lo habría deslizado en 4 s (no se entendía qué se llenaba,
  sin cortes de escena, demasiados números). Reglas para Shorts desde ahora:
  - Temas **más entretenidos que informativos**: preguntas que se haría un niño de 7 años.
  - **Nada de ecuaciones** en pantalla; frases cortas que se lean en 1–2 s; cero números si se puede.
  - Contexto claro desde el fotograma 1 (objetos reconocibles) y **un lugar distinto en cada escena**
    (cortes cada ~3 s); chistes visuales y una sorpresa al final.
  - Las cuentas, si las hay, van en la descripción, no en el video.
  - Ejemplo: Short 27 «¿Y si fueras invisible?» (sin voz, 27 s, lista «Preguntas locas»).
- Opinión sobre el Short 27: ya se entendía, pero faltaba explicar (¿qué se tomó?, ¿cómo supo el perro?)
  y era demasiado infantil. Ajuste: temas de curiosidad adulta y **cada escena = lo que pasa + por qué**
  (una frase corta cada cosa), sin elementos mágicos sin explicar. Ej.: Short 28 «¿Y si salieras al
  espacio sin traje?» (mito que se cae + caso real de la NASA, 1966).
- Los Shorts 26–28 fueron **pruebas** (no se suben). Los que se publican siguen con la voz del dueño, pero
  con la estructura nueva: pregunta abierta al inicio y respuesta casi al final, lo que pasa + por qué,
  un lugar distinto por escena, sin ecuaciones en pantalla y **sin «Deja tu ¿Y si…? abajo»** al cierre
  (termina con una sorpresa). Primeros: Shorts 29 (rayo) y 30 (sin dormir).
- Originalidad (16 nov 2026): el dueño pide temas **que pocos canales estén haciendo** o preguntas que la gente
  **no sabe que se hace** (ej. lo que el cerebro te esconde, por qué no puedes hacerte cosquillas). Evitar los
  temas muy vistos (caer en Júpiter, tormenta solar, Tierra sin girar…). Si se puede, incluir una prueba que el
  espectador haga en el momento. Los Shorts 34 (Júpiter) y 35 (tormenta solar) quedaron en reserva, sin publicar.

## Método (17 nov 2026) — ver `brand/METODO.md`
Video de referencia que mandó el dueño (monetizar con IA). Reglas que se aplican desde ahora a todos los videos:
- **Retención antes que visitas.** Para monetizar se necesitan 4,000 horas de videos largos (las vistas de Shorts no
  suman a esas horas). Los Shorts consiguen suscriptores y llevan al largo; las horas salen de **largos de 8–15 min**
  con buena duración media, sobre temas ya probados.
- **Temas con datos**: outliers, temas que se repiten en varios canales y comentarios (eso lo investiga el dueño;
  desde aquí no se puede ver YouTube).
- **Guion** (fórmula fija): gancho con qué verá + por qué importa + por qué quedarse; bloques gancho → desarrollo →
  cierre; **preguntas abiertas encadenadas** (al cerrar una, abrir otra); público definido, sin tecnicismos. Antes de
  mandarlo, **pasada de «espectador aburrido»** para cortar frases que sobran.
- Sin saludos ni presentación al inicio; sin relleno para alargar.
- Algo nuevo en pantalla cada pocos segundos.
- **3 títulos y 3 miniaturas** por video para la prueba A/B; lo que promete el título se repite en los primeros segundos.
- No borrar ni abandonar videos que empiezan planos: YouTube tarda días o semanas en probarlos.

## Calidad 2D (16 nov 2026)
- Prueba de calidad en el Short 37: `engine2d/hq.js` (personajes con codos, manos, caras que parpadean,
  sombreado, sombras suaves, textura de papel, viñeta, cámara lenta) + `"scale": 1.3333334` (lienzo
  1440×2560: YouTube da mejor calidad arriba de 1080p) + `"fps": 60`. Con la optimización tarda ~3 min por Short:
  el 2D dibuja con el procesador (`--disable-accelerated-2d-canvas`, no SwiftShader), papel + viñeta van precalculados
  en una capa (`hq.finish`) y `build.sh` arma los Shorts 2D en 4 tramos a la vez (`tools/render_parts.sh`).
  Si el dueño la aprueba, usar hq.js en los Shorts nuevos.

## Ritmo y acabado (1 dic 2026, desde los Shorts 67–73)
Opciones del motor 2D en `script.json` (solo se activan si están en el guion):
- `"loop": 0.45` (segundos): al final se vuelve a dibujar el primer cuadro del gancho, con su título, para que el
  Short empate consigo mismo al repetirse (más repeticiones = retención arriba de 100 %). La escena del gancho recibe
  tiempo negativo en ese tramo: sus animaciones deben poder calcularse con `local < 0`.
- `"whip": 60`: cada corte entra con latigazo lateral, destello y líneas de velocidad. `"cuePunch": 0.035`: golpecito
  de cámara en cada frase nueva. `"grade": true` o `{ sat, con, bloom }`: saturación, contraste y resplandor suave.
- **Gancho**: el cuadro 1 ya muestra la consecuencia en movimiento (el avión despegando, el cielo volviéndose negro,
  la capa de ozono reventando…), no al protagonista parado.
- Prueba sin voz: Short 73 «¿Y si el mar subiera 1 metro cada segundo?», cortes en el golpe de la música (132 pulsos
  por minuto: escenas de 3–6 pulsos con `"min"`), contador que sube, el protagonista en flotador como hilo conductor,
  rebobinado y dato real al final (todo el hielo derretido = +70 m). Comparar su % «se quedó viendo», me gusta por vista
  y retención contra los Shorts con voz antes de cambiar la fórmula.

## Loop cerrado (11 dic 2026, idea del dueño; piloto: Short 93 «¿Y si se secara el Golfo de México?»)
El verdadero final del video es el inicio: la última escena termina en la imagen del gancho y su frase se lee de corrido
con la primera («Así que si el Golfo de México se secara de golpe…» → «…caminarías por un desierto de sal… a sesenta
grados»). Con voz, el tempo de la música se elige para que la duración natural quepa justo en 16 compases
(bpm = 16 × 240 / duración; quedó en 122) y así casi no hay relleno al final. Hay versión sin voz en
`out/short93-golfoseco-sinvoz.mp4` para comparar. Para saber por qué pasa lo
del gancho hay que ver el video; el gancho es también el remate.
- `"seamLoop": true`: la unión final va sin latigazo, destello ni whoosh (la última escena ya trae la imagen del gancho).
- `"loopBars": 4` (con `music.bpm`): alarga la última escena para que el Short dure un múltiplo de 4 compases; con
  `"music": { "loop": true }` la música se genera sin fundidos y su cola se suma al inicio: al repetirse, no salta.
- La última escena dibuja la vista del gancho con tiempo propio `lh = local − dur − loop` (negativo), el mismo
  acercamiento de `hookZoom` (con tope, p. ej. 2.2×) y devuelve `{ hookTitle: { k: 1.07, a } }` desde `draw` para que el
  motor ponga la pregunta igual que en el tramo de bucle. Revisar el último cuadro contra el primero antes de entregar.
- Tanda de loop cerrado con voz (Shorts 94–99, 1 por día a las 12:00 desde el 13 dic): volcán en la milpa 13 dic,
  mamuts 14 dic, megalodón 15, Baja isla 16, Sahara verde 17, polos 18.
- **Lista de Studio al 14 dic, 2:03 p. m.:** mar de miel (9 dic) 2 · Tierra congelada (10 dic) 100 (atorada aunque salió
  sola a las 12:00) · CDMX lago (11) 1,507 · agua del cielo (12) 1,991 · volcán en la milpa (13, ~26 h, primer loop
  cerrado) 953 · mamuts (14, ~2 h) 569. El piso de los maduros sigue en ~1.5–2 K; lo que falta son éxitos grandes
  (el último fue mar baja 120 m, 6 dic). Hipótesis a revisar con «se quedaron viendo» y % visto del volcán y los mamuts:
  temas de México (volcán, mamuts) tienen menos alcance que los de escala planeta, que salen a todo el mundo hispano.
  Hay un borrador duplicado «y si volviera el megalodon» (sin descripción): no publicarlo.
- **Resultado del loop cerrado (Studio, 14 dic):** volcán (~25 h) 957 vistas, 383 usuarios únicos (≈ 2.5 vistas por
  persona: el que se queda lo repite), **43.6 % se quedaron viendo**, 0:19 de 0:32, 12 me gusta, 0 suscriptores; casi
  todas las vistas llegaron en la primera hora y luego se cortó (YouTube no lo pasó del grupo de prueba). Mamuts (~47 min)
  829 vistas, **45.1 % se quedaron viendo**, 0:19 de 0:31, 7 me gusta. Lo normal del canal es ~70 % y los récords 78–81 %.
  Televisión: 38–48 % del tiempo visto (dato raro; comparar con otros Shorts).
  Lectura: falla el primer segundo. La voz arrancaba a media frase («…solo la torre de la iglesia…»), sin decir la
  pregunta. **Cambio (megalodón, Baja, Sahara, polos):** la última frase («Así que si el megalodón volviera…») pasa al
  inicio (`voice-inicio.mp3`, hecha recortando la última frase del mp3 original y poniéndola al principio), sin escena
  `vuelta`, con `seamLoop: false` y el bucle normal de 0.45 s. El Short termina en el dato real y al repetirse se lee
  «…del tamaño de tu mano. Así que si el megalodón volviera…». Si «se quedaron viendo» vuelve a ≥ 65–70 %, el problema era
  la voz del inicio; si no, el tema o la imagen del gancho.

## Lista de Studio al 17 dic 2026, 10:49 p. m.
- Megalodón (15 dic, voz con la pregunta al inicio) 2,254 · Sahara verde (16) 1,098 · polos al revés (16) 1,021 ·
  Amazonas (17, ~11 h) 1,081 · año sin verano (17, ~11 h) 956. Programados: cascada y dos soles 18 dic, dos lunas 19 dic.
- Lectura con el video «señales antes de despegar»: no hay «1 de 10» desde mar baja 120 m (6 dic). Los tres éxitos
  grandes (24–29 K) fueron del mar; el mejor de la semana también (megalodón). Siguiente tanda: gemelos del mar.

## Nichos 2027 (18 dic 2026) — ver `brand/NICHOS_2027.md`
- Video de referencia del dueño: sobrevive el nicho con **un grupo concreto + un problema real (o entretenimiento en
  serie) + algo que venderles**, con «para quién» (no «salud», sino «salud para mayores de 50»). Mueren: falsos expertos
  de IA y «hazte rico», historias de IA sin cambio real, tutoriales genéricos, recopilaciones y top 10 sin presentador.
- Cuentas Locas ya es «programa de TV» (personaje fijo, series, cuentas reales); le faltan producto y horas de largos.
- Propuesta de nicho nuevo (pendiente de que el dueño decida): canal aparte de **matemáticas para el examen de admisión
  a la universidad en México** (UNAM, IPN, EXANI-II), con simulador en línea como producto. COMIPEMS ya no tiene examen.
- **Decisión (18 dic):** canal aparte de **la Biblia explicada con stickman dibujado por el dueño** (fotos reales gratis,
  estilo cuaderno, voz del dueño). Ver `brand/BIBLIA_STICKMAN.md`.

## Producción
- Trampas del motor 2D (15 dic 2026): `cloud()` de `props.js` recibe el **tamaño en píxeles** (no una escala: con 0.8
  sale un puntito); **no usar `ctx.filter`** en escenas (el render es por procesador y un `brightness()` deja un tramo
  atorado decenas de minutos): oscurecer con un rectángulo translúcido encima. El acercamiento del gancho (`hookZoom`)
  recorta los bordes: lo importante del gancho va entre y ≈ 150 y 1780.
- **Tempo y `loopBars` (18 dic 2026):** el Short dura un múltiplo de 4 compases; si el bpm no cuadra, queda una cola muda de
  hasta 7 s al final. Elegir `music.bpm = 2880 / (voz + 1.05)` (3 bloques de 4 compases; ver `tools/qa/st.py` para la voz).
  Piezas de la tanda del mar 108–115 (mamut, cangrejo, remolino, columna volcánica, Nautilus…) en `engine2d/sea3.js`.
- `bash tools/build.sh <ep>`: voz (si hay `voice.mp3`) → video → música → efectos → mezcla
  (−14 LUFS en Shorts, −16 en largos).
- Renders largos: `tools/render_parts.sh` por tramos y en segundo plano con `setsid nohup`.
- Mandar archivos por el chat: límite de **400 MiB**. Los largos en 1440p60 pesan más (Jonás: 712 MiB): recodificarlos con
  `-crf 20 -maxrate 8M -bufsize 16M` (≈ 1 MiB por segundo como máximo; ver `brand/biblia/04-jonas.md`).
- Commits con los trailers indicados por la sesión; no crear PR sin que lo pidan.
- **Nivel «cine» (22 dic 2026, al dueño le gustó la muestra):** `engine2d/cine.js` calcula mar, playa, cielo y pared de agua píxel
  por píxel (WebGL) con cámara en perspectiva (metros), y `lit()` pone luz y bruma a los dibujos 2D. Muestra:
  `episodes/muestra-marsefue` («¿Y si el mar se fuera de la playa?», gancho + escena estrella). Uso previsto: gancho y una escena
  estrella por Short; en las demás, cámara siempre en movimiento, un solo texto (arriba, `"captionY": 0.15`) y dibujo principal
  grande. `hq.toon` ahora acepta `run` (fase de carrera de frente), `mouth: 'scream'` y `worry` (cejas de susto).
  El GL se dibuja a 1080×1920 y se amplía; 9 s tardan ~3.5 min con 4 tramos.
- **Protagonista v2 (22 dic 2026, aprobado por el dueño):** `hero()` en `engine2d/hero.js` reemplaza a `hq.toon` + `HERO` para el
  protagonista (el dueño pidió rehacerlo: el pelo dejaba un hueco calvo). Mismos colores, «?» en la camisa, tenis rojos, manos con dedos,
  giro de cabeza (`turn`), `sweat`, `wind`, `handL/handR`. Poses en `episodes/hoja-personaje` (`bash tools/qa/pv.sh hoja-personaje 1 x.jpg`).
  Los secundarios usan el mismo dibujo con `GENTE` (ver tanda 116–123); `hq.toon` queda para episodios viejos. Trampa: `ink()` traza el último camino
  dibujado; si antes se rellenó otra figura (sombra, dientes), hay que volver a trazar el contorno.
- **Tanda «cine» 116–123 (22 dic 2026):** `engine2d/cine2.js` amplía `cine.js`: `mundo()` (mar o suelo con cielo; `plume` = fuego, chorro o tromba;
  `aur` = auroras), `fondo()` (bajo el mar), `sol()`, `niebla()`, `mapa()` (países reales de `atlas.js`: golfo, africa, siam, caribe), `prota()`,
  `put()`, `ola()` (altura del mar para flotar cosas). Objetos en `engine2d/objetos.js`. **Secundarios con el dibujo nuevo:**
  `prota(…, { ...GENTE.ana, … })` (ana, leo, mia, abuelo, doctora, beto, profe): ya no usar `hq.toon` junto al protagonista.
  Trampa: `kit.house(x, y)` se apoya en la base (y = piso) y va centrada en x.
- **Receta gancho = bucle:** `gancho(ctx, T)` debe servir con T negativo; la última escena termina en `gancho(ctx, local − dur − 0.12)` y devuelve
  `hookTitle`; en `script.json`: `seamLoop: true, loop: 0.12, hookZoom: 0, loopBars: 4`.
- **Trampa del tiempo negativo (23 dic):** en JS, `x % 1` con x negativo da negativo. Todo lo que se dibuja en el gancho debe usar `((x % 1) + 1) % 1`;
  revisar los ojos del protagonista en el último segundo. Si el fallo está solo en el final, `bash tools/qa/cola.sh <ep…>` rehace el último tramo
  (~4 min) y conserva el audio.
- **Guiones 116–123 (22 dic):** `brand/guiones/guiones-116-123.md`, primera tanda «cine». **El gancho es también el bucle:** la última
  frase queda abierta y la pregunta del inicio (completa por sí sola) la termina; `seamLoop: true` y la última escena vuelve a la imagen
  del gancho. El comentario fijado lleva
  un dato + una pregunta de sí o no (el dueño no lo publicaba: recordárselo al entregar cada video).
- **Tanda 124–137 (26 dic 2026):** `engine2d/cine3.js` amplía el kit «cine» (globo y anillos, rayos, hongo, medusa, monarca, excavadora, espuma,
  cristales, selva y vapor, minisubmarino, ballena, micrófono submarino, humo teñido, cubrebocas, explorador de Marte…) y `engine2d/atlas2.js` agrega
  zonas al mapa: bering, japon, groen, pacif, andes, iberia. Trampas: el `clamp` de `cine2.js` **solo** limita de 0 a 1 (ignora otros límites);
  `sombra` en `prota` es número (0 = sin sombra); lo que se recorta dentro de algo (burbuja, celular) y usa `prota` o `lit()` va en coordenadas
  absolutas; `puff()` siempre es blanco: para humo de color, `bocanada()`. Tempo: `bpm = 2880 / (voz + 1.05)`.
