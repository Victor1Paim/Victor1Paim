# Render na nuvem (Remotion Lambda na AWS)

Divide o vídeo em dezenas de pedaços renderizados ao mesmo tempo. Um vídeo de ~65 s que leva ~3 h aqui sai em
poucos minutos. Custo estimado: ~US$ 0,40 por render (o nível gratuito da AWS cobre os primeiros meses).

Arquivos desta pasta: `politica-role.json` e `politica-usuario.json` (gerados por `npx remotion lambda policies`).

## Passo a passo (no navegador, uma vez só)

**1. Criar a conta** — aws.amazon.com → "Criar uma conta da AWS". Pede e-mail, cartão (para verificação) e
celular. Escolha o plano de suporte **Básico (gratuito)**.

**2. Região** — no canto de cima à direita do console, escolha **US East (N. Virginia) us-east-1**.

**3. Política do Lambda** — busque **IAM** → *Policies* → *Create policy* → aba **JSON** → apague tudo e cole o
conteúdo de `politica-role.json` → *Next* → nome **`remotion-lambda-policy`** → *Create policy*.

**4. Função (role) do Lambda** — IAM → *Roles* → *Create role* → *AWS service* → caso de uso **Lambda** → *Next*
→ marque **remotion-lambda-policy** → *Next* → nome **`remotion-lambda-role`** (exatamente assim) → *Create role*.

**5. Usuário para o Claude** — IAM → *Users* → *Create user* → nome **`remotion-user`** → *Next* → *Attach
policies directly* → não marque nada → *Next* → *Create user*. Abra o usuário → aba *Permissions* → *Add
permissions* → *Create inline policy* → aba **JSON** → cole `politica-usuario.json` → *Next* → nome
`remotion-user-policy` → *Create policy*.

**6. Chave de acesso** — no usuário `remotion-user` → aba *Security credentials* → *Create access key* →
**Application running outside AWS** → *Next* → *Create access key*. Copie o **Access key ID** e a **Secret access
key** (a secreta só aparece uma vez).

**7. Limite de execuções** — contas novas podem rodar só ~10 funções ao mesmo tempo. Busque **Service Quotas** →
*AWS Lambda* → *Concurrent executions* → *Request increase* → **1000**. Funciona mesmo antes de aprovarem (só fica
mais lento).

**8. Entregar a chave ao Claude** — o jeito mais seguro: no menu do ambiente da sessão → *Edit* → variáveis de
ambiente `REMOTION_AWS_ACCESS_KEY_ID` e `REMOTION_AWS_SECRET_ACCESS_KEY` (vale a partir da próxima sessão).
Alternativa imediata: colar no chat; nesse caso, depois de testar, apagar essa chave na AWS e criar outra só para
as variáveis.

## Depois (o Claude faz)
- Liberar a rede do ambiente para os endereços da AWS (aparece um pedido de aprovação).
- `npx remotion lambda functions deploy` (cria a função) e `npx remotion lambda sites create` (sobe o projeto).
- `npx remotion lambda render <site> Vasa001` → baixa o MP4 e confere (mosaico, volume, cortes).
