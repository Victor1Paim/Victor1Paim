// Webhook do Instagram (@eagle.english.br) — responde NA HORA, das 8h às 22h (Brasília):
//  - resposta digitada a story ou direct com palavra-chave → direct com o link do teste
//  - comentário "APRENDER" → direct (resposta privada) + resposta pública "te mandei no direct"
// Fora do horário não responde: os robôs dos avisos (8h50/11h50/17h50) pegam o que ficou.
// Variáveis no Vercel: IG_VERIFY_TOKEN, META_APP_SECRET, META_PAGE_TOKEN.
const crypto = require("crypto");

const IG = "17841427307076698";
const PAGINA = "1468837552975125";
const API = "https://graph.facebook.com/v21.0";
const link = (c) => `https://eagle-viagem.vercel.app/?utm_source=instagram&utm_medium=dm&utm_campaign=${c}`;
const DM_STORY = [
  "Oi! 🦅 Valeu por responder o story! Quer descobrir onde você trava no inglês? Faz esse teste de 1 minuto, é rapidinho 👇\n",
  "Oi! 🦅 Que bom te ver por aqui! Fiz um teste de 1 minuto que mostra onde você trava no inglês e o jeito mais fácil de destravar 👇\n",
];
const DM_APRENDER = "Oi! 🦅 Que bom que você quer aprender! Faz esse teste rápido de 1 minuto e descobre onde você trava no inglês e o jeito mais fácil pra destravar, sem decoreba e sem mensalidade 👇\n";
const PUBLICAS = [
  "Te mandei no direct a solução pra destravar seu inglês 📩🦅",
  "Acabei de te enviar no direct o caminho pra destravar o inglês! Corre lá 📩",
  "Mandei no seu direct! 📩 Lá tem o jeito mais fácil pra destravar seu inglês 🇺🇸",
  "Bora destravar esse inglês! 💪 Te enviei tudo no direct 📩",
  "Enviado! 📩 Dá uma olhada no direct, tem a solução pra você destravar 🦅",
];
const PALAVRAS = ["quero", "aprender", "teste", "link", "como funciona", "curso", "eu quero"];
const sorteio = (a) => a[Math.floor(Math.random() * a.length)];

function norm(t) {
  return (t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
}
function ehAprender(t) {
  const s = norm(t).replace(/[^a-z]/g, "");
  return s.length > 0 && s.length <= 20 && s.includes("aprend");
}
function horarioOk() {
  const h = (new Date().getUTCHours() + 24 - 3) % 24;
  return h >= 8 && h < 22;
}
async function post(caminho, params) {
  const corpo = new URLSearchParams({ ...params, access_token: process.env.META_PAGE_TOKEN });
  const r = await fetch(`${API}/${caminho}`, { method: "POST", body: corpo });
  const j = await r.json().catch(() => ({}));
  if (j.error) console.log("erro", caminho, j.error.message);
  return j;
}
function lerCorpo(req) {
  return new Promise((ok, falha) => {
    const partes = [];
    req.on("data", (c) => partes.push(c));
    req.on("end", () => ok(Buffer.concat(partes)));
    req.on("error", falha);
  });
}
function assinaturaOk(bruto, cab) {
  const segredo = process.env.META_APP_SECRET;
  if (!segredo || !cab) return false;
  const esperado = "sha256=" + crypto.createHmac("sha256", segredo).update(bruto).digest("hex");
  return cab.length === esperado.length && crypto.timingSafeEqual(Buffer.from(cab), Buffer.from(esperado));
}

async function tratarMensagem(ev) {
  const m = ev.message;
  if (!m || m.is_echo || !ev.sender || ev.sender.id === IG) return;
  const story = m.reply_to && m.reply_to.story;
  const palavra = PALAVRAS.some((p) => norm(m.text).includes(p));
  if (!story && !palavra) return;   // conversa comum: fica para o humano responder
  const texto = story ? sorteio(DM_STORY) + link("story") : DM_APRENDER + link("dm");
  await post(`${PAGINA}/messages`, {
    recipient: JSON.stringify({ id: ev.sender.id }),
    message: JSON.stringify({ text: texto }),
    messaging_type: "RESPONSE",
  });
}

async function tratarComentario(v) {
  if (!v || !v.id || (v.from && v.from.username === "eagle.english.br") || !ehAprender(v.text)) return;
  const dm = await post(`${IG}/messages`, {
    recipient: JSON.stringify({ comment_id: v.id }),
    message: JSON.stringify({ text: DM_APRENDER + link("aprender") }),
  });
  if (dm.error) return;   // sem direct não diz em público que mandou
  await post(`${v.id}/replies`, { message: sorteio(PUBLICAS) });
}

module.exports = async (req, res) => {
  if (req.method === "GET") {
    const q = req.query || {};
    if (q["hub.mode"] === "subscribe" && q["hub.verify_token"] && q["hub.verify_token"] === process.env.IG_VERIFY_TOKEN) {
      return res.status(200).send(q["hub.challenge"]);
    }
    return res.status(403).send("forbidden");
  }
  if (req.method !== "POST") return res.status(405).send("method not allowed");
  const bruto = await lerCorpo(req);
  if (!assinaturaOk(bruto, req.headers["x-hub-signature-256"])) return res.status(401).send("bad signature");
  let corpo;
  try { corpo = JSON.parse(bruto.toString("utf8")); } catch { return res.status(400).send("bad json"); }
  if (horarioOk()) {
    for (const e of corpo.entry || []) {
      for (const ev of e.messaging || []) await tratarMensagem(ev).catch((x) => console.log(x));
      for (const ch of e.changes || []) if (ch.field === "comments") await tratarComentario(ch.value).catch((x) => console.log(x));
    }
  }
  return res.status(200).send("ok");
};

module.exports.config = { api: { bodyParser: false } };
