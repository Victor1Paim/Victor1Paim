#!/usr/bin/env python3
"""Gera o Kit grátis CONFEF (Edital Decifrado) em PDF. Uso: python3 gerar_kit.py  -> kit-confef.pdf
Fontes: Edital nº 01/2026 CONFEF/Quadrix; provas e gabaritos definitivos Quadrix 2024 (CREF19/AL e CRC-RR, Assistente Administrativo)."""
import html, os
from playwright.sync_api import sync_playwright

AQUI = os.path.dirname(os.path.abspath(__file__))
E = html.escape

CREF = "Quadrix · CREF19/AL · Assistente Administrativo · 2024"
CRC = "Quadrix · CRC-RR · Assistente Administrativo · 2024"

TEXTO_CREF = ("Trecho do texto da prova (G1, adaptado): “A precariedade de materiais e infraestrutura esportiva nas escolas é o principal "
  "empecilho para a oferta adequada de aulas de educação física do ensino fundamental, segundo a opinião de quase dois terços dos "
  "professores e diretores de escolas do País. Para contornar o problema, um terço deles (32%) leva seu próprio equipamento de casa "
  "para a escola. [...] Foram ouvidos 7.500 professores e diretores de quase 1.500 escolas de todo o País e, segundo o instituto, as "
  "respostas foram ponderadas para representar o universo brasileiro de docentes dessa disciplina. A Lei de Diretrizes e Bases (LDB) "
  "determina que “a educação física, integrada à proposta pedagógica da escola, é componente curricular obrigatório da educação básica”. "
  "Só não precisam participar das aulas os estudantes com mais de 30 anos ou que trabalhem, tenham filhos ou estejam prestando serviço "
  "militar inicial. Segundo Heloisa Morel, diretora executiva do Instituto Península, a pesquisa permite identificar uma relação entre as "
  "atividades esportivas nas escolas e a aprendizagem dos alunos. [...] Segundo os dados do Censo Escolar de 2019, a Capital tem 2.980 "
  "escolas de ensino fundamental e 447 delas não tem quadras esportivas.”")

TEXTO_PASS = ("Ao analisar as cores dos 19 passarinhos que viu voando no acampamento, Paula percebeu que eles apenas possuíam as cores "
  "amarela, vermelha e roxa. Entre eles, 10 tinham a cor amarela, 9 tinham a cor vermelha e 12 tinham a cor roxa. O número de passarinhos "
  "que tinham apenas as cores vermelha e roxa era igual ao número de passarinhos que tinham apenas as cores vermelha e amarela. Já o número "
  "de passarinhos que tinham apenas as cores amarela e roxa era o dobro do número de passarinhos que tinham apenas as cores vermelha e "
  "amarela. Além disso, 4 passarinhos tinham as 3 cores.")
TEXTO_CAB = ("Os professores Gael e Laura decidiram que vão escolher aleatoriamente uma cor para pintar uma mecha em seus cabelos [...]. "
  "As opções são verde, vermelho, amarelo, azul ou roxo.")
TEXTO_PROP = ("Admitindo-se que as proposições “André não é engenheiro ou Bárbara é inteligente” e “Se Carolina não é loira, então André é "
  "engenheiro” são verdadeiras, julgue os itens a seguir.")

# (bloco, contexto, fonte, [(nº, item, gabarito, comentário)])
BLOCOS = [
 ("Língua Portuguesa — interpretação e gramática", TEXTO_CREF, CREF, [
  (1, "O tipo textual predominante é o narrativo.", "E", "É texto jornalístico informativo/expositivo: apresenta dados de pesquisa, não conta uma história com personagens e sequência de ações."),
  (2, "Em “A precariedade de materiais e infraestrutura esportiva nas escolas”, a conjunção “e” coordena “precariedade” e “infraestrutura”.", "E", "O “e” liga “materiais” e “infraestrutura” (precariedade DE materiais E [de] infraestrutura)."),
  (3, "O vocábulo “segundo” (linha 4) é uma preposição.", "C", "“Segundo a opinião de…” = conforme a opinião de. Aqui “segundo” é preposição acidental com valor de conformidade."),
  (4, "A oração “Para contornar o problema” funciona como um adjunto adverbial de finalidade.", "C", "Oração reduzida de infinitivo introduzida por “para”, indicando finalidade."),
  (5, "Em “Foram ouvidos 7.500 professores e diretores…”, os núcleos do sujeito estão pospostos ao verbo que concorda com eles.", "C", "Voz passiva: o sujeito (professores e diretores) vem depois do verbo, e “foram ouvidos” concorda com ele no plural."),
  (6, "O pronome demonstrativo “dessa” (linha 13) atua como elemento catafórico.", "E", "“Dessa disciplina” retoma a educação física, já citada. Retomar é anáfora; catáfora aponta para o que ainda vem."),
  (7, "O pronome “que” (linha 18) atua como sujeito na oração em que se insere.", "C", "“os estudantes [...] que trabalhem”: o relativo “que” = os estudantes, sujeito de “trabalhem”."),
  (8, "O termo “diretora executiva do Instituto Península” é um adjunto adnominal.", "E", "É aposto explicativo de “Heloisa Morel”, separado por vírgulas."),
  (9, "No sexto parágrafo, o uso das aspas não se justifica.", "E", "As aspas marcam a citação literal do objetivo do evento. Uso justificado."),
  (10, "Em “447 delas não tem quadras esportivas”, a forma verbal não concorda com o sujeito.", "C", "Sujeito no plural (447 delas) pede “têm”, com acento. O texto trouxe “tem”, no singular."),
 ]),
 ("Redação oficial (Manual da Presidência)", "Quanto ao Manual de Redação da Presidência da República, julgue os itens a respeito da redação oficial.", CREF, [
  (16, "No caso da redação oficial, quem comunica é sempre o serviço público.", "C", "O Manual diz que quem comunica é sempre o serviço público, o que fundamenta a impessoalidade."),
  (17, "O nível de linguagem esperado nos expedientes oficiais está relacionado à finalidade de informar com clareza e objetividade.", "C", "Clareza, objetividade e formalidade servem à finalidade de comunicar sem ambiguidade."),
  (18, "A redação oficial é a maneira pela qual o poder público se dirige, publicamente, ao povo.", "E", "Pelo Manual, redação oficial é a maneira pela qual o poder público redige comunicações oficiais e atos normativos, não um discurso dirigido “ao povo”."),
  (19, "A redação oficial caracteriza-se pela impessoalidade, o que leva a não se empregar a norma padrão da língua.", "E", "Pelo contrário: impessoalidade e norma padrão andam juntas."),
  (20, "Na busca por objetividade, importa diferenciar a ideia principal das ideias secundárias.", "C", "Objetividade = ir direto ao ponto, separando o essencial do acessório."),
 ]),
 ("Noções de Informática", "Considerando aplicativos, o Windows 11, redes, o Firefox, arquivos e pastas e segurança da informação, julgue os itens.", CREF, [
  (21, "Os navegadores web são aplicativos essenciais para que os usuários de PC possam acessar a Internet, realizar pesquisas e utilizar serviços on-line.", "C", "Definição correta de navegador."),
  (22, "O WhatsApp Web [...] tem uma única desvantagem, que é não permitir o compartilhamento de mídia.", "E", "O WhatsApp Web envia fotos, vídeos e documentos. Desconfie de “única” e de restrições absolutas."),
  (23, "Os widgets são um recurso do Windows 11 que apresentam conteúdo dinâmico das aplicações e dos serviços favoritos do usuário.", "C", "O painel de widgets mostra clima, notícias, agenda etc."),
  (24, "Diferentemente do Windows 10, o Windows 11 não permite que o usuário utilize a caneta para escrever em um campo digitável.", "E", "O Windows 11 tem entrada por caneta/tinta digital."),
  (25, "Por meio das redes de computadores, o usuário pode obter informações remotas de interesse pessoal, como informações bancárias, notícias e compras on-line.", "C", "Uso típico de redes."),
  (26, "No Firefox, o DNS sobre HTTPS melhora a privacidade ao ocultar consultas de nome de domínio de quem esteja espionando em wi-fi públicos, no provedor ou na rede local.", "C", "O DoH criptografa as consultas DNS."),
  (27, "As extensões de arquivos são prefixos que designam seu formato e seu tamanho. Arquivos .bat possuem tamanho máximo de 128 KB.", "E", "Extensão é SUFIXO e indica o tipo/formato, não o tamanho."),
  (28, "Uma boa prática para gerenciar pastas é organizá-las de forma lógica, com nomes descritivos (Trabalho, Pessoal, Projetos).", "C", "Boa prática de organização."),
  (29, "Um antivírus detecta e remove vírus, mas não é capaz de remover worms e trojans.", "E", "Antivírus atuais tratam vários tipos de malware, inclusive worms e trojans."),
  (30, "O antispyware [...] por ser um aplicativo robusto, não necessita ser atualizado.", "E", "Toda ferramenta de segurança precisa de atualização para reconhecer ameaças novas."),
 ]),
 ("Raciocínio Lógico — conjuntos", TEXTO_PASS, CRC, [
  (21, "A quantidade de passarinhos que tinha apenas a cor amarela era igual ao dobro dos que tinham apenas a cor vermelha.", "E", "Chame de x os “só vermelho e amarelo”. Então “só vermelho e roxo” = x e “só amarelo e roxo” = 2x. Somando: 10+9+12 = 31 = (só uma cor) + 2·(4x) + 3·4, e 19 = (só uma cor) + 4x + 4. Daí x = 1. Só amarelo = 10−1−2−4 = 3; só vermelho = 9−1−1−4 = 3. 3 não é o dobro de 3."),
  (22, "O número de passarinhos que tinham apenas a cor roxa é um número primo.", "C", "Só roxo = 12 − 1 − 2 − 4 = 5, que é primo."),
  (23, "Entre esses passarinhos, 8 tinham, pelo menos, duas cores.", "C", "Exatamente duas: 1+1+2 = 4. Três cores: 4. Total = 8."),
 ]),
 ("Raciocínio Lógico — probabilidade", TEXTO_CAB, CRC, [
  (24, "A probabilidade de, pelo menos, um dos dois pintar o cabelo de verde é de 32%.", "E", "Use o complementar: P(nenhum verde) = 4/5 · 4/5 = 16/25. Logo P(pelo menos um) = 9/25 = 36%."),
  (25, "A probabilidade de Gael e Laura pintarem o cabelo da mesma cor é de 20%.", "C", "Qualquer cor para Gael; Laura precisa acertar a mesma: 1/5 = 20%."),
  (26, "Se as cores forem diferentes, a probabilidade de que pelo menos uma seja vermelha é de 40%.", "C", "Pares ordenados com cores diferentes: 5·4 = 20. Com vermelho: 4 (Gael) + 4 (Laura) = 8. 8/20 = 40%."),
 ]),
 ("Raciocínio Lógico — proposições", TEXTO_PROP, CRC, [
  (27, "“André não é engenheiro ou Bárbara é inteligente” e “Se André é engenheiro, então Bárbara é inteligente” são equivalentes.", "C", "Equivalência clássica: P → Q ≡ ~P ∨ Q."),
  (28, "Se “Carolina não é loira” for verdadeira, então “Bárbara é inteligente” é falsa.", "E", "Pela condicional, André é engenheiro. Aí, na disjunção, “André não é engenheiro” é falsa, então “Bárbara é inteligente” TEM de ser verdadeira."),
  (29, "Se “André é engenheiro” e “Carolina é loira” forem verdadeiras, “Ou André é engenheiro ou Carolina é loira” é verdadeira.", "E", "“Ou… ou…” é disjunção exclusiva: com as duas partes verdadeiras, ela é falsa."),
  (30, "A negação de “Se Carolina não é loira, então André é engenheiro” é “Se André não é engenheiro, então Carolina é loira”.", "E", "Negação de P → Q é “P e não Q”: “Carolina não é loira E André não é engenheiro”. A frase do item é a contrapositiva (equivalente, não negação)."),
 ]),
]

SEMANAS = [
 ("21/12 – 27/12", "Leitura do edital + Português: classes de palavras e concordância", "RLM: porcentagem e regra de três", "Informática: Windows 11 (arquivos, pastas, atalhos)"),
 ("28/12 – 03/01", "Português: regência e crase", "RLM: proposições e conectivos", "Informática: Word e Excel básicos"),
 ("04/01 – 10/01", "Português: pontuação e colocação pronominal", "RLM: equivalências e negações", "Informática: Internet, navegadores e e-mail"),
 ("11/01 – 17/01", "Fim das inscrições (11/01) · Português: interpretação de texto", "RLM: conjuntos (diagramas)", "Informática: segurança (vírus, antivírus, backup)"),
 ("18/01 – 24/01", "Português: redação oficial (Manual da Presidência)", "RLM: contagem e probabilidade", "Complementares: Legislação e ética (leitura do conteúdo do edital)"),
 ("25/01 – 31/01", "Português: semântica e reescrita", "RLM: juros simples e compostos", "Complementares: continuação + questões"),
 ("01/02 – 07/02", "Específicos: bloco 1 (conforme conteúdo do edital)", "Revisão de Português com questões Quadrix", "Discursiva: 1 redação de Atualidades"),
 ("08/02 – 14/02", "Específicos: bloco 2", "Revisão de RLM com questões Quadrix", "Discursiva: 1 redação de Atualidades"),
 ("15/02 – 21/02", "Específicos: bloco 3", "Revisão de Informática com questões", "Simulado 1 (120 itens, 4 h)"),
 ("22/02 – 28/02", "Correção do simulado + pontos fracos", "Revisão dos resumos", "Simulado 2 + 1 redação"),
 ("01/03 – 07/03", "Revisão leve, sono e logística", "Conferir local de prova", "PROVA: 07/03 (data provável do edital)"),
]

def qhtml(bloco):
    titulo, ctx, fonte, itens = bloco
    out = [f'<div class="bloco"><h3>{E(titulo)}</h3><p class="fonte">{E(fonte)}</p><p class="ctx">{E(ctx)}</p>']
    for n, item, gab, com in itens:
        out.append(f'<div class="q"><p><b>Item {n}.</b> {E(item)}</p>'
                   f'<p class="gab">Gabarito definitivo: <b>{"CERTO" if gab=="C" else "ERRADO"}</b></p>'
                   f'<p class="com">💡 {E(com)}</p></div>')
    out.append("</div>")
    return "\n".join(out)

CSS = """
@page{size:A4;margin:0}
*{box-sizing:border-box}
body{margin:0;font-family:'Inter',Arial,sans-serif;color:#1b1b1b;font-size:11.5pt;line-height:1.5}
.pg{width:210mm;min-height:297mm;padding:18mm 18mm 16mm;page-break-after:always;position:relative}
.capa{background:#0b0b0b;color:#f3e6c4;display:flex;flex-direction:column;justify-content:space-between;padding:26mm 20mm}
.capa .marca{letter-spacing:.35em;font-size:10pt;color:#c9a24a}
.capa h1{font-family:'Playfair Display',Georgia,serif;font-size:44pt;line-height:1.05;margin:0;color:#fff}
.capa h1 span{color:#d4af37}
.capa .sub{font-size:14pt;color:#e8d8a8;max-width:150mm}
.capa .linha{height:2px;background:linear-gradient(90deg,#d4af37,transparent);margin:8mm 0}
.capa ul{list-style:none;padding:0;font-size:12pt;line-height:2}
.capa li:before{content:"◆ ";color:#d4af37}
.aviso{font-size:8.5pt;color:#a89a7a}
h2{font-family:'Playfair Display',Georgia,serif;font-size:22pt;margin:0 0 2mm;color:#0b0b0b}
h2 small{display:block;font-family:Inter,Arial;font-size:9pt;letter-spacing:.3em;color:#b08d2e;text-transform:uppercase}
.ouro{height:3px;width:28mm;background:#d4af37;margin:0 0 6mm}
h3{font-size:13pt;margin:6mm 0 1mm;color:#0b0b0b;border-left:4px solid #d4af37;padding-left:3mm}
table{width:100%;border-collapse:collapse;font-size:10pt}
th{background:#0b0b0b;color:#f3e6c4;text-align:left;padding:2.2mm}
td{border-bottom:1px solid #e6dcc3;padding:2.2mm;vertical-align:top}
tr:nth-child(even) td{background:#faf6ea}
.box{background:#faf6ea;border:1px solid #e6dcc3;border-radius:3mm;padding:4mm 5mm;margin:3mm 0}
.fonte{font-size:9pt;color:#8a6d1f;margin:0 0 1mm;font-weight:600}
.ctx{font-size:9.5pt;color:#444;background:#f6f6f6;padding:3mm;border-radius:2mm}
.q{margin:3mm 0;padding:0 0 2mm;border-bottom:1px dashed #ddd;page-break-inside:avoid}
.q p{margin:.6mm 0}
.gab{font-size:10pt;color:#0b0b0b}
.com{font-size:10pt;color:#333}
.bloco{page-break-inside:auto}
.rodape{position:absolute;bottom:8mm;left:18mm;right:18mm;font-size:8pt;color:#999;display:flex;justify-content:space-between}
.plano{font-size:9pt}.plano td{padding:1.6mm}
.check li{list-style:none;margin:1.5mm 0}
.check li:before{content:"☐ ";color:#b08d2e;font-size:12pt}
.cta{background:#0b0b0b;color:#f3e6c4;border-radius:3mm;padding:6mm;margin-top:6mm}
.cta b{color:#d4af37}
"""

def rod(n): return f'<div class="rodape"><span>Edital Decifrado · @editaldecifrado_</span><span>Material independente · não oficial</span></div>'

def pagina_html():
    s = []
    s.append("""<section class="pg capa"><div><div class="marca">EDITAL DECIFRADO</div><div class="linha"></div>
<h1>Kit grátis<br><span>CONFEF 2026</span></h1><p class="sub">Assistente Administrativo · nível médio · Brasília</p>
<ul><li>Mapa do edital em 1 página</li><li>Plano de estudos de 11 semanas até a prova</li><li>35 itens reais da Quadrix comentados</li>
<li>Resumos de 1 página: Português, RLM e Informática</li><li>Checklist da discursiva</li></ul></div>
<p class="aviso">Material independente de estudo. Não é material oficial do CONFEF nem do Instituto Quadrix. Datas e vagas tiradas do Edital nº 01/2026;
confira sempre o edital e as retificações no site da banca.</p></section>""")
    # mapa
    s.append(f"""<section class="pg"><h2><small>Parte 1</small>Mapa do edital</h2><div class="ouro"></div>
<p class="fonte">Fonte: Edital nº 01/2026 CONFEF · Instituto Quadrix (01/12/2026)</p>
<table><tr><th>O quê</th><th>Detalhe</th></tr>
<tr><td>Inscrições</td><td>02/12/2026 a 11/01/2027, no site do Instituto Quadrix</td></tr>
<tr><td>Taxa</td><td>R$ 60 (nível médio) · R$ 70 (nível superior)</td></tr>
<tr><td>Prova</td><td>Objetiva + discursiva em 07/03/2027 (data provável, Anexo I) · 4 horas · Assistente Administrativo faz à tarde</td></tr>
<tr><td>Lotação / jornada</td><td>Brasília · 40 h semanais</td></tr></table>
<h3>Cargos de nível médio</h3>
<table><tr><th>Cargo</th><th>Vagas</th><th>Remuneração</th></tr>
<tr><td>Assistente Administrativo</td><td>10 + 90 cadastro reserva</td><td>R$ 4.240 + benefícios</td></tr>
<tr><td>Técnico de TI</td><td>1 + 49 CR</td><td>R$ 5.615</td></tr>
<tr><td>Técnico em Finanças</td><td>1 + 49 CR</td><td>R$ 5.615</td></tr></table>
<h3>Como é a prova objetiva</h3>
<table><tr><th>Bloco</th><th>Itens</th><th>O que entra</th></tr>
<tr><td>Conhecimentos básicos</td><td>40</td><td>Língua Portuguesa · Raciocínio Lógico e Matemática · Noções de Informática (Língua Inglesa só para TI)</td></tr>
<tr><td>Conhecimentos complementares</td><td>30</td><td>Legislação e ética na Administração Pública e demais tópicos do edital</td></tr>
<tr><td>Conhecimentos específicos</td><td>50</td><td>Conteúdo próprio do cargo (ver anexo do edital)</td></tr>
<tr><td>Discursiva</td><td>—</td><td>Atualidades (nível médio)</td></tr></table>
<div class="box"><b>Atenção ao estilo Quadrix:</b> itens de CERTO ou ERRADO. Pela regra usada nas provas de conselhos da banca, cada item errado
anula um certo. Deixar em branco não desconta. Confira no seu edital a regra exata de pontuação.</div>{rod(2)}</section>""")
    # plano
    linhas = "".join(f"<tr><td style=\"white-space:nowrap\"><b>Sem. {i+1}</b><br>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>" for i,(a,b,c,d) in enumerate(SEMANAS))
    s.append(f"""<section class="pg"><h2><small>Parte 2</small>Plano de 11 semanas</h2><div class="ouro"></div>
<p>Ritmo sugerido: 2 h por dia em dias úteis e 4 h no sábado. Domingo é para revisar o que errou na semana.</p>
<table class='plano'><tr><th>Semana</th><th>Foco 1</th><th>Foco 2</th><th>Foco 3</th></tr>{linhas}</table>
<div class="box">Toda semana: 30 itens Quadrix do que estudou, um caderno de erros e revisão no domingo.</div>{rod(3)}</section>""")
    # questões
    s.append('<section class="pg"><h2><small>Parte 3</small>35 itens reais da Quadrix, comentados</h2><div class="ouro"></div>'
             '<p>Itens de provas de Assistente Administrativo da Quadrix em conselhos profissionais (2024), com o <b>gabarito definitivo</b> da banca. '
             'Tente responder antes de ler o comentário.</p>' + "".join(qhtml(b) for b in BLOCOS) + '</section>')
    # resumos
    s.append(f"""<section class="pg"><h2><small>Parte 4</small>Resumos de 1 página</h2><div class="ouro"></div>
<h3>Português que a Quadrix adora</h3><ul>
<li><b>Crase</b> = preposição “a” + artigo “a”. Use o truque: troque por palavra masculina; virou “ao”? Tem crase. Nunca antes de verbo, de palavra masculina ou de “a” no singular diante de palavra no plural.</li>
<li><b>Concordância:</b> sujeito posposto continua mandando no verbo (“Foram ouvidos 7.500 professores”). “Têm” (plural) × “tem” (singular).</li>
<li><b>Anáfora × catáfora:</b> retoma o que já veio = anáfora (esse/essa); antecipa o que vem = catáfora (este/esta, dois-pontos).</li>
<li><b>Aposto × adjunto adnominal:</b> entre vírgulas, explicando o nome = aposto.</li>
<li><b>Pontuação:</b> não separe sujeito do verbo com vírgula; adjunto adverbial deslocado pode ter vírgula.</li>
<li><b>Redação oficial:</b> impessoalidade, norma padrão, clareza, concisão, formalidade. Quem comunica é sempre o serviço público.</li></ul>
<h3>Raciocínio Lógico e Matemática</h3><ul>
<li><b>Porcentagem:</b> aumento de 20% = ×1,2; desconto de 20% = ×0,8. Aumentos seguidos se multiplicam.</li>
<li><b>Regra de três:</b> confira se as grandezas são diretas ou inversas antes de montar.</li>
<li><b>Juros:</b> simples J = C·i·t; compostos M = C·(1+i)<sup>t</sup>.</li>
<li><b>Conjuntos:</b> comece pela interseção de todos e vá para fora.</li>
<li><b>Probabilidade:</b> “pelo menos um” → use 1 − P(nenhum).</li>
<li><b>Lógica:</b> P → Q ≡ ~Q → ~P ≡ ~P ∨ Q. Negação de P → Q = P ∧ ~Q. “Ou… ou…” é exclusivo.</li></ul>
<h3>Noções de Informática</h3><ul>
<li><b>Windows 11:</b> widgets, área de trabalho virtual, Explorador de Arquivos; Win+E abre o Explorador, Win+D mostra a área de trabalho.</li>
<li><b>Arquivos:</b> extensão é sufixo que indica o tipo (.docx, .xlsx, .pdf, .bat) e não o tamanho.</li>
<li><b>Nuvem:</b> OneDrive/Google Drive sincronizam arquivos entre dispositivos.</li>
<li><b>Segurança:</b> vírus precisa de hospedeiro; worm se espalha sozinho; trojan se disfarça; spyware espiona; ransomware sequestra dados. Antivírus precisa de atualização.</li>
<li><b>Navegadores:</b> aba anônima não deixa histórico no computador, mas não esconde você do provedor.</li></ul>
<div class="box">Palavras como “sempre”, “nunca”, “único” e “apenas” costumam marcar itens errados na Quadrix. Leia com atenção, mas não marque no automático.</div>{rod(8)}</section>""")
    # checklist + cta
    s.append(f"""<section class="pg"><h2><small>Parte 5</small>Checklist da discursiva</h2><div class="ouro"></div>
<p>A discursiva do nível médio é de Atualidades. Antes de entregar, confira:</p><ul class="check">
<li>Respondi exatamente o que o comando pediu, em todos os tópicos.</li>
<li>Introdução apresenta o tema e a minha posição em 2 ou 3 linhas.</li>
<li>Cada parágrafo de desenvolvimento traz 1 ideia com argumento e exemplo.</li>
<li>Conclusão retoma a ideia e propõe um caminho.</li>
<li>Respeitei o limite de linhas do caderno (veja no edital) e não deixei rasuras.</li>
<li>Sem gíria, sem 1ª pessoa exagerada, sem “eu acho”.</li>
<li>Revisei crase, concordância e vírgula entre sujeito e verbo.</li>
<li>Letra legível e margem respeitada.</li></ul>
<h3>Temas para treinar</h3><p>Saúde pública e vacinação · atividade física e qualidade de vida · tecnologia e inteligência artificial no trabalho ·
segurança pública · meio ambiente e clima · educação.</p>
<div class="cta">Quer o material completo para Assistente Administrativo, com resumos de todo o conteúdo básico e complementar e mais questões comentadas?
Procure o <b>Pacote CONFEF</b> do <b>Edital Decifrado</b> no link da bio do <b>@editaldecifrado_</b>.<br><br>
E segue o perfil: todo dia tem aula curta com questão que cai.</div>{rod(9)}</section>""")
    return f"<!doctype html><html lang='pt-BR'><head><meta charset='utf-8'><link href='https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Playfair+Display:wght@700&display=swap' rel='stylesheet'><style>{CSS}</style></head><body>{''.join(s)}</body></html>"

if __name__ == "__main__":
    h = pagina_html()
    open(os.path.join(AQUI, "kit-confef.html"), "w").write(h)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium')
        pg = b.new_page(); pg.set_content(h, wait_until="networkidle")
        pg.pdf(path=os.path.join(AQUI, "kit-confef.pdf"), format="A4", print_background=True)
        b.close()
    print("ok")
