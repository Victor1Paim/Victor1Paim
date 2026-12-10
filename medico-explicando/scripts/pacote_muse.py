#!/usr/bin/env python3
"""Zip de anexos para o Muse (limite de 25 MB): quadros iniciais em JPG 1080x1920 (9:16 exato) + referências + PROMPT_MUSE.md.

  python3 scripts/pacote_muse.py posts/<post>   ->  entregas/Seu-Tiao_Anexos-Muse_<post>.zip"""
import io, json, sys, zipfile
from pathlib import Path
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _comum import PROJ  # noqa: E402
from quadros import para_916  # noqa: E402

LIMITE = 25 * 1024 * 1024


def jpg(arq, q):
    b = io.BytesIO(); Image.open(arq).convert("RGB").save(b, "JPEG", quality=q, optimize=True); return b.getvalue()


def main(post):
    post = Path(post).resolve(); p = json.loads((post / "post.json").read_text(encoding="utf-8"))
    for c in p["clipes"]:
        para_916(post / "quadros" / f"{c['id']}.png")
    refs = sorted({a for c in p["clipes"] for a in c["anexos"]})
    z = PROJ / "entregas" / f"Seu-Tiao_Anexos-Muse_{post.name}.zip"
    for q in (88, 80, 70, 60):
        with zipfile.ZipFile(z, "w", zipfile.ZIP_STORED) as f:
            for c in p["clipes"]:
                f.writestr(f"quadros-iniciais/{c['id']}.jpg", jpg(post / "quadros" / f"{c['id']}.png", q))
            for r in refs:
                f.writestr(f"referencias/{r}.jpg", jpg(PROJ / "persona" / "referencias" / f"{r}.png", q))
            f.writestr("PROMPT_MUSE.md", (post / "PROMPT_MUSE.md").read_text(encoding="utf-8").replace(".png", ".jpg"))
        if z.stat().st_size < LIMITE:
            break
    print(f"ok {z.relative_to(PROJ)} {z.stat().st_size / 1e6:.1f} MB (jpg q{q}, quadros 1080x1920)")


if __name__ == "__main__":
    main(sys.argv[1])
