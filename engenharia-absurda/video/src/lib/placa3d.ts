// Placa 3D dentro do mundo (referência 6): número/nome numa placa com moldura que CAI de cima com quique, fica, e sai
// voando para cima. O texto é uma textura de canvas na face; a moldura usa o material do mundo (passado por quem chama,
// para receber o sombreamento de dois tons e o contorno do InkPass).
import * as THREE from "three";

const texto = (linhas: string[], cor: string, fundo: string, w = 1024, h = 512) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = fundo; g.fillRect(0, 0, w, h);
  g.fillStyle = cor; g.textAlign = "center"; g.textBaseline = "middle";
  const tam = linhas.length > 1 ? h * 0.34 : h * 0.56;
  linhas.forEach((l, i) => {
    let px = i === 0 ? tam : tam * 0.62;
    g.font = `800 ${px}px Montserrat, sans-serif`;
    const larg = g.measureText(l).width;
    if (larg > w * 0.88) { px *= (w * 0.88) / larg; g.font = `800 ${px}px Montserrat, sans-serif`; }   // cabe na placa
    g.fillText(l, w / 2, linhas.length > 1 ? h * (0.36 + i * 0.36) : h / 2);
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};

export class Placa3D {
  grupo = new THREE.Group();
  constructor(linhas: string[], largura: number, altura: number, moldura: THREE.Material, cor = "#ffc21a", fundo = "#1f2a44", postes = true) {
    const prof = largura * 0.05, borda = largura * 0.04;
    const caixa = new THREE.Mesh(new THREE.BoxGeometry(largura + borda * 2, altura + borda * 2, prof), moldura);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(largura, altura), new THREE.MeshBasicMaterial({ map: texto(linhas, cor, fundo, 1024, Math.round(1024 * altura / largura)), toneMapped: false }));
    face.position.z = prof / 2 + 0.001 * largura;
    const poste = (x: number) => { const p = new THREE.Mesh(new THREE.BoxGeometry(borda, altura * 1.4, borda), moldura); p.position.set(x, -altura * 1.1, -prof * 0.2); return p; };
    this.grupo.add(caixa, face); if (postes) this.grupo.add(poste(-largura * 0.35), poste(largura * 0.35));
    this.grupo.visible = false;
  }

  /** cai (com quique) a partir de `entra` e sai voando em `sai`; `base` = posição final, `cai` = altura da queda */
  pose(t: number, entra: number, sai: number, base: THREE.Vector3, cai: number, olhar?: THREE.Vector3) {
    const g = this.grupo;
    g.visible = t >= entra - 0.02 && t < sai + 0.5;
    if (!g.visible) return;
    let y = 0, gira = 0;
    if (t < entra + 0.5) {                                   // queda + 2 quiques
      const u = (t - entra) / 0.5;
      y = u < 0.45 ? cai * (1 - (u / 0.45) ** 2) : u < 0.75 ? cai * 0.12 * Math.sin(Math.PI * (u - 0.45) / 0.3) : cai * 0.03 * Math.sin(Math.PI * (u - 0.75) / 0.25);
      gira = 0.06 * (1 - u);
    }
    if (t > sai) { const u = Math.min(1, (t - sai) / 0.45); y = cai * 1.6 * u * u; gira = -0.2 * u; }
    g.position.set(base.x, base.y + Math.max(0, y), base.z);
    if (olhar) g.lookAt(olhar.x, g.position.y, olhar.z);
    g.rotateZ(gira);
  }
}
