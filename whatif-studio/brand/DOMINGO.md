# Tanda semanal: cada domingo, 14 Shorts para la semana

El dueño pidió esto el 27 dic 2026: cada domingo se hacen los 14 Shorts de la semana (lunes a domingo, 2 por día, los dos a
las 12:00, hora de México). Una tarea programada abre un chat nuevo los domingos a las 7:40 a. m. y ese chat sigue esta guía.

## Aviso de tanda repetida (para cualquier chat, menos el que abre la tarea)
Si el dueño pide videos o guiones nuevos del canal, puede haber olvidado esta tarea. Para no gastar uso de más, antes de buscar temas,
escribir o construir:
1. Traer la rama y leer «Tanda de cada domingo» en `brand/ESTADO.md`; mirar la última corrida de la tarea con `list_triggers`
   («14 Shorts de la semana · Cuentas Locas»).
2. Decirle en pocas líneas qué encontró: qué semana cubre, los números y en qué quedó (guiones listos, esperando voces, entregados),
   y que siga en el chat que abrió la tarea. Si la tarea aún no corre, decir cuándo corre. Si falló o no dejó guiones, decirlo así:
   no afirmar que ya están hechos.
3. Preguntar: «¿Genero más o cancelo?». **No hacer nada más hasta que conteste.** Si quiere más, van con números y fechas que sigan a los ocupados.

Mandar los mp3, pedir correcciones o pedir los textos de una tanda ya hecha no es pedir videos nuevos: eso se hace sin preguntar.

## Antes de empezar
1. Rama `claude/eager-lovelace-lirq6o` (`main` no tiene este proyecto). Otro chat trabaja ahí en el canal de la Biblia:
   no tocar `biblia*`; si el push se rechaza, traer y unir, nunca forzar.
2. `bash tools/preparar.sh`.
3. Leer `CLAUDE.md` y `brand/ESTADO.md` completos: reglas, lecciones, último número usado y última fecha ocupada.
4. Si la semana que toca ya tiene **todos** sus guiones en `brand/guiones/`, no hacer otros: decir en qué quedó y seguir desde ahí.
   Si solo tiene una parte (`brand/ESTADO.md` lo dice), hacer nada más los que faltan y numerarlos del 1 al que toque, aunque el mensaje
   de la tarea diga 14.
5. Anotar en `brand/ESTADO.md` («Tanda de cada domingo») la semana, los números y «guiones en curso», commit y push: así otro chat sabe
   que ya empezó. Cambiar el estado en cada paso: esperando voces → animando → entregada.

## Parte 1 · Guiones (sola, sin esperar al dueño)
- 14 temas nuevos. Revisar todos los títulos de `brand/VIDEOS.md` y `brand/guiones/` para no repetir tema ni imagen.
- Cada día: uno del mar o del agua + uno de otro tema. Dos temas del mismo día no se parecen. Aprovechar fechas de la semana.
- Fórmula y límites: los de `CLAUDE.md` («Receta gancho = bucle») y, como modelo, el archivo de guiones más reciente.
- Variar de verdad la escena estrella y la forma de contar: no son 14 copias de una plantilla (`brand/POLITICA_2026.md`).
- Verificar cada dato con al menos una fuente seria y anotar las cuentas en «Números». Lo que no se pueda verificar, no va.
- Desgracias reales: sin chistes y mencionando el daño en la descripción.
- Guardar en `brand/guiones/guiones-<n1>-<n2>.md`, anotar la tanda en `brand/ESTADO.md`, commit y push.
- Mandar en el chat: los 14 guiones **numerados del 1 al 14**, cada uno en su bloque para copiar (menos de 1,000 caracteres),
  y el calendario. Pedir: los mp3 con el número en el nombre (`1.mp3` … `14.mp3`), los cambios que quiera, y las
  estadísticas de la semana anterior (vistas, «se quedaron viendo», % visto). Ahí termina el turno.

## Parte 2 · Al llegar las voces
- Comprobar que están las 14 (si falta una, decir cuál) y que cada mp3 corresponde a su guion por duración y pausas.
  Comparar el ritmo con tandas anteriores para elegir `tempo`/`semitones`.
- Flujo de `brand/ESTADO.md` (voz → escenas → vista previa → cola → revisión). Subir a git por partes, no todo al final.
- Revisar cada Short terminado: unión final–inicio, volumen, hoja de cuadros. Corregir lo visible antes de mandarlo.
- Entregar por pares, en orden de fecha, numerados «n y m de 14».

## Parte 3 · Textos
- `brand/copy.json` → `python3 brand/build_copy.py` → `python3 tools/qa/textos.py <n1> <n2> brand/textos-<n1>-<n2>.md «n+m = fecha» …`
- Pegar en el chat los 14 textos completos, en bloques para copiar: título, descripción **con hashtags**, **etiquetas** y
  comentario fijado. Recordar que el comentario fijado se publica a mano.
- Actualizar `brand/ESTADO.md` (último número y última fecha ocupada), commit y push.

## Lo que sigue siendo del dueño
Generar las voces en Lovevoice, aprobar guiones y subir a YouTube. No publicar nada en su nombre.
