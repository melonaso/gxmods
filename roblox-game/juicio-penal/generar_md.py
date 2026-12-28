"""Valida casos.json y genera casos.md: primero las preguntas, al final las respuestas."""
import json, pathlib, random

aqui = pathlib.Path(__file__).parent
d = json.loads((aqui / "casos.json").read_text(encoding="utf8"))
casos = d["casos"]

assert len({c["id"] for c in casos}) == len(casos), "ids repetidos"
for c in casos:
    textos = [c["correcta"]] + [f["texto"] for f in c["falsas"]]
    assert len(set(textos)) == 4, f"{c['id']}: deben ser 4 opciones distintas"
    assert all(f["porque"] for f in c["falsas"]), f"{c['id']}: falta un porqué"
    assert c["nivel"] in (1, 2, 3) and c["hechos"] and c["explicacion"] and c["clave"], c["id"]
    assert c["articulos"] and all(a.split()[0] in d["fuentes"] for a in c["articulos"]), c["id"]

for m in d["modos"]:
    assert sum(c["modo"] == int(m) for c in casos) == 5, f"modo {m}: deben ser 5 casos"

azar = random.Random(3)
preg, resp = [], []


def titulo(c):
    return f"Modo {c['modo']}: {d['modos'][str(c['modo'])]}" if c["modo"] else f"Extra: {c['tema']}"


for n, c in enumerate(casos, 1):
    ops = [c["correcta"]] + [f["texto"] for f in c["falsas"]]
    azar.shuffle(ops)
    letra = dict(zip(ops, "ABCD"))
    preg += [f"### Caso {n}. {titulo(c)}, nivel {c['nivel']}", "", c["hechos"], "", f"**{c['pregunta']}**", ""]
    preg += [f"- {letra[o]}) {o}" for o in ops] + [""]
    resp += [f"### Caso {n}: {letra[c['correcta']]}) {c['correcta']}", "",
             f"**Fundamento:** {'; '.join(c['articulos'])}", "", c["explicacion"], "",
             f"**Para recordar:** {c['clave']}", ""]
    resp += [f"- {letra[f['texto']]}) {f['texto']}: {f['porque']}"
             for f in sorted(c["falsas"], key=lambda f: letra[f["texto"]])] + [""]

fuentes = [f"- **{k}:** {v}" for k, v in d["fuentes"].items()]
(aqui / "casos.md").write_text("\n".join(
    ["# Casos del modo estudio", "", d["aviso"], "", f"Artículos cotejados el {d['verificado']}.", ""] + fuentes +
    ["", "El código federal se usa como modelo de estudio. En la vida real, muchos de estos delitos (robo,",
     "lesiones, daño) suelen juzgarse con el código penal del estado, que puede variar.", "",
     "## Preguntas", ""] + preg + ["## Respuestas", ""] + resp), encoding="utf8")
print(len(casos), "casos válidos")
