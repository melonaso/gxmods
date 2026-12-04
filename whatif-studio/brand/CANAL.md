# Identidad del canal

## Nombre
**Cuentas Locas**
Usuario del canal: `@cuentaslocasloquisimas` (desde el 4 dic 2026; antes era `@baldstoriesorsumidk`).

## Foto de perfil
`out/brand/profile.png` (800×800). Para generarla de nuevo:
```bash
node brand/render-brand.mjs profile
```
Concepto: la mascota del canal (protagonista del ep01) celebra frente a una curva exponencial amarilla que sube sin detenerse, junto a un signo «?».

## Descripción (pegar en YouTube → Personalizar canal → Información básica)

(734/1000 caracteres; los primeros 150 son los que se ven en la búsqueda.)

¿Qué pasaría si crecieras 1 cm cada día? ¿Y si el Sol se apagara? ¿Y si se acabara toda el agua del mundo? En Cuentas Locas llevamos ideas simples hasta el extremo, con animaciones y cuentas reales.

🎬 Videos animados en 3D: una idea llevada día tras día, año tras año, hasta resultados que no imaginarías.
⚡ Shorts: preguntas rápidas sobre el espacio, la Tierra y el cuerpo humano, en menos de un minuto.
🔢 Cada número en pantalla tiene su cálculo explicado (365 × 1 cm = 3.65 m): no solo ves el resultado, entiendes de dónde sale.

💡 Muchos videos salen de ustedes: deja tu «¿Qué pasaría si…?» en los comentarios y, si la elegimos, te damos crédito en el video.

Videos nuevos cada semana. Suscríbete y haz las cuentas con nosotros.

## Banner (2560×1440)
Imagen: `out/brand/banner.png` (se genera con `node brand/render-brand.mjs banner`). Subir en
*Personalizar canal → Marca → Imagen del banner*. Todo el texto y la mascota quedan dentro de la
zona segura central (1546×423), que es lo que se ve en celular; en computadora se ven además la
curva y el Sol con la Tierra a los lados, y en TV la imagen completa.

Texto que lleva:

```
¿QUÉ PASARÍA SI…?
Ideas simples llevadas al extremo · con cuentas reales
Videos y Shorts nuevos cada semana
```

## Valores predeterminados de subida
*YouTube Studio → Configuración → Valores predeterminados de subida.* Se llenan solos en cada video nuevo.

- **Visibilidad:** Privado (nada sale público por accidente; se publica cuando todo está listo).
- **Descripción** (bloque fijo; en cada video se pega la descripción completa de `VIDEOS.md`, que ya lo incluye):
```
💡 ¿Tienes un «¿Qué pasaría si…?»? Déjalo en los comentarios: las mejores ideas se vuelven video.
🔔 Suscríbete: @cuentaslocasloquisimas
```
- **Etiquetas:** `qué pasaría si, cuentas locas, ciencia, curiosidades, animación`
- **Categoría:** Educación · **Idioma del video:** Español (México) · **Licencia:** estándar de YouTube.
- **Comentarios:** Activados; «Retener comentarios potencialmente inapropiados para revisión».
- **Mostrar cuántas personas indicaron que les gusta el video:** Sí.

## Listas de reproducción (crearlas una vez; cada video dice a cuáles va)

| Lista | Descripción (pegar al crearla) |
|---|---|
| Cuentas Locas · Temporada 1 | Todos los videos largos de Cuentas Locas: una idea simple llevada hasta el extremo, con animación 3D y las cuentas explicadas paso a paso. |
| Cuentas Locas · Shorts | Todos los Shorts: preguntas «¿Y si…?» sobre el espacio, la Tierra y el cuerpo humano, respondidas con datos reales en menos de un minuto. |
| ¿Qué pasaría si…? Crecimiento sin freno | ¿Qué pasaría si algo creciera un poquito cada día y no pudiera parar? Crecimiento exponencial, potencias y sumas que se salen de control: doblar papel, el arroz del ajedrez, crecer 1 cm al día y más. Con las cuentas explicadas paso a paso. |
| ¿Qué pasaría si…? Espacio y planeta Tierra | ¿Y si el Sol se apagara? ¿Y si la Tierra dejara de girar? ¿Y si se acabara el agua? Experimentos mentales sobre el Sol, la Luna, la gravedad y nuestro planeta, con datos reales y animaciones. |
| Ideas de los suscriptores | Videos que salieron de sus comentarios. Deja tu «¿Qué pasaría si…?» en cualquier video: las mejores ideas se vuelven video, con crédito para quien la propuso. |

## Página principal del canal (Personalizar canal → Diseño)
- **Tráiler para quienes no están suscritos:** «¿Qué pasaría si crecieras 1 cm cada día y no pudieras parar?» (el video insignia: presenta el formato en el primer minuto).
- **Video destacado para suscriptores:** el último video largo publicado.
- **Secciones, en este orden:** Shorts · Videos populares · Ideas de los suscriptores · Crecimiento sin freno · Espacio y planeta Tierra.

## Marca de agua (Personalizar canal → Marca)
Foto de perfil (`out/brand/profile.png`), visible **durante todo el video**: en computadora sirve como botón de suscribirse.

## Publicación de comunidad para pedir ideas (pestaña «Publicaciones»)
```
🧠 ¡Ustedes eligen los próximos videos!
Los últimos 3 Shorts salieron de sus comentarios: volver a encender el Sol, un mundo sin islas y un mundo sin agua.
Déjanos aquí tu «¿Qué pasaría si…?» 👇
La idea con más likes será el próximo video, con tu nombre en pantalla.
```

Usuarios, biografías y hashtags para cada red: `brand/REDES.md`. Textos de cada video: `brand/VIDEOS.md`.

## Palabras clave del canal
qué pasaría si, y si, cuentas locas, animación, curiosidades, matemáticas, física, ciencia, espacio, planeta tierra, crecimiento exponencial, datos curiosos, experimento mental, what if en español
