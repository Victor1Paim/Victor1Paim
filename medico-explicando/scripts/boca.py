#!/usr/bin/env python3
"""Mede quando a boca mexe em cada clipe do Muse (MediaPipe FaceLandmarker: abertura entre os lábios / altura do rosto). Grátis, local.

  python3 scripts/boca.py posts/<post>            -> tabela por clipe + posts/<post>/cenas/boca.json
  python3 scripts/boca.py posts/<post>/cenas/M2.mp4 --curva

Fala = janelas de 0,4 s em que a abertura da mandíbula oscila (desvio > limiar). O resultado diz de onde a onde
a boca mexe; a montagem usa isso para pôr a voz no lugar (campo "atraso" do clipe = início da boca − corte)."""
import json, sys
from pathlib import Path
import cv2
import numpy as np
import mediapipe as mp
from mediapipe.tasks.python import BaseOptions, vision

PROJ = Path(__file__).resolve().parent.parent
MODELO = PROJ / ".cache" / "face_landmarker.task"  # baixar de storage.googleapis.com/mediapipe-models/face_landmarker


def curva(arq):
    opts = vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path=str(MODELO)),
                                        running_mode=vision.RunningMode.VIDEO, output_face_blendshapes=True,
                                        num_faces=1)
    cap = cv2.VideoCapture(str(arq)); fps = cap.get(cv2.CAP_PROP_FPS) or 24
    js, i = [], 0
    with vision.FaceLandmarker.create_from_options(opts) as det:
        while True:
            ok, fr = cap.read()
            if not ok:
                break
            img = mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(fr, cv2.COLOR_BGR2RGB))
            r = det.detect_for_video(img, int(i * 1000 / fps))
            v = np.nan
            if r.face_landmarks:
                L = r.face_landmarks[0]
                gap = abs(L[14].y - L[13].y)              # lábio interno de cima × de baixo
                rosto = abs(L[152].y - L[10].y) or 1e-6   # testa → queixo
                v = gap / rosto
            js.append(v); i += 1
    return np.array(js), fps


def intervalos(js, fps, limiar=0.006, juntar=0.35, minimo=0.3):
    w = max(3, int(0.4 * fps))
    s = np.array([np.nanstd(js[max(0, k - w // 2):k + w // 2 + 1]) if not np.all(np.isnan(js[max(0, k - w // 2):k + w // 2 + 1])) else 0
                  for k in range(len(js))])
    on = s > limiar
    ivs, k = [], 0
    while k < len(on):
        if on[k]:
            j = k
            while j < len(on) and on[j]:
                j += 1
            ivs.append([k / fps, j / fps]); k = j
        else:
            k += 1
    out = []
    for a, b in ivs:
        if out and a - out[-1][1] < juntar:
            out[-1][1] = b
        else:
            out.append([a, b])
    rosto = float(np.mean(~np.isnan(js)))
    return [[round(a, 2), round(b, 2)] for a, b in out if b - a >= minimo], s, rosto


def main(alvo, mostrar=False):
    alvo = Path(alvo)
    arqs = [alvo] if alvo.suffix == ".mp4" else sorted((alvo / "cenas").glob("M*.mp4"))
    res = {}
    for a in arqs:
        js, fps = curva(a)
        ivs, s, rosto = intervalos(js, fps)
        res[a.stem] = {"boca": ivs, "rosto": round(rosto, 2)}
        print(f"{a.stem:4s} rosto em {rosto:4.0%} dos quadros · boca mexe: " + (", ".join(f"{x:.2f}–{y:.2f}s" for x, y in ivs) or "—"))
        if mostrar:
            for k in range(0, len(js), max(1, int(fps / 8))):
                print(f"  {k / fps:5.2f}s jaw={js[k]:.2f} osc={s[k]:.3f} " + "#" * int((0 if np.isnan(js[k]) else js[k]) * 600))
    if alvo.suffix != ".mp4":
        (alvo / "cenas" / "boca.json").write_text(json.dumps(res, indent=1))
    return res


if __name__ == "__main__":
    main(sys.argv[1], "--curva" in sys.argv)
