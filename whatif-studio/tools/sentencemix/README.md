# Sentence mix (frases nuevas con palabras ya grabadas)

Solo para **pruebas** mientras llega la grabación real. Solo salen palabras que ya existan en algún mp3 del canal de la Biblia.

1. `pip install espeakng-loader praat-parselmouth numba scipy`
2. Desde una carpeta temporal: `export PYTHONPATH=<repo>/whatif-studio/tools/sentencemix`
3. `python3 $PYTHONPATH/align.py` → `db.pkl`: tiempo de cada palabra en cada mp3 (se compara con un sintetizador, espeak-ng).
4. Poner las frases en `PH` de `mix.py`; `python3 $PYTHONPATH/mix.py` muestra de dónde sale cada trozo (falla si falta una palabra).
5. `python3 $PYTHONPATH/une.py` → `extra.wav`: une los trozos, suaviza el tono y baja la voz al final. El «costo de texto» debe quedar
   en el rango de las grabaciones reales (4.3–4.8). No sustituye a escucharlo.

`tono.py` compara el tono y el timbre de las grabaciones (para confirmar que es la misma voz).
