// Lê todos os projetos em projetos/<nome>/projeto.json e cria uma composição por corte: "<nome>-<corte>".
// Transcrições: projetos/<nome>/<fonte>.palavras.json (gerado por scripts/transcrever.py).
import React from "react";
import { Composition } from "remotion";
import { Video, VideoProps, Corte, Palavra, duracao, FPS } from "./Video";

type Projeto = Omit<VideoProps, "pasta" | "palavras" | "jsons" | "corte"> & { cortes: Corte[] };
// @ts-ignore — require.context é do webpack (o bundler do Remotion)
const ctx = require.context("../projetos", true, /\.json$/);
const arquivos: Record<string, unknown> = {};
for (const k of ctx.keys() as string[]) arquivos[k.replace(/^\.\//, "")] = ctx(k);

const id = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9-]+/g, "-").replace(/^-|-$/g, "");

const composicoes: { id: string; props: VideoProps }[] = [];
for (const [arq, conteudo] of Object.entries(arquivos)) {
  const m = arq.match(/^([^/]+)\/projeto\.json$/);
  if (!m || m[1].startsWith("_")) continue;
  const pasta = m[1];
  const proj = conteudo as Projeto;
  const palavras: Record<string, Palavra[]> = {};
  for (const [v, nome] of Object.entries(proj.fontes)) {
    const t = arquivos[`${pasta}/${nome.replace(/\.[^.]+$/, "")}.palavras.json`];
    if (t) palavras[v] = t as Palavra[];
  }
  const jsons: Record<string, unknown> = {};
  for (const [a, c] of Object.entries(arquivos)) if (a.startsWith(`${pasta}/`)) jsons[a.slice(pasta.length + 1)] = c;
  const { cortes, ...resto } = proj;
  for (const corte of cortes) composicoes.push({ id: id(`${pasta}-${corte.nome}`), props: { ...resto, pasta, palavras, jsons, corte } });
}

export const Root: React.FC = () => (
  <>
    {composicoes.map((c) => (
      <Composition key={c.id} id={c.id} component={Video} durationInFrames={Math.max(1, duracao(c.props.corte.segs))} fps={FPS} width={1080} height={1920} defaultProps={c.props} />
    ))}
  </>
);
