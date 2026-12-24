#!/usr/bin/env python3
"""Generates the ModuleScene rules in mfp-components.css from scenes.json.

Usage (from the repository root):
  python3 -I 05-design/_ferramentas/gerar_cenas.py gerar
  python3 -I 05-design/_ferramentas/gerar_cenas.py verificar
"""
import glob
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CSS = os.path.join(ROOT, "05-design/design-system/componentes/mfp-components.css")
START = "/* ModuleScene:start (generated from scenes.json by gerar_cenas.py; do not edit) */"
END = "/* ModuleScene:end */"


def load():
    found = glob.glob(os.path.join(ROOT, "05-design/design-system/componentes/*/ModuleScene/scenes.json"))
    if len(found) != 1:
        sys.exit(f"expected one scenes.json, found {len(found)}")
    with open(found[0], encoding="utf-8") as f:
        return json.load(f)


def render(data):
    lines = [START]
    for shape in data["shapes"]:
        lines.append(f'.mfp-module-scene__{shape["id"]} {{ transition-delay: {shape["delayMs"]}ms; }}')
    for scene, shapes in data["scenes"].items():
        for shape in data["shapes"]:
            box = shapes.get(shape["id"])
            selector = f'.mfp-module-scene[data-scene="{scene}"] .mfp-module-scene__{shape["id"]}'
            if box is None:
                lines.append(f"{selector} {{ x: 160px; y: 140px; width: 0; height: 0; rx: 0; opacity: 0; }}")
                continue
            x, y, w, h, r = box["box"]
            fill = box.get("fill", shape["fill"])
            lines.append(f"{selector} {{ x: {x}px; y: {y}px; width: {w}px; height: {h}px; rx: {r}px; fill: var(--mfp-scene-{fill}); }}")
    lines.append(END)
    return "\n".join(lines)


def main():
    if len(sys.argv) != 2 or sys.argv[1] not in ("gerar", "verificar"):
        sys.exit(__doc__)
    with open(CSS, encoding="utf-8") as f:
        css = f.read()
    if START not in css or END not in css:
        sys.exit("ModuleScene markers not found in mfp-components.css")
    head, rest = css.split(START, 1)
    tail = rest.split(END, 1)[1]
    new = head + render(load()) + tail
    if sys.argv[1] == "verificar":
        if new != css:
            sys.exit("mfp-components.css is out of date: run gerar_cenas.py gerar")
        print("ModuleScene: up to date")
        return
    with open(CSS, "w", encoding="utf-8") as f:
        f.write(new)
    print("ModuleScene: written")


if __name__ == "__main__":
    main()
