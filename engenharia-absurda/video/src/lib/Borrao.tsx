// Desfoque direcional (só horizontal ou só vertical) para o whip pan: envolve a cena num filtro SVG.
import React from "react";

export const Borrao: React.FC<{ px: number; eixo?: "x" | "y"; id?: string; children: React.ReactNode }> = ({ px, eixo = "x", id = "borrao", children }) => {
  if (px < 0.5) return <>{children}</>;
  const d = eixo === "x" ? `${px / 2} 0` : `0 ${px / 2}`;
  return (
    <>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={id} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={d} edgeMode="duplicate" /></filter>
      </svg>
      <div style={{ position: "absolute", inset: 0, filter: `url(#${id})` }}>{children}</div>
    </>
  );
};
