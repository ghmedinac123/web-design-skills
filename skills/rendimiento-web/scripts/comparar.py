"""Resumir dos conjuntos de corridas de laboratorio de un único escenario."""
import argparse
import json
import math
from statistics import median

METRICS = {
    "ttfb": "TTFB (ms)", "fcp": "FCP (ms)", "lcp": "LCP (ms)",
    "load": "load (ms)", "ready": "Tarea disponible (ms)",
    "interaction": "Acción hasta pintura (ms)", "cls": "CLS",
    "kb": "Peso (kB)", "longest": "Tarea más larga (ms)",
    "p50": "rAF p50 (ms)", "p95": "rAF p95 (ms)", "maxFrame": "rAF máximo (ms)",
    "slow": "Intervalos lentos", "_rate": "Intervalos lentos (%)",
    "RecalcStyleDuration": "Estilos (ms)", "LayoutDuration": "Layout (ms)",
    "ScriptDuration": "Script (ms)", "TaskDuration": "Tareas (ms)",
    "writes": "Mutaciones", "firstFrame": "Primer cuadro útil (ms)",
    "calls": "Llamadas por cuadro", "triangles": "Triángulos por cuadro",
    "gpu": "GPU por cuadro (ms)", "memoryMiB": "Memoria (MiB)",
}


def load_runs(stream):
    groups = {"before": [], "after": []}
    for i, line in enumerate(stream, 1):
        if not line.strip():
            continue
        row = json.loads(line)
        if not isinstance(row, dict) or row.get("dir") not in ("before", "after"):
            raise ValueError(f"Fila {i}. Usa dir before o after.")
        if not isinstance(row.get("profile", ""), str):
            raise ValueError(f"Fila {i}. profile debe ser texto.")
        row.pop("_rate", None)
        for key in (*METRICS, "intervals", "threshold"):
            x = row.get(key)
            if x is None:
                continue
            if type(x) not in (float, int) or not math.isfinite(x) or x < 0:
                raise ValueError(f"Fila {i}. Valor inválido en {key}.")
            if key in ("slow", "intervals") and int(x) != x:
                raise ValueError(f"Fila {i}. {key} debe ser entero.")
            if key in ("intervals", "threshold") and x == 0:
                raise ValueError(f"Fila {i}. {key} debe ser positivo.")
        if row.get("slow") is not None and row.get("intervals") is not None:
            if row["slow"] > row["intervals"]:
                raise ValueError(f"Fila {i}. Hay más intervalos lentos que muestras.")
            row["_rate"] = 100 * row["slow"] / row["intervals"]
        groups[row["dir"]].append(row)
    if not all(groups.values()):
        raise ValueError("Falta una versión. No se puede calcular la diferencia.")
    return groups["before"], groups["after"]


def summary(before, after):
    rows = before + after
    profiles = {r.get("profile") for r in rows}
    if len(profiles) != 1 or len({r.get("hz") for r in rows}) != 1:
        raise ValueError("Separar los perfiles y las condiciones de caché.")
    if any(r.get("slow") is not None for r in rows):
        if len({r.get("threshold") for r in rows}) > 1:
            raise ValueError("Usar un único umbral de intervalo.")
    notes = []
    if not rows[0].get("profile"):
        notes.append("Sin perfil. Verificar manualmente que las condiciones coincidan.")
    if min(len(before), len(after)) < 5 or len(before) != len(after):
        notes.append("Muestra reducida o desigual. Repetir antes de concluir.")
    result = []
    for key, label in METRICS.items():
        if not any(r.get(key) is not None for r in rows):
            continue
        if any(r.get(key) is None for r in rows):
            notes.append(f"{label} sin cobertura completa. Comparación omitida.")
            continue
        if key in ("slow", "_rate") and not rows[0].get("threshold"):
            if key == "slow":
                notes.append("Sin umbral documentado. Se omiten intervalos lentos.")
            continue
        if key == "slow" and (not rows[0].get("intervals") or
                              len({r.get("intervals") for r in rows}) > 1):
            notes.append("Denominadores distintos o ausentes. Se omite el recuento.")
            continue
        a, b = ([r[key] for r in group] for group in (before, after))
        x, y = median(a), median(b)
        def display(values):
            return f"{median(values):.5g} [{min(values):.5g}, {max(values):.5g}]"
        delta = f"{(y-x)/x*100:+.2f} %" if x else "—"
        if key == "_rate":
            delta = f"{y-x:+.2f} pp"
        overlap = max(min(a), min(b)) <= min(max(a), max(b))
        result.append(f"| {label} | {display(a)} | {display(b)} | {delta} | {'sí' if overlap else 'no'} |")
    if not result:
        raise ValueError("No hay métricas comparables con cobertura completa.")
    print(f"Corridas antes y después • {len(before)} y {len(after)}")
    if rows[0].get("threshold"):
        print(f"Umbral de intervalo • {rows[0]['threshold']} ms")
    print("\n| Métrica | Antes [mín, máx] | Después [mín, máx] | Δ de medianas | ¿Rangos solapados? |")
    print("|---|---|---|---|---|")
    print(*result, sep="\n")
    print("\nVariación relativa sobre la base. Se usa — si la base es cero. pp indica puntos porcentuales.")
    for note in notes:
        print("-", note)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("jsonl", type=argparse.FileType("r", encoding="utf-8"))
    try:
        summary(*load_runs(parser.parse_args().jsonl))
    except (ValueError, OverflowError) as exc:
        parser.error(str(exc))
