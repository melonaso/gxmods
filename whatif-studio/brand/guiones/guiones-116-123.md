# Guiones · Shorts 116–123 · primera tanda con nivel «cine» y protagonista nuevo (2 por día, a las 12:00)

**Fórmula:** algo que todos conocen + un solo cambio simple + algo que se ve + un dato real al final («y ya pasó» / «y ya existe»).

**El gancho es también el bucle (pedido del dueño, 22 dic):** la última frase queda abierta («…preguntan…») y la pregunta del inicio la
completa al repetirse. La pregunta del inicio está **completa por sí sola**: en los Shorts del volcán y los mamuts la voz arrancaba a media
frase y solo el 43–45 % se quedó viendo (lo normal del canal: ~70 %); aquí quien llega por primera vez la entiende igual.

**Al construir:** la última escena regresa a la imagen del gancho (mismo encuadre y acercamiento) mientras se oye la frase abierta;
`"seamLoop": true`, `"loopBars": 4`, música con `"loop": true`, y casi sin silencio después de la última palabra (≤ 0.2 s). El título
del gancho vuelve a aparecer en la unión. Comparar el último cuadro contra el primero y escuchar la unión dos veces seguidas.

**Dibujo:** gancho y una escena estrella con nivel «cine» (`engine2d/cine.js`), protagonista v2 (`engine2d/hero.js`), un solo
texto arriba y cámara siempre en movimiento.

**Para la voz:** pegar cada bloque tal cual en Lovevoice. Una oración por línea = una pausa. Nombrar cada mp3 con el tema.

**Orden de publicación** (cada día: uno de mar + uno de otro tema):
- 24 dic: mar en llamas + auroras en México
- 25 dic: patitos de hule + lluvia de peces (los más alegres, para Navidad)
- 26 dic: el mar se va de la playa (aniversario del tsunami de 2004) + tormenta sin fin
- 27 dic: ciudad hundida + lago que explota

Si las voces se retrasan, se recorren los demás; el del mar que se va se queda el 26.

---

## 116. ¿Y si el mar se prendiera en llamas? 🔥
```
¿Y si el mar se prendiera en llamas?… Verías un ojo de fuego en medio del agua.
El agua no se quema: se quemaría el gas que sale del fondo.
Los barcos le echarían más agua… y seguiría ardiendo.
Para apagarlo, habría que cerrar la llave del gas allá abajo, en el fondo del mar.
Y ya pasó: en dos mil veintiuno, en el Golfo de México, una fuga de gas ardió cinco horas.
Hay video… porque si no, nadie te creería cuando preguntaras…
```
**Escena estrella:** el protagonista en una lancha, con el círculo de fuego hirviendo en el mar y su reflejo naranja.
**Números:** 2 de julio de 2021, 5:15 a. m., Sonda de Campeche; ducto de 12 pulgadas a ~150 m de la plataforma Ku-C (Pemex). Se apagó
en ~5 horas al cerrar la válvula submarina e inyectar nitrógeno (gas que no arde). Pemex lo atribuyó a la fuga y a los rayos de una tormenta.
**Comentario fijado:** Pasó en México y duró 5 horas. ¿Viste el video cuando ocurrió, sí o no?

## 117. ¿Y si hubiera auroras boreales en México? 🌌
```
¿Y si hubiera auroras boreales en México?… Verías el cielo rosa y morado encima de los cactus.
Para eso, el Sol tendría que lanzarnos una tormenta enorme.
Tardaría uno o dos días en llegar… y el aire brillaría como un letrero de neón.
La cámara de tu celular las vería mejor que tus ojos.
Y ya pasó: el diez de mayo de dos mil veinticuatro se vieron desde Chihuahua hasta Jalisco.
Y el Sol puede volver a hacerlo… así que esta noche, antes de dormir, asómate y piensa…
```
**Escena estrella:** cortinas de luz rosa ondeando sobre un desierto con cactus; el protagonista levanta el celular.
**Números:** la tormenta de mayo de 2024 duró más de 39 h (UNAM). La lista de estados cambia según la fuente; Chihuahua y Jalisco se repiten.
Dato extra para la descripción: en 1859 (evento Carrington, la tormenta solar más fuerte registrada) dos operadores, en Boston y Portland, conversaron sin baterías, solo
con la corriente que la aurora metía en los cables.
**Comentario fijado:** En mayo de 2024 se vieron en varios estados de México. ¿Tú las viste, sí o no?

## 118. ¿Y si cayeran miles de patitos de hule al mar? 🦆
```
¿Y si cayeran miles de patitos de hule al mar?… Verías una mancha amarilla flotando entre las olas.
El mar los repartiría: unos a Alaska, otros a Hawái.
Y otros se quedarían años atrapados en el hielo del norte.
Y ya pasó: en mil novecientos noventa y dos, una tormenta tiró de un barco casi veintinueve mil juguetes.
Los científicos los siguieron para entender cómo se mueve el mar.
Así que si un día encuentras uno en la playa… ya sabes qué preguntar…
```
**Escena estrella:** ola enorme llena de patitos, con el protagonista flotando entre ellos.
**Números:** 28,800 juguetes el 10 de enero de 1992 en el Pacífico norte: patitos amarillos, castores rojos, tortugas azules y ranas verdes
(en partes iguales, 28,800 ÷ 4 = 7,200 patitos; por eso el título dice «miles»). Llegaron a Alaska unos 10 meses después, tras ~3,200 km. Los siguieron
los oceanógrafos Curtis Ebbesmeyer y James Ingraham. No decir que llegaron a Inglaterra: el hallazgo de 2007 resultó ser otro juguete.
**Comentario fijado:** Eran patitos, ranas, tortugas y castores. ¿Te quedarías con uno si lo encontraras en la playa, sí o no?

## 119. ¿Y si llovieran peces? 🐟
```
¿Y si llovieran peces?… Verías peces plateados brincando en la calle.
Saldrías con una cubeta, no con un paraguas.
Tal vez un remolino los sacó del agua… y los soltó lejos.
O tal vez viven en ríos debajo de la tierra… y la lluvia los hace salir.
Y ya pasa: en Yoro, Honduras, la gente junta peces en la calle casi cada año.
Por eso ahí, cuando se nubla, nadie pregunta si va a llover… preguntan…
```
**Escena estrella:** calle de pueblo con lluvia, reflejos en el piso y peces rebotando; el protagonista con la cubeta.
**Números:** ocurre entre mayo y julio, al empezar las lluvias; el festival se celebra desde 1998. La idea del remolino (tromba marina: un tornado
sobre el agua) tiene un problema: Yoro está lejos del mar. Por eso se presentan las dos explicaciones como posibles.
**Comentario fijado:** En Yoro los cocinan y se los comen. ¿Tú te los comerías, sí o no?

## 120. ¿Y si el mar se fuera de la playa? 🌊
```
¿Y si el mar se fuera de la playa?… Verías barcos acostados en la arena y peces brincando.
No te acerques a verlos: tendrías solo unos minutos para correr.
Porque el mar va a regresar… convertido en una pared de agua.
No corras por la orilla: sube a lo más alto que encuentres.
Y ya pasó: en dos mil cuatro, en Tailandia, una niña de diez años vio el mar raro y avisó que corrieran.
En su playa no murió nadie… porque en la escuela ya le habían enseñado la respuesta a esta pregunta…
```
**Escena estrella:** ya construida en `episodes/muestra-marsefue`.
**Números:** Tilly Smith, playa Mai Khao (Phuket), 26 de diciembre de 2004; se le atribuye haber ayudado a salvar a unas 100 personas. El mar no siempre
se retira antes de un tsunami; si tiembla fuerte en la costa, hay que subir sin esperar.
**Comentario fijado:** Se llama Tilly Smith y tenía 10 años. ¿Tú habrías reconocido la señal, sí o no?

## 121. ¿Y si una tormenta no se acabara nunca? ⚡
```
¿Y si una tormenta no se acabara nunca?… Verías rayos toda la noche, uno tras otro.
Casi podrías caminar sin lámpara.
Cada noche, el aire caliente de un lago chocaría con el aire frío de las montañas… y volvería a empezar.
Los marineros la usarían como faro: se vería a cuatrocientos kilómetros.
Y ya existe: está en Venezuela, en el lago de Maracaibo, casi trescientas noches al año.
Ahí duermen con relámpagos en la ventana… y nadie tiene que imaginarse…
```
**Escena estrella:** lago negro que se ilumina con cada rayo, casas sobre postes y el protagonista en una canoa.
**Números:** es el «relámpago del Catatumbo». La NASA midió ahí el lugar con más rayos del mundo: ~233 por km² al año y tormenta ~297 noches al año
(otras fuentes dicen 140–160). Se le llama «el faro de Maracaibo».
**Comentario fijado:** Es el lugar con más rayos del mundo. ¿Podrías dormir ahí, sí o no?

## 122. ¿Y si una ciudad entera se hundiera en el mar? 🏛️
```
¿Y si una ciudad entera se hundiera en el mar?… Nadarías entre templos y estatuas de casi cinco metros.
El suelo se pondría blando como lodo… y ya no aguantaría los edificios.
Con los siglos, la gente creería que esa ciudad era un cuento.
Y ya pasó: en Egipto, la ciudad de Heraclion estuvo más de mil años perdida bajo el agua.
La encontraron en el año dos mil… con más de sesenta barcos y monedas de oro.
Y Venecia se hunde un poquito cada año… así que todavía hay que preguntarse…
```
**Escena estrella:** el protagonista buceando frente a una estatua gigante, con rayos de luz que bajan de la superficie.
**Números:** Thonis-Heracleion, a ~6.5 km de la costa y ~10 m de hondo; la localizó el equipo de Franck Goddio. Más de 60 barcos, ~700 anclas y
estatuas de 16 pies (16 × 0.305 ≈ 4.9 m). Causas probables: suelo de arcilla inestable, sismos y subida del mar; la fecha final cambia según la fuente.
**Venecia:** baja ~1–2 mm por año (estudio de Scripps con satélites, 2000–2010).
**Comentario fijado:** Está a solo 10 metros de profundidad. ¿Bajarías a verla, sí o no?

## 123. ¿Y si un lago explotara? 💥
```
¿Y si un lago explotara?… Verías un chorro de agua más alto que un edificio de treinta pisos.
No sería fuego: sería gas guardado en el fondo, como un refresco agitado.
Ese gas pesa más que el aire: bajaría pegado al suelo, hasta los pueblos.
Y ya pasó: en mil novecientos ochenta y seis, en Camerún, murieron más de mil setecientas personas.
A ese lago ya le sacan el gas con tubos… pero en África hay otro mucho más grande.
Y junto a él viven millones de personas… por eso los científicos se preguntan…
```
**Escena estrella:** el lago de noche, la columna de agua subiendo y la niebla bajando por el valle hacia la cámara.
**Números:** lago Nyos, 21 de agosto de 1986: 1,746 muertes. Chorro de ~100 m (100 ÷ 3 m por piso ≈ 33 pisos). El gas era dióxido de carbono (el mismo
de los refrescos): desplaza al aire y no deja respirar; alcanzó ~23 km. El color rojo viene del hierro del fondo al tocar el aire. Tubos desde 2001.
**El otro lago:** el Kivu (Congo y Ruanda), ~3,000 veces más grande; más de 2 millones de personas cerca. Hay debate: un estudio de 2020
encontró el gas estable y otro de 2025 considera serio el riesgo. El guion solo dice que se lo preguntan, no que vaya a pasar.
Tratarlo con respeto: sin chistes ni personas muertas en pantalla.
**Comentario fijado:** El lago Nyos sigue ahí, con tubos que le sacan el gas. ¿Vivirías cerca, sí o no?
