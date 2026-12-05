"""Roda um script de modelagem com o Blender-como-módulo (pip `bpy`), sem o executável do Blender.

Equivale a `blender --background --python <script> -- <args>`. Usado na nuvem:
    python -m venv venv && venv/bin/pip install bpy==5.3.0
    venv/bin/python engenharia-absurda/blender/rodar.py engenharia-absurda/blender/tunel.py [--sem-render]
"""
import runpy
import sys

import bpy  # noqa: F401  (carrega o Blender; depois disso bmesh/mathutils ficam importáveis)

script = sys.argv[1]
sys.argv = [script] + sys.argv[2:]
runpy.run_path(script, run_name="__main__")
