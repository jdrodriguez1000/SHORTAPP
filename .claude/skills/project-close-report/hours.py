"""Horas de trabajo por slice a partir de los commits (skill project-close-report).

Uso:  python -I hours.py <carpeta del repositorio> [--gap 60] [--alias T-005=MANT-001 ...]

Regla:
- Un bloque de trabajo termina cuando entre dos commits pasan mas de --gap minutos (60 por defecto).
- El tiempo entre dos commits del mismo bloque se suma al trabajo que nombra el SEGUNDO commit:
  "Fase 0" -> F0; "docs(proceso)" -> METODO; el primer VS-XXX o MANT-XXX del mensaje; un --alias
  (p. ej. una tarea T-XXX que fue un mantenimiento); si no nombra nada, el ultimo trabajo nombrado.
- Un documento de feature o diseno (docs(F-..), docs(design..), docs(tech-debt..)) que solo menciona otra
  slice no cambia de trabajo. La Fase 0 con menos de 30 min medidos sale "sin medida" (su trabajo cae antes
  de su primer commit).
- Las horas son un minimo: no cuentan lo anterior al primer commit de cada bloque.
"""
import collections
import datetime as dt
import re
import subprocess
import sys


def main(argv):
    repo = argv[1]
    gap = 60
    aliases = {}
    i = 2
    while i < len(argv):
        if argv[i] == "--gap":
            gap = int(argv[i + 1]); i += 2
        elif argv[i] == "--alias":
            k, v = argv[i + 1].split("=", 1); aliases[k] = v; i += 2
        else:
            raise SystemExit(f"opcion desconocida: {argv[i]}")
    out = subprocess.run(
        ["git", "-C", repo, "log", "--reverse", "--format=%ad|%s", "--date=format:%Y-%m-%d %H:%M"],
        capture_output=True, text=True, encoding="utf-8", errors="replace", check=True).stdout
    rows = [l.split("|", 1) for l in out.splitlines() if "|" in l]

    def work(msg, prev):
        if "Fase 0" in msg:
            return "F0"
        for k, v in aliases.items():
            if k in msg:
                return v
        if "docs(proceso)" in msg:
            return "METODO"
        m = re.search(r"\((VS-\d{3}|MANT-\d{3})\)", msg) or re.search(r"(VS-\d{3}|MANT-\d{3})", msg)
        if m and m.start() > 0 and msg.startswith(("docs(F-", "docs(design", "docs(tech-debt")) and "(VS-" not in msg[:12]:
            return prev  # documento de feature o de diseno que solo menciona otra slice
        return m.group(1) if m else prev

    minutes = collections.Counter(); blocks = collections.defaultdict(set)
    days = collections.defaultdict(set); first = {}; last = {}
    prev_t = None; block = 0; cur = "F0"
    for date, msg in rows:
        t = dt.datetime.strptime(date, "%Y-%m-%d %H:%M")
        new_block = prev_t is None or (t - prev_t).total_seconds() > gap * 60
        if new_block:
            block += 1
        cur = work(msg, cur)
        if not new_block:
            minutes[cur] += (t - prev_t).total_seconds() / 60
        blocks[cur].add(block); days[cur].add(date[:10])
        first.setdefault(cur, date); last[cur] = date
        prev_t = t

    order = sorted(first, key=lambda k: first[k])
    print("trabajo|horas|bloques|desde|hasta")
    for k in order:
        h = "sin medida" if k == "F0" and minutes[k] < 30 else f"{minutes[k] / 60:.1f}"
        print(f"{k}|{h}|{len(blocks[k])}|{first[k]}|{last[k]}")
    all_days = sorted({d[:10] for d, _ in rows})
    print(f"TOTAL|{sum(minutes.values()) / 60:.1f}|{block}|{all_days[0]}|{all_days[-1]}")
    print(f"dias con commits: {len(all_days)} · commits: {len(rows)}")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main(sys.argv)
