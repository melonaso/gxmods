# Biblia a Lápiz · Historia larga 3 — David y Goliat: la historia completa (con voz, 28 dic 2026; espera aprobación)

Animación: `episodes/biblia10-david/` (2560×1440, 60 fps). Guion y voz: `brand/guiones/biblia10-david.md`.
Voz: `brand/guiones/biblia10-david-voz-partes.txt` (6 partes de < 900 caracteres → `episodes/biblia10-david/voz/parte1…6.mp3`,
más `biblia10-david-voz-extra.txt` = 3 frases de gigantes → `voz/extra.mp3`, que va dentro de la parte 6 en 11.76 s;
se unen en `voice.mp3` y `bash tools/build.sh biblia10-david`). Archivo para subir, cuando esté con voz:
`out/subir/David y Goliat - la historia completa (lo que dice la Biblia).mp4`. Para mandarlo por el chat: misma recodificación
que Jonás (`-crf 20 -maxrate 8M -bufsize 16M`, ver `04-jonas.md`).

**Fecha: viernes 1 ene 2027, 12:00**, el mismo día y hora que el Short «¿Cuánto medía Goliat?» (`01-goliat.md`): el Short
promete la medida y el largo cuenta la historia entera. Largos cada 3 días: después de la Navidad (29 dic) toca el 1 ene.

## Título (prueba A/B: Studio → Probar y comparar, si aparece)
1. David y Goliat: la historia completa (lo que dice la Biblia)
2. ¿Cuánto medía Goliat? La historia de David, contada con la Biblia
3. David y Goliat: ¿por qué llevaba cinco piedras?

## Miniaturas (3, una por título)
`biblia/canal/miniatura-david-honda.jpg` («DAVID Y GOLIAT · la historia completa», título 1) ·
`biblia/canal/miniatura-david-altura.jpg` («¿CUÁNTO MEDÍA?», Goliat con regla junto al narrador, título 2) ·
`biblia/canal/miniatura-david-piedras.jpg` («¿POR QUÉ 5 PIEDRAS?», título 3).
Se rehacen con `node biblia/canal/exportar-miniaturas.cjs david` (página `biblia/canal/miniatura-david.html`).

## Descripción
```
La historia completa de David y Goliat, dibujada a mano y contada con la Biblia: del pastor de Belén al gigante de Gat.

Capítulos:
0:00 Un pastor de Belén
0:12 Dios mira el corazón
0:54 El valle de Ela
1:06 El gigante
1:42 David llega
2:08 El león y el oso
2:27 Cinco piedras
2:56 En el nombre de Dios
3:18 Una sola piedra
3:44 ¿Por qué cinco piedras?
3:54 ¿Hubo más gigantes?
4:19 El pastor que fue rey
4:35 Tus gigantes

Datos:
• Goliat medía «seis codos y un palmo» (1 Samuel 17:4): unos 2.9 metros.
• Su armadura de bronce pesaba 5,000 siclos, unos 57 kg; la punta de su lanza, 600 siclos de hierro, unos 7 kg (17:5-7).
• El valle de Ela queda a poco más de 20 km de Belén.
• Goliat retó a Israel mañana y tarde durante 40 días (17:16).
• En Israel había honderos que le atinaban a un cabello (Jueces 20:16).
• La Biblia no dice por qué David tomó cinco piedras; sí cuenta que después cayeron otros cuatro gigantes de Gat (2 Samuel 21:15-22).
• Los «hijos de Anac», un pueblo de gigantes, quedaron solo en Gaza, Gat y Asdod (Josué 11:22), y Goliat era de Gat.
• El Papiro Anastasi I (Egipto, siglo XIII a. C.) habla de hombres de «cuatro o cinco codos» en Canaán: con el codo egipcio de unos 52 cm, entre 2.1 y 2.6 metros. Es un texto antiguo, no una medición.
• El hombre más alto medido con certeza fue Robert Wadlow: 2.72 metros (1940).

Lee la historia completa en 1 Samuel 16 y 17.
Citas en español sencillo, basadas en la Reina-Valera 1909 (dominio público).
Dibujos hechos a mano. Música y efectos hechos para el canal.

#Biblia #DavidYGoliat #HistoriasBíblicas #BibliaALápiz
```

## Comentario fijado
```
Dato: antes de Goliat, David ya había peleado contra un león y un oso para defender a sus ovejas (1 Samuel 17:34-36). ¿Sabías que la Biblia cuenta eso?
```

Alternativa (según cuál guste más):
```
Dato: la Biblia dice que los últimos hijos de Anac, un pueblo de gigantes, quedaron en Gaza, Gat y Asdod (Josué 11:22)… y Goliat era de Gat. ¿Lo sabías?
```

## Etiquetas
David y Goliat, historia de David y Goliat, cuánto medía Goliat, 1 Samuel 17, David pastor, rey Saúl, profeta Samuel,
valle de Ela, filisteos, honda de David, cinco piedras, la batalla es del Señor, Biblia para niños, historias de la Biblia

## Ajustes en Studio
- Lista de reproducción: «Historias de la Biblia completas» (con Jonás y la Navidad).
- Video relacionado del Short «¿Cuánto medía Goliat?»: **este video** (en cuanto los dos estén públicos, el 1 ene a las
  12:00; antes YouTube solo deja elegir videos públicos).
- Pantalla final: Jonás.
- Público: igual que Jonás, «No, no es para niños» (es para toda la familia). Lo decide el dueño.
- Contenido alterado o sintético: no hace falta marcarlo (voz de una app de texto a voz que narra; no imita a nadie real).
