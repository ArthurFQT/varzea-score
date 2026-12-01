<p align="center">
  <img src="public/favicon.svg" width="72" alt="Logo VárzeaScore" />
</p>

<h1 align="center">VárzeaScore</h1>

<p align="center">
  Cole a lista do WhatsApp, sorteie times equilibrados, acompanhe o placar ao vivo<br/>
  e feche a resenha com estatísticas de verdade.
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=061018&labelColor=20232a" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white&labelColor=1a1a1a" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white&labelColor=1a1a1a" />
  <img alt="Express" src="https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white&labelColor=2b2b2b" />
  <img alt="Neon Postgres" src="https://img.shields.io/badge/Neon-Postgres-00E599?logo=postgresql&logoColor=061018&labelColor=1a1a1a" />
  <img alt="Drizzle ORM" src="https://img.shields.io/badge/Drizzle-ORM-C5F74F?labelColor=1a1a1a" />
  <img alt="License" src="https://img.shields.io/badge/license-private-lightgrey" />
</p>

<p align="center">
  <a href="#-funcionalidades">Funcionalidades</a> ·
  <a href="#-capturas-de-tela">Capturas de tela</a> ·
  <a href="#-rodando-localmente">Rodando localmente</a> ·
  <a href="#-configurando-o-neon">Neon</a> ·
  <a href="#-deploy">Deploy</a> ·
  <a href="#-estrutura-do-projeto">Estrutura</a>
</p>

---

## O que é

**VárzeaScore** organiza o dia a dia de uma pelada de futebol amador: a presença é confirmada pelos próprios jogadores (ou colada do grupo do WhatsApp) e o dia termina em times equilibrados, partida cronometrada, estatísticas e até torneio entre quatro times.

```mermaid
flowchart LR
    A["🗓️ Abrir a lista<br/>pelada ou torneio"] --> B["✅ Jogadores<br/>confirmam presença"]
    A -.sem conta.-> A2["📋 Colar lista<br/>do WhatsApp"]
    A2 --> C
    B --> C["⭐ Conferir e avaliar<br/>jogadores novos"]
    C --> D["🎲 Sortear<br/>times equilibrados"]
    D --> E["⚽ Jogo ao vivo<br/>gols e assistências"]
    E --> F["📊 Estatísticas<br/>e perfil do jogador"]
    D -.4 times.-> G["🏆 Torneio<br/>classificação + final"]
    E -.-> H["🌐 /resultados<br/>público"]
```

## ✨ Funcionalidades

### Para quem organiza

| | |
|---|---|
| 📋 **Importação inteligente** | Cola a lista do grupo do WhatsApp e o app separa nomes, goleiros e confirmados automaticamente. |
| ⭐ **Avaliação por estrelas** | Jogador novo? Avalie de 1 a 5 estrelas para o sorteio equilibrar o nível dos times. |
| 🎲 **Sorteio equilibrado** | Distribui os jogadores por nível entre os times, com opção de editar manualmente depois. |
| 🧢 **Times, cores e capitães** | Renomeie os times, escolha a cor do colete, defina capitão e ajuste jogadores a qualquer momento. |
| ⚽ **Placar ao vivo** | Cronômetro ou limite de gols, registro de gol com autor e assistente, histórico de partidas. |
| 📊 **Estatísticas por período** | Artilharia e assistências com recorte de datas, retomando o sorteio mais recente automaticamente. |
| 🏆 **Modo torneio** | Quatro times, todos contra todos, tabela com saldo de gols e confronto direto, final para os dois melhores. |
| 👥 **Gestão de usuários** | Promova jogadores a admin e acompanhe quem já criou conta. |
| ☁️ **Histórico preservado** | Cada sorteio novo vira o "atual"; os anteriores continuam salvos no Neon. |

### Para quem joga

| | |
|---|---|
| 🔐 **Conta própria** | Cadastro e login com sessão em cookie `httpOnly`. O primeiro usuário cadastrado vira admin automaticamente; os demais entram como jogador. |
| 🙋 **Reivindicar perfil** | Quem já aparecia no banco de jogadores escolhe o próprio nome na lista ao se cadastrar e herda o histórico. |
| ✅ **Auto-confirmação** | O jogador marca presença pela própria conta, sem disputa de lista no grupo do WhatsApp. |
| 🎟️ **Vagas e lista de espera** | Limite separado de linha e goleiro; quem passa do limite entra na fila com a posição visível. |
| 🗓️ **Rodadas e torneios** | O admin abre a lista como pelada ou torneio, com data, formato e link pronto pra compartilhar. |
| 📈 **Perfil e histórico** | Peladas, jogos, vitórias, gols e assistências de cada jogador, além do elenco do grupo. |
| 🌐 **Resultados públicos** | `/resultados` mostra campeão, vice, artilharia e placares sem exigir login, com o escudo de cada clube. |
| 🔗 **Link do evento** | `/evento/<id>` é a página de convite: qualquer um abre e vê data, formato e vagas; quem tem conta confirma presença ali mesmo. |
| 🖼️ **Cards de divulgação** | Campeão, vice, artilheiro, garçom e classificação, em Story (1080×1920) ou feed (1080×1350), prontos para baixar ou compartilhar. |

## 📸 Capturas de tela

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/preparar.jpg" alt="Tela inicial: colar lista do WhatsApp" />
      <p align="center"><sub><b>1. Preparar</b> — cole a lista do grupo</sub></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/conferir.jpg" alt="Tela de conferência dos jogadores confirmados" />
      <p align="center"><sub><b>2. Conferir</b> — marque quem confirmou e pagou</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/times.jpg" alt="Tela de configuração do sorteio de times" />
      <p align="center"><sub><b>3. Times</b> — sorteie e ajuste os times</sub></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/jogo-historico.jpg" alt="Histórico de partidas com placares" />
      <p align="center"><sub><b>4. Jogo</b> — placar ao vivo e histórico</sub></p>
    </td>
  </tr>
</table>

<details>
<summary><b>Ver também a tela de Torneio</b></summary>
<br/>
<img src="docs/screenshots/torneio.jpg" alt="Tela do modo torneio com quatro times" />
<p><sub>Modo torneio: quatro times, classificatórias e grande final.</sub></p>
</details>

## 🧱 Stack

- **Frontend** — React 19 + TypeScript + Vite, estilizado com Tailwind CSS.
- **Backend** — Node + Express + TypeScript, rodando local como servidor ou como Vercel Function.
- **Banco** — Neon Postgres, acessado via Drizzle ORM.
- **Validação** — Zod nas bordas da API.

## 🚀 Rodando localmente

Pré-requisitos: Node.js 20+ e uma connection string do Neon (veja [Configurando o Neon](#-configurando-o-neon)).

```bash
npm install
npm run dev
```

O comando sobe a API em `http://localhost:3001` e o Vite no endereço exibido no terminal (padrão `http://localhost:5173`).

## 🗄️ Configurando o Neon

Crie um `.env` a partir do `.env.example`:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST.neon.tech/DB?sslmode=require"
API_PORT=3001
JWT_SECRET="gere-uma-string-aleatoria-longa"
```

`JWT_SECRET` assina o cookie de sessão e é obrigatório: sem ele, qualquer rota autenticada derruba a API. Opcionalmente, `VITE_DEV_ADMIN_EMAIL` e `VITE_DEV_ADMIN_PASSWORD` pré-preenchem o formulário de login em desenvolvimento (nunca entram no build de produção).

Depois gere/aplique o schema:

```bash
npm run db:generate   # cria migrações em drizzle/
npm run db:push       # aplica o schema no Neon usando DATABASE_URL
```

> Ao atualizar uma instalação existente, rode `npm run db:push` de novo para aplicar as tabelas e colunas novas (usuários, listas de presença, capitão, assistência, cor do time) antes de usar a versão mais recente da API.

> ⚠️ Use `db:push`, não `drizzle-kit migrate`. O histórico em `drizzle/` bifurcou entre `main` e `v2`: a migração que cria o enum `team_color` existe nas duas linhas com números diferentes (`0005_messy_virginia_dare` e `0008_add_team_color`). Um `migrate` num banco que já aplicou a outra versão falha com "type already exists"; o `push` compara o schema e vira no-op.

## 🌐 Deploy

<details>
<summary><b>Vercel (recomendado)</b></summary>

O projeto já está configurado para a Vercel: o frontend é publicado como estático (Vite) e a API Express roda em **uma única** Vercel Function atendendo `/api/*`.

> **Não crie um arquivo por rota em `api/`.** O `vercel.json` reescreve `/api/(.*)` para `api/index.ts` e o Express resolve o roteamento, igual ao dev e ao `npm start`. Os catch-alls da Vercel só casam um segmento de path neste projeto, então uma função por rota quebrava as rotas aninhadas (`/api/signups/window/:id/confirm`) com 404 antes de chegar no Express — e, no plano Hobby, estourava o teto de 12 funções.

```bash
vercel          # preview
vercel --prod   # produção
```

Na configuração do projeto:

| Config | Valor |
|---|---|
| Framework preset | `Vite` |
| Build command | `npm run build:web` (já definido em `vercel.json`) |
| Output directory | `dist` (já definido em `vercel.json`) |
| Root directory | raiz deste repositório |

Em **Settings → Environment Variables**, configure para Production/Preview/Development:

| Variável | Valor |
|---|---|
| `DATABASE_URL` | connection string do Neon |
| `JWT_SECRET` | string aleatória longa, usada para assinar a sessão |

Configure as duas em **todos** os ambientes que você usa (Production, Preview e Development). `server/db/client.ts` exige a `DATABASE_URL` já no import do módulo, então um ambiente sem ela derruba a função inteira — inclusive `/api/health`, que nem toca no banco.

Depois de alterar as variáveis, faça um novo deploy. Antes do primeiro uso, aplique o schema ao Neon a partir de um ambiente local com a mesma `DATABASE_URL` (`npm run db:push`). Use `/api/health` para confirmar que a função está respondendo.

> **Primeiro acesso:** o primeiro usuário que se cadastrar vira admin automaticamente. Crie a sua conta logo após o deploy, antes de divulgar o endereço.

</details>

<details>
<summary><b>Node tradicional</b></summary>

```bash
npm run build
npm start
```

O Express passa a servir o frontend de `dist/` e a API em `/api/*`. Configure `DATABASE_URL`, `NODE_ENV=production` e a porta fornecida pelo provedor (`PORT`; localmente também aceita `API_PORT`).

</details>

## 🔐 Acesso e permissões

A API usa sessão em cookie `httpOnly` assinado com `JWT_SECRET`, e as rotas se dividem em três níveis:

| Nível | Rotas | Quem alcança |
|---|---|---|
| Público | `/api/health`, `/api/auth/login`, `/api/auth/register`, `/api/auth/claimable-players`, leitura de `/api/draws` e `/api/matches` | qualquer visitante — é o que alimenta a página `/resultados` |
| Autenticado | `/api/roster`, `/api/auth/me/*`, confirmar e desistir de presença | jogador logado |
| Admin | `/api/players`, `/api/stats`, abrir/fechar lista, salvar sorteio, criar partida e registrar gols | somente `role = admin` |

`requireAdmin` reconsulta o papel no banco a cada requisição em vez de confiar no que está gravado no JWT, então um admin rebaixado perde o acesso na hora, sem esperar o próximo login.

> ⚠️ **Cadastro aberto:** qualquer pessoa com o endereço consegue criar uma conta de jogador e ver o elenco e as listas. Para um grupo fechado, trate isso antes de divulgar o link.

## 📁 Estrutura do projeto

```text
src/
  App.tsx              área do organizador (admin)
  PlayerApp.tsx        área do jogador (lista, perfil, elenco)
  Landing.tsx          página de entrada pública
  ResultsApp.tsx       resultados públicos de um sorteio
  components/          UI reutilizável, dividida por área
    auth/ admin/ match/ player/ results/ steps/ layout/ ui/
  context/             sessão do usuário
  hooks/               estado e integração do frontend
  types/               tipos do domínio usados no frontend
  utils/               parser, normalização, balanceamento e formatação

server/
  app.ts               app Express
  index.ts             entrada da API
  config/              variáveis de ambiente
  db/                  client e schema Drizzle
  features/            rotas, validações e repositórios por feature
    auth/ draws/ matches/ players/ signups/ stats/
  http/                tratamento de erro e schemas de parâmetro

api/
  index.ts             a única Vercel Function; serve todo o /api/*

drizzle/               migrações SQL geradas pelo Drizzle Kit
```

Veja [AGENTS.md](./AGENTS.md) para o planejamento técnico e as regras de evolução do projeto.

## 🧪 Verificação

```bash
npm run build
npm run lint
npm test
```

Os três rodam sozinhos no GitHub Actions (`.github/workflows/verificar.yml`) a cada push em `main`/`v2` e em todo pull request.

## 🏆 Modo torneio

A tela **Torneio** exige quatro times com cinco jogadores cada. Ela organiza os seis jogos classificatórios na ordem definida, calcula a tabela por pontos, saldo de gols, gols marcados e confronto direto, e libera a final para os dois primeiros colocados. Antes do primeiro jogo, configure a duração das partidas classificatórias, a duração total da final e o limite de gols — cada partida termina ao atingir primeiro o tempo ou o limite de gols. Placares e gols ficam persistidos junto das partidas; regras, seleção dos times e associação entre jogos ficam salvas no navegador para retomar o torneio no mesmo dispositivo.

## 🧢 Times, gols e estatísticas

Na tela **Times**, edite o nome de cada equipe e escolha um capitão entre os jogadores daquele time — use **Salvar** para persistir as alterações. Remover um jogador do banco apenas o oculta da lista, preservando vínculos e histórico de partidas; importar ou cadastrar o jogador novamente o reativa. No placar ao vivo, o registro de gol guia o usuário pela seleção do time, autor do gol e, opcionalmente, assistente. As estatísticas aceitam um intervalo de datas, destacam os três primeiros da artilharia e do ranking de assistências e permitem expandir as colocações restantes.

Cada pelada ou torneio é um **evento**, com data própria e ciclo de vida próprio: agendado, inscrições abertas, em andamento, finalizado ou cancelado. Um evento comporta vários sorteios, então dá para marcar um torneio para dezembro e rodar peladas preparatórias antes, sem que nada se perca pelo caminho. Cancelar um evento não apaga o que já foi jogado: placares, gols e times continuam consultáveis.

Até a versão anterior, o app só sabia retomar o sorteio mais recente, e apenas se tivesse menos de 48 horas — nada era apagado, mas um torneio marcado para semanas à frente ficava invisível. O recorte agora é o evento escolhido, não o relógio.

---

<p align="center"><sub>Feito pra tirar o papo "quem vai ficar com quem" do grupo do WhatsApp.</sub></p>
