# Passo a passo: app na Meta para o Claude acessar o Instagram e o Facebook da Move Again 50+

Objetivo: deixar o Claude ler métricas (alcance, retenção, salvamentos, comentários), responder comentários e, quando você pedir,
publicar posts. Leva uns 15 minutos. **Nunca cole o token no chat**: no fim, o Claude abre um formulário seguro para salvar.

## 0. Antes (uma vez)
- O Instagram @ da marca precisa ser **conta profissional** (Empresa ou Criador) e estar **ligado à Página do Facebook**
  (Instagram → Configurações → Central de Contas, ou na Página: Configurações → Contas vinculadas → Instagram).
- Tenha um **Portfólio empresarial** (Business Manager) em business.facebook.com com a Página e o Instagram dentro.

## 1. Criar o app
1. Acesse **developers.facebook.com** → Meus apps → **Criar app**.
2. Caso de uso: **"Outro"** → tipo **"Empresa" (Business)**.
3. Nome: `Move Again 50+ Claude` · e-mail: o de suporte · Portfólio empresarial: o da marca → Criar.
4. No painel do app, em **Adicionar produtos**, adicione: **Facebook Login for Business** e **Instagram Graph API**
   (em versões novas aparece como "API do Instagram com login do Facebook").
5. Deixe o app em **modo de desenvolvimento**. Como você é administrador do app e dono da Página, não precisa de revisão da Meta.

## 2. Criar um Usuário do sistema (token que não expira)
1. business.facebook.com → Configurações do negócio → Usuários → **Usuários do sistema** → Adicionar.
   Nome: `claude-bot` · função: **Administrador**.
2. Clique em **Atribuir ativos**: marque a **Página** (controle total) e a **conta do Instagram** (controle total).
   Em **Apps**, adicione o app `Move Again 50+ Claude`.
3. Clique em **Gerar novo token** → escolha o app → validade **Nunca** → marque estas permissões:

| Permissão | Para quê |
|---|---|
| pages_show_list, pages_read_engagement, read_insights | ver a Página e as métricas |
| pages_manage_posts, pages_manage_engagement | publicar e responder na Página |
| instagram_basic, instagram_manage_insights | ver o perfil e as métricas do Instagram |
| instagram_manage_comments | ler e responder comentários |
| instagram_content_publish | publicar Reels e carrosséis |
| business_management | achar a Página e o Instagram dentro do portfólio |
| (depois, para anúncios) ads_read, ads_management | ler/criar campanhas |

4. Copie o token **só para a área de transferência** e guarde em lugar seguro. Não mande no chat.

## 3. Entregar o token ao Claude
Diga "token pronto". O Claude abre um formulário seguro para o host `graph.facebook.com`; você cola lá. O token fica salvo na
configuração do ambiente e é injetado nas chamadas; o Claude nunca vê o valor.

## Regras de uso
- Leitura de métricas e comentários: livre.
- **Publicar, responder comentário ou mexer em anúncio: só com a sua confirmação a cada vez.**
- Para revogar: Configurações do negócio → Usuários do sistema → claude-bot → Revogar tokens.

## Estado (24/12/2026)
- Portfólio empresarial "Move Again 50+" criado (e-mail supportmoveagain50@gmail.com).
- Página "Move Again 50+" criada · Page ID **1524808224049585** · categoria "Site de saúde e boa forma".
- App "Move Again Content Tool" criado · App ID **1681085076230899** · 9 permissões prontas para teste.
- Faltam: foto da Página (`marca/avatar-perfil.png`), idioma inglês, vínculo com o Instagram, token.
- 28/12/2026: User Token gerado com as 9 permissões (app 1681085076230899). Consulta da Página retornou só name/id → **Instagram ainda não vinculado à Página**. Próximo: vincular pelo app do Instagram (Central de Contas → Editar perfil → Página) e gerar o token de novo marcando o Instagram.
