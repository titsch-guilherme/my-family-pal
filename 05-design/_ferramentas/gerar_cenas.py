#!/usr/bin/env python3
"""Generates the ModuleScene rules in mfp-components.css and the scenes of the Android app from scenes.json.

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
KOTLIN = os.path.join(ROOT, "codigo/apps/app-android/core/designsystem/src/main/kotlin/com/myfamilypal/core/designsystem/components/MfpModuleScenes.kt")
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


def pascal(name):
    return "".join(part.capitalize() for part in name.split("-"))


def render_kotlin(data):
    lines = [
        "package com.myfamilypal.core.designsystem.components",
        "",
        "// GENERATED from 05-design/design-system/componentes/3-aprovado/ModuleScene/scenes.json: do not edit by hand,",
        "// run `python3 -I 05-design/_ferramentas/gerar_cenas.py gerar`.",
        "",
        "internal const val SCENE_WIDTH = %sf" % data["viewBox"][0],
        "internal const val SCENE_HEIGHT = %sf" % data["viewBox"][1],
        "internal const val SCENE_MOVE_MS = %s" % data["durationMs"],
        "internal val SCENE_EASING = floatArrayOf(%s)" % ", ".join(f"{n}f" for n in data["easing"]),
        "",
        "/** When each shape starts to move, in paint order. */",
        "internal val SCENE_DELAYS_MS = intArrayOf(%s)" % ", ".join(str(s["delayMs"]) for s in data["shapes"]),
        "",
        "/** The drawings the eight shapes make, each with its shapes in paint order; null is a shape the drawing does not use. */",
        "enum class MfpScene(internal val shapes: List<SceneShape?>) {",
    ]
    for scene, shapes in data["scenes"].items():
        lines += [f"    {pascal(scene)}(", "        listOf("]
        for shape in data["shapes"]:
            box = shapes.get(shape["id"])
            if box is None:
                lines.append("            null,")
            else:
                numbers = ", ".join(f"{n}f" for n in box["box"])
                lines.append(f"            SceneShape({numbers}, SceneFill.{pascal(box.get('fill', shape['fill']))}),")
        lines += ["        ),", "    ),"]
    return "\n".join([*lines, "}", ""])


def main():
    if len(sys.argv) != 2 or sys.argv[1] not in ("gerar", "verificar"):
        sys.exit(__doc__)
    with open(CSS, encoding="utf-8") as f:
        css = f.read()
    if START not in css or END not in css:
        sys.exit("ModuleScene markers not found in mfp-components.css")
    head, rest = css.split(START, 1)
    tail = rest.split(END, 1)[1]
    data = load()
    for path, new in ((CSS, head + render(data) + tail), (KOTLIN, render_kotlin(data))):
        old = None
        if os.path.exists(path):
            with open(path, encoding="utf-8") as f:
                old = f.read()
        if sys.argv[1] == "gerar":
            with open(path, "w", encoding="utf-8") as f:
                f.write(new)
        elif new != old:
            sys.exit(f"{os.path.basename(path)} is out of date: run gerar_cenas.py gerar")
    print("ModuleScene: " + ("written" if sys.argv[1] == "gerar" else "up to date"))


if __name__ == "__main__":
    main()
