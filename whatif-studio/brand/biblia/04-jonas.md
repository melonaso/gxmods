# Biblia a Lápiz · Historia larga 1 — Jonás (aprobado por el dueño el 22 dic 2026)

Archivo para subir: `out/subir/Jonás - el profeta que huyó de Dios (la historia completa).mp4`
(2560×1440, 60 fps, 5:54, −16 LUFS). Si no está en la máquina: `bash tools/build.sh biblia04-jonas` (necesita
`episodes/biblia04-jonas/voice.mp3`, ya guardado) y copiar `out/biblia04-jonas.mp4`.
Para mandarlo por el chat (límite de envío: 400 MiB) se recodifica sin bajar de 1440p ni de 60 fps (YouTube lo vuelve
a codificar de todos modos): `ffmpeg -i out/biblia04-jonas.mp4 -c:v libx264 -preset medium -crf 20 -maxrate 8M -bufsize 16M
-pix_fmt yuv420p -g 120 -movflags +faststart -c:a copy out/enviar/<título>.mp4` (8 Mbps como máximo → 334 MiB; enviado
al dueño el 22 dic).

## Título (prueba A/B: Studio → Probar y comparar, si aparece)
1. Jonás: el profeta que huyó de Dios (la historia completa)
2. La historia de Jonás y el gran pez, completa
3. ¿Por qué Jonás huyó de Dios? La historia completa

## Miniaturas (3, una por título)
`biblia/canal/miniatura-jonas-tormenta.jpg` («HUYÓ DE DIOS», va con el título 1) ·
`biblia/canal/miniatura-jonas-pez.jpg` («JONÁS, la historia completa», título 2) ·
`biblia/canal/miniatura-jonas-enojo.jpg` («¿POR QUÉ HUYÓ?», título 3).
Se rehacen con `node biblia/canal/exportar-miniaturas.cjs` (página `biblia/canal/miniatura-jonas.html`).

## Descripción
```
La historia completa de Jonás, dibujada a mano: la huida, la tormenta, el gran pez, Nínive… y la pregunta final de Dios.

Capítulos:
0:00 El profeta Jonás
0:11 La orden
0:26 La huida
0:53 La tormenta
2:19 El gran pez
2:52 Nínive
3:22 El arrepentimiento
4:02 El enojo de Jonás
4:27 La planta
4:58 La pregunta de Dios
5:18 La señal de Jonás
5:38 Para ti

Datos:
• Nínive era la capital de Asiria. Sus ruinas están frente a Mosul, en Irak.
• Tarsis era el puerto más lejano que se conocía hacia el oeste; muchos lo ubican en el sur de España.
• Jope, el puerto donde Jonás subió al barco, hoy es Jaffa, parte de Tel Aviv.
• La Biblia no dice «ballena»: dice «un gran pez» (Jonás 1:17).
• Nínive tenía más de 120,000 personas (Jonás 4:11).
• Jesús habló de Jonás en Mateo 12:39-41.

El libro de Jonás solo tiene cuatro capítulos: léelo completo.
Citas en español sencillo, basadas en la Reina-Valera 1909 (dominio público).
Dibujos hechos a mano. Música y efectos hechos para el canal.

#Biblia #Jonás #HistoriasBíblicas #JonásYElGranPez #BibliaALápiz
```

## Comentario fijado
```
Dato: el libro de Jonás es el único de la Biblia que termina con una pregunta de Dios… y no dice qué contestó Jonás. ¿Tú qué crees que le respondió?
```

## Etiquetas
Jonás, historia de Jonás, Jonás y el gran pez, Jonás y la ballena, Nínive, profeta Jonás, historias de la Biblia,
Biblia para niños, Biblia explicada, libro de Jonás, señal de Jonás

## Ajustes en Studio
- Público: el dueño decide. Si el video es **principalmente para niños**, YouTube obliga a marcar «Sí, es para
  niños» (se apagan comentarios, notificaciones y pantallas finales). Como está pensado para toda la familia (niños y
  gente mayor), lo recomendado es «No, no es para niños».
- Categoría: Educación. Idioma del video: español. Capítulos automáticos: no (ya van a mano en la descripción).
- Lista de reproducción: «Historias de la Biblia completas» (la serie de historias largas, una cada 3 días).
- Contenido alterado o sintético: no hace falta marcarlo (voz de una app de texto a voz que narra; no imita a nadie real).
- Pantalla final (últimos 20 s): suscribirse + el Short de Goliat o el siguiente relato.
- Hora: 12:00 (hora de la Ciudad de México), como los Shorts. Siguiente historia larga: 3 días después.
