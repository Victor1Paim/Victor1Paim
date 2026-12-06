// Energia de quadro (bíblia: montagem.md "Energia de quadro", referência 6): um golpe visual a cada ~1 s.
// Aplica, DEPOIS do lookAt/fov do plano: câmera de mão leve sempre ligada + golpes (punch-in, whip, tremor) e
// cortes de 1–2 quadros para um detalhe. A mesma lista de golpes (public/<video>/golpes.json) gera os whooshes da
// mixagem, então som e imagem batem juntos.
import * as THREE from "three";

export type Golpe = { t: number; tipo: "punch" | "whip" | "tremor"; k?: number; dir?: 1 | -1 };
export type Corte = { t: number; dur: number; pos: [number, number, number]; look: [number, number, number]; fov: number };

const suave = (x: number) => x * x * (3 - 2 * x);

/** câmera de mão + golpes. `escala` < 1 nos planos muito abertos ou sérios. Retorna o multiplicador de FOV aplicado. */
export function aplicarRitmo(cam: THREE.PerspectiveCamera, t: number, golpes: Golpe[], escala = 1) {
  const f = Math.floor(t * 30);
  let yaw = 0.0032 * escala * (Math.sin(t * 1.31) + 0.5 * Math.sin(t * 2.93 + 1.1));
  let pitch = 0.0026 * escala * (Math.sin(t * 1.07 + 2.0) + 0.5 * Math.sin(t * 3.41));
  let roll = 0.0024 * escala * Math.sin(t * 1.73 + 0.4);
  let fovK = 1;
  for (const g of golpes) {
    const dt = t - g.t, k = (g.k ?? 1) * escala;
    if (dt < 0 || dt > 0.6) continue;
    if (g.tipo === "punch") {                                   // entra em 3 quadros, volta em ~12
      const a = dt < 0.1 ? suave(dt / 0.1) : 1 - suave(Math.min(1, (dt - 0.1) / 0.4));
      fovK *= 1 - 0.16 * k * a;
    } else if (g.tipo === "whip") {                             // chicote lateral com volta e leve sobra
      const a = dt < 0.08 ? suave(dt / 0.08) : Math.max(0, 1 - (dt - 0.08) / 0.3) * Math.cos((dt - 0.08) * 9);
      yaw += (g.dir ?? 1) * 0.11 * k * a;
      roll += (g.dir ?? 1) * 0.02 * k * a;
    } else if (g.tipo === "tremor" && dt < 0.25) {             // troca de sinal a cada quadro e some
      const a = (1 - dt / 0.25) * (f % 2 ? 1 : -1);
      pitch += 0.012 * k * a; yaw += 0.008 * k * a;
    }
  }
  cam.rotateY(yaw); cam.rotateX(pitch); cam.rotateZ(roll);
  cam.fov *= fovK;
  return fovK;
}

/** corte de 1–2 quadros para um detalhe: devolve a câmera do corte se `t` cair dentro de um */
export const corteEm = (t: number, cortes: Corte[]) => cortes.find((c) => t >= c.t && t < c.t + c.dur);

/** gera golpes a partir das palavras-chave (tempos em s): alterna punch e whip, sem dois a menos de `min` s */
export function golpesDe(tempos: number[], min = 0.8): Golpe[] {
  const out: Golpe[] = [];
  let ult = -9, i = 0;
  for (const t of [...tempos].sort((a, b) => a - b)) {
    if (t - ult < min) continue;
    out.push({ t: t - 0.05, tipo: i % 3 === 2 ? "whip" : "punch", dir: i % 2 ? 1 : -1 });
    ult = t; i++;
  }
  return out;
}
