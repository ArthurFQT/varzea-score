<p align="center">
  <img src="public/favicon.svg" width="80" alt="VárzeaScore" />
</p>

<h1 align="center">VárzeaScore</h1>

<p align="center">
  <b>O dia inteiro da pelada, do "quem vai?" ao pódio.</b><br/>
  Presença confirmada pelos jogadores, times equilibrados por sorteio,<br/>
  placar ao vivo e estatísticas que sobrevivem à resenha.
</p>

<p align="center">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=061018&labelColor=20232a" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white&labelColor=1a1a1a" />
  <img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white&labelColor=1a1a1a" />
  <img alt="Express 5" src="https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white&labelColor=2b2b2b" />
  <img alt="Neon Postgres" src="https://img.shields.io/badge/Neon-Postgres-00E599?logo=postgresql&logoColor=061018&labelColor=1a1a1a" />
  <img alt="Drizzle ORM" src="https://img.shields.io/badge/Drizzle-ORM-C5F74F?labelColor=1a1a1a" />
  <img alt="Licença privada" src="https://img.shields.io/badge/licença-privada-lightgrey?labelColor=1a1a1a" />
</p>

<p align="center">
  <a href="#-o-que-é">O que é</a> ·
  <a href="#-capturas-de-tela">Telas</a> ·
  <a href="#-começando">Começando</a> ·
  <a href="#-configuração">Configuração</a> ·
  <a href="#-banco-de-dados">Banco</a> ·
  <a href="#-arquitetura">Arquitetura</a> ·
  <a href="#-api-e-permissões">API</a> ·
  <a href="#-deploy">Deploy</a> ·
  <a href="#-solução-de-problemas">Problemas</a>
</p>

---

## 🎯 O que é

Toda pelada amadora resolve as mesmas quatro coisas no grupo do WhatsApp, e resolve mal: **quem vai**, **quem joga com quem**, **quanto foi o jogo** e **quem é o artilheiro**. A lista de presença vira disputa de mensagem, o sorteio vira discussão, o placar se perde e a estatística não existe.

O VárzeaScore é o app que o organizador abre no celular, em campo, para resolver os quatro. Cada pelada ou torneio é um **evento** com data e ciclo de vida próprios: o organizador abre a lista, os jogadores confirmam presença pela própria conta, o app sorteia times equilibrados por nível, cronometra a partida, registra gol com autor e assistente, e fecha o dia com artilharia, assistências e cards prontos para postar.

**Para quem é:** um grupo fechado de pelada com um organizador e um elenco recorrente. Não é multi-tenant — uma instalação atende um grupo.

### Como o dia acontece

```mermaid
flowchart LR
    A["🗓️ Abrir o evento<br/>pelada ou torneio"] --> B["✅ Jogadores<br/>confirmam presença"]
    A -.sem conta.-> A2["📋 Colar a lista<br/>do WhatsApp"]
    A2 --> C
    B --> C["⭐ Conferir e avaliar<br/>quem é novo"]
    C --> D["🎲 Sortear<br/>times equilibrados"]
    D --> E["⚽ Jogo ao vivo<br/>gols e assistências"]
    E --> F["📊 Estatísticas<br/>e perfil do jogador"]
    D -.3 a 8 times.-> G["🏆 Torneio<br/>classificação + final"]
    E -.-> H["🌐 /resultados<br/>público, sem login"]
```

As duas portas de entrada da lista coexistem de propósito: nem todo mundo da pelada cria conta, e quem confirma pelo WhatsApp entra na mesma lista, pelas mesmas regras de vaga e fila de espera. Uma lista com duas regras conforme a origem seria pior do que não ter lista.

---

## 📸 Capturas de tela

### Área do organizador

A navegação é lateral e cada tela resolve uma coisa: **Agenda · Elenco · Clubes · Preparar · Jogo · Torneio**.

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/agenda.jpg" alt="Agenda: eventos acontecendo agora, próximos e encerrados" />
      <p align="center"><sub><b>Agenda</b> — a tela que abre. O que está rolando, o que vem e o histórico</sub></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/preparar.jpg" alt="Preparar: lista aberta, participantes e os quatro passos do sorteio" />
      <p align="center"><sub><b>Preparar</b> — lista aberta e os passos: colar, conferir, notas, times</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/elenco.jpg" alt="Elenco com destaques, busca, ordenação e notas em estrelas" />
      <p align="center"><sub><b>Elenco</b> — destaques do grupo, notas, busca e export/import</sub></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/jogo.jpg" alt="Jogo: montagem da partida com times, minutos, gols e pênaltis" />
      <p align="center"><sub><b>Jogo</b> — preparar, ao vivo, histórico e estatísticas</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/estatisticas.jpg" alt="Estatísticas por período com artilharia" />
      <p align="center"><sub><b>Estatísticas</b> — artilharia e assistências no período escolhido</sub></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/torneio.jpg" alt="Torneio: duração das partidas, limite de gols e seleção de times" />
      <p align="center"><sub><b>Torneio</b> — de 3 a 8 times, durações e limite de gols</sub></p>
    </td>
  </tr>
</table>

### Páginas públicas

Abrem sem login. São o que o organizador compartilha no grupo.

<table>
  <tr>
    <td width="33%">
      <img src="docs/screenshots/landing.jpg" alt="Página de entrada do VárzeaScore" />
      <p align="center"><sub><b><code>/</code></b> — entrada</sub></p>
    </td>
    <td width="33%">
      <img src="docs/screenshots/evento.jpg" alt="Página pública do evento com vagas de linha e goleiro" />
      <p align="center"><sub><b><code>/evento/&lt;id&gt;</code></b> — o convite</sub></p>
    </td>
    <td width="33%">
      <img src="docs/screenshots/resultados.jpg" alt="Resultados públicos com campeão do dia e vice" />
      <p align="center"><sub><b><code>/resultados/&lt;id&gt;</code></b> — campeão do dia</sub></p>
    </td>
  </tr>
</table>

---

## ✨ Funcionalidades

<details open>
<summary><b>Para quem organiza</b></summary>
<br/>

| | |
|---|---|
| 📋 **Importação da lista** | Cola o texto do grupo e o app separa nomes, goleiros e confirmados. |
| ⭐ **Avaliação por estrelas** | 1 a 5 estrelas por jogador, usadas só pelo sorteio. Nota é dado de organizador: nenhuma tela de jogador e nenhuma resposta pública expõe estrela. |
| 🎲 **Sorteio equilibrado** | Distribui por nível entre os times, com edição manual depois: mover, trocar, renomear, marcar goleiro e capitão. |
| 🧢 **Clubes e escudos** | Clube persiste entre eventos, com escudo, cores e plantel próprio. O time do dia morre com o sorteio; o clube não. |
| ⚽ **Placar ao vivo** | Cronômetro ou limite de gols, acréscimo, pênaltis, gol com autor e assistente, correção antes de finalizar. |
| 🏆 **Torneio configurável** | De **3 a 8 times**, turno único ou ida e volta, e fase final à escolha: nenhuma, só a final, ou semis + final. Tabela por pontos, saldo e gols marcados; duração das classificatórias, da final e limite de gols são seus. O desempate por confronto direto vale para dois times empatados; com três, a posição fica compartilhada — limitação conhecida, fixada por teste. |
| 💾 **Export/import do elenco** | O elenco inteiro sai e entra em `.json`, para levar o grupo a outro aparelho ou guardar backup. Na importação, quem já existe tem a nota atualizada pelo arquivo. |
| 📊 **Estatísticas por período** | Artilharia e assistências com recorte de datas, montadas dos dados persistidos — não do estado da tela. |
| 👥 **Gestão de contas** | Promover jogador a admin e ver quem já criou conta. |
| ☁️ **Histórico preservado** | Sorteio novo não apaga o anterior. Cancelar um evento não apaga o que já foi jogado. |

</details>

<details open>
<summary><b>Para quem joga</b></summary>
<br/>

| | |
|---|---|
| 🔐 **Conta própria** | Cadastro e login com sessão em cookie `httpOnly`. O primeiro cadastro do banco vira admin; os demais entram como jogador. |
| 🙋 **Reivindicar perfil** | Quem já aparecia no banco escolhe o próprio nome no cadastro e herda o histórico. |
| ✅ **Auto-confirmação** | Marca presença pela própria conta, sem disputa de mensagem no grupo. |
| 🎟️ **Vagas e fila** | Limite separado de linha e goleiro; quem passa do limite entra na espera com a posição visível e sobe sozinho quando alguém desiste. |
| 📈 **Perfil e histórico** | Peladas, jogos, vitórias, gols e assistências, além do elenco do grupo. |
| 🔗 **Link do evento** | `/evento/<id>` é o convite: qualquer um abre e vê data, formato e vagas; quem tem conta confirma ali mesmo. |
| 🌐 **Resultados públicos** | `/resultados` mostra campeão, vice, artilharia e placares sem exigir login. |
| 🖼️ **Cards de divulgação** | Campeão, vice, artilheiro, garçom e classificação em Story (1080×1920) ou feed (1080×1350). |

</details>

---

## 🧱 Stack

| Camada | Escolha | Por quê |
|---|---|---|
| Frontend | React 19 + TypeScript + Vite, Tailwind CSS 4 | App interativo e pesado no cliente; Vite dá recarga rápida e build enxuto. |
| Backend | Node + Express 5 em TypeScript | Escopo atual é simples e migra fácil depois. |
| Banco | Neon Postgres | Postgres gerenciado, com branch de banco para ensaiar migração. |
| ORM | Drizzle ORM + `@neondatabase/serverless` | Schema tipado, migração versionada e SQL direto quando precisa. |
| Validação | Zod | Nas bordas da API, nunca só no formulário. |
| Lint | oxlint | Rápido o bastante para rodar a cada commit. |
| Testes | Vitest | Só lógica de domínio — ver [Verificação](#-verificação). |

O frontend é mobile-first por decisão, não por acidente: o organizador usa o app em pé, à beira do campo, com uma mão. Uma tarefa principal por tela e alvo de toque grande.

---

## 🚀 Começando

**Pré-requisitos**

- **Node.js 22.12 ou superior.** Quem impõe o piso é o Vitest 5 (`^22.12 || ^24 || >=26`), que não roda em Node 20 — o Vite 8 e o oxlint aceitariam `20.19+`. O CI verifica em 22; o desenvolvimento aqui roda em 24.
- Uma connection string do [Neon](https://neon.tech) — ver [Banco de dados](#-banco-de-dados)

```bash
git clone https://github.com/ArthurFQT/varzea-score.git
cd varzea-score
npm install
cp .env.example .env     # preencha DATABASE_URL e JWT_SECRET
npm run db:push          # cria o schema no banco
npm run dev
```

`npm run dev` sobe as duas pontas de uma vez:

| Processo | Endereço | Observação |
|---|---|---|
| API (Express, via `tsx watch`) | `http://localhost:3001` | `npm run dev:api` para subir só ela |
| Web (Vite) | `http://localhost:5173` | `npm run dev:web`; o Vite já faz proxy de `/api` para a 3001 |

Abra `http://localhost:5173` e **crie a primeira conta** — ela vira admin automaticamente.

### Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | API + web juntas, com recarga |
| `npm run build` | Build completo: `build:web` (tsc + vite) e `build:api` (tsc) |
| `npm start` | Roda o build compilado. Serve o estático de `dist/` **só com `NODE_ENV=production`** — sem isso, sobe apenas a API |
| `npm test` | Vitest, uma passada |
| `npm run lint` | oxlint |
| `npm run db:push` | Aplica o schema de `schema.ts` no banco — **o caminho normal** |
| `npm run db:generate` | Gera arquivo de migração em `drizzle/` a partir do schema |
| `npm run db:migrate` | Aplica as migrações de `drizzle/` na ordem |
| `npm run db:check` | Diagnostica se `db:push` sozinho basta neste banco |

---

## ⚙️ Configuração

Todas as variáveis moram no `.env` (ignorado pelo git). O `.env.example` é o molde.

| Variável | Obrigatória | O que faz | O que acontece sem ela |
|---|---|---|---|
| `DATABASE_URL` | **Sim** | Connection string do Neon | `server/db/client.ts` exige a URL **já no import do módulo**, então um ambiente sem ela derruba a função inteira — inclusive `/api/health`, que nem toca no banco |
| `JWT_SECRET` | **Sim** | Assina o cookie de sessão | Qualquer rota autenticada responde erro; ninguém entra |
| `PORT` | Não | Porta da API em produção | Cai para `API_PORT`, e depois para `3001` |
| `API_PORT` | Não | Porta da API em desenvolvimento | Cai para `3001` |
| `VITE_DEV_ADMIN_EMAIL` | Não | Pré-enche o e-mail no login, só em dev | Campo vazio |
| `VITE_DEV_ADMIN_PASSWORD` | Não | Pré-enche a senha no login, só em dev | Campo vazio |

> **As duas de dev não entram no build de produção.** Elas ficam atrás de `import.meta.env.DEV`, que o Vite substitui por `false` ao buildar, e o bundler remove o ramo morto junto com o valor. Mesmo assim: não aponte `VITE_DEV_ADMIN_*` para uma conta real de produção. Qualquer variável `VITE_*` é, por natureza, visível no cliente.

Gere o `JWT_SECRET` com algo assim:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

---

## 🗄️ Banco de dados

Crie um projeto no Neon, copie a connection string para `DATABASE_URL` e rode `npm run db:push`.

### As tabelas

| Tabela | Papel |
|---|---|
| `users` | Contas e papel (`admin` / `player`) |
| `players` | Elenco do grupo: nome, nota em estrelas, posição preferida, vínculo opcional com uma conta |
| `events` | **A entidade raiz.** Uma pelada ou um torneio, com data e ciclo de vida próprios |
| `signups` | Presença confirmada num evento, de quem tem conta ou de convidado |
| `draw_events` | Um sorteio. Um evento comporta vários |
| `teams` / `team_players` | A escalação de um sorteio: o time do dia e quem jogou nele |
| `clubs` / `club_players` | Clube persistente, com escudo e plantel — sobrevive ao evento |
| `matches` / `goals` | Partidas e gols, com autor e assistente |
| `tournaments` / `tournament_fixtures` | A escolha de formato do torneio e o vínculo jogo ↔ partida |
| `signup_windows` | **Obsoleta.** Substituída por `events`; mantida só até a próxima etapa repontar `signups` |

### Ciclo de vida do evento

```
scheduled ──► signups_open ──► in_progress ──► finished
    │               │                │
    └───────────────┴────────────────┴──► cancelled
```

`finished` e `cancelled` são **terminais**: o histórico de um evento que aconteceu não se reescreve, e cancelar não leva embora os placares que ele gerou. Toda transição passa por `canTransition` em `eventLifecycle.pure.ts` — nunca por um `UPDATE` direto no status. Origem inválida responde `409`.

### Migração

> ⚠️ **Nunca use `drizzle-kit migrate` neste projeto.** Dois motivos, ambos verificáveis:
>
> 1. **O journal está incompleto.** `drizzle/` tem 15 arquivos `.sql` e `drizzle/meta/_journal.json` tem 14 tags: a `0014_teams_unique_order` não está lá. O `migrate` segue o journal, então pularia em silêncio justo a migração que cria a constraint `teams_draw_event_id_sort_order_unique` — sem ela, todo salvamento de time responde 500, porque o `ON CONFLICT` de `updateTeamsForDraw` não encontra o índice.
> 2. **O histórico bifurcou entre `main` e `v2`.** O enum `team_color` é criado por `0008_add_team_color` nesta árvore, e a mesma mudança existe na outra linha com outro número (`0005_messy_virginia_dare`, que não está no checkout atual). Num banco que aplicou a outra versão, o `migrate` falha com *"type already exists"*.

Os dois caminhos que funcionam:

| Caminho | Quando |
|---|---|
| `npm run db:push` | **O normal.** Compara `schema.ts` com o banco e acerta o formato. Vira no-op quando não há diferença |
| `npm run db:migrate` | Quando há migração de **dados**. Lê os `.sql` do diretório e aplica em ordem, ignorando o journal — é por isso que ele existe em vez do `drizzle-kit` |

`db:push` deriva DDL do `schema.ts` e **não copia linha nenhuma**. Quando uma mudança move dados — como a `0009`, que migra `signup_windows` para `events` —, o push cria a tabela vazia e só a migração preenche. Em caso de dúvida, `npm run db:check` diz se o push sozinho basta naquele banco.

Para migrar um banco com dados reais, **tire uma branch no Neon primeiro** — ela é o rollback. Depois use o workflow do GitHub (abaixo) ou `npx tsx scripts/run-sql.ts drizzle/<arquivo>.sql`, que imprime a contagem das tabelas antes e depois e aborta se alguma encolher.

---

## 🏗️ Arquitetura

```text
src/                        frontend — e só frontend
  main.tsx                  roteamento por pathname e montagem do React
  App.tsx                   área do organizador (admin)
  PlayerApp.tsx             área do jogador
  EventApp.tsx              página pública do convite
  ResultsApp.tsx            resultados públicos de um sorteio
  ResultsLandingApp.tsx     índice público de resultados
  Landing.tsx               entrada pública
  components/               UI por área: admin auth clubs events layout
                            match player players results steps ui
  context/                  sessão do usuário
  hooks/                    estado e integração
  types/                    tipos do domínio
  utils/                    parser, normalização, balanceamento, cards, API

server/                     backend — e só backend
  app.ts                    monta o Express e as rotas
  index.ts                  entrada da API local
  config/                   variáveis de ambiente
  db/                       client e schema Drizzle
  features/                 uma pasta por feature, com rotas + schemas +
                            repositório: auth clubs draws events matches
                            players signups stats tournaments
  http/                     tratamento de erro e schemas de parâmetro
  types/                    augmentation de `request.user`

api/
  index.ts                  a única Vercel Function; atende todo o /api/*

drizzle/                    migrações SQL
scripts/                    operação do banco e de contas
```

### As telas do organizador

`App.tsx` mantém uma única `AppScreen` e a sidebar troca entre elas. Vale saber que **`teams` não tem item de menu**: ela é o fim do fluxo de Preparar, não um destino independente.

| `AppScreen` | Na sidebar | Como se chega |
|---|---|---|
| `agenda` | Agenda | É a tela inicial |
| `players` | Elenco | Menu |
| `clubs` | Clubes | Menu |
| `prepare` | Preparar | Menu. Tem quatro passos internos: colar lista → conferir → notas → times |
| `teams` | — | Ao gerar o sorteio, ou ao abrir pela Agenda um evento que já tem sorteio |
| `match` | Jogo | Menu. Abas: preparar, ao vivo, histórico, estatísticas |
| `tournament` | Torneio | Menu |

### Decisões que sustentam o resto

- **`src/` e `server/` não se misturam.** Lógica de domínio — balanceamento, seleção de partida, placar, agregação — fica fora de componente React. Componente orquestra UI; não possui regra nem persistência.
- **Cada feature do backend é uma pasta** com rota, validação Zod e repositório. Arquivo deve ficar abaixo de ~250 linhas; quando aparece uma segunda responsabilidade, divide.
- **O `events` é a raiz.** Não existe janela de tempo decidindo o que o app abre: `pickActiveEvent` decide por uma regra total e estável, porque dois eventos podem legitimamente estar ativos ao mesmo tempo.
- **O estado do torneio mora no banco.** `tournaments` guarda a escolha de formato; o chaveamento não é armazenado porque `buildTournamentFixtures` o deriva de forma determinística. Por isso os ids dos jogos precisam ser estáveis.
- **`club_players` é o plantel do clube; `team_players` é quem jogou um sorteio.** Editar plantel nunca mexe num resultado — é por isso que são tabelas separadas.
- **Escudo é data URI WebP numa coluna `text`**, no máximo 64 KB, redimensionado a 256px pelo navegador. Sem object storage: o deploy é função serverless sem disco, e um serviço de blob seria infraestrutura nova para uma imagem pequena. **SVG é recusado** — é documento executável, e escudo é desenho. A validação é no servidor, não só no navegador.
- **Na Vercel a API é uma única função.** Não crie um arquivo por rota em `api/`: os catch-alls da Vercel casam só um segmento de path neste projeto, o que daria 404 em rota aninhada antes de chegar no Express, e o plano Hobby limita o projeto a 12 funções.
- **Produção roda o Express compilado**, que serve `/api/*` e o estático de `dist/`. Nada de `tsx` em runtime de produção.

---

## 🔐 API e permissões

A sessão é um cookie `httpOnly` assinado com `JWT_SECRET`. São três níveis:

| Nível | Quem alcança |
|---|---|
| **Público** | Qualquer visitante, sem conta |
| **Autenticado** | Qualquer conta logada |
| **Admin** | Só `role = admin` |

`requireAdmin` **reconsulta o papel no banco a cada requisição**, em vez de confiar no que está gravado no JWT. Um admin rebaixado perde o acesso na hora, sem esperar o próximo login.

<details>
<summary><b>Mapa completo das rotas</b></summary>
<br/>

| Rota | Método | Nível |
|---|---|---|
| `/api/health` | GET | Público |
| `/api/auth/register` · `/login` · `/logout` · `/me` | POST/GET | Público |
| `/api/auth/claimable-players` | GET | Público |
| `/api/auth/me/player` · `/me/history` | GET | Autenticado |
| `/api/auth/users` | GET | Admin |
| `/api/auth/users/:id/role` | PATCH | Admin |
| `/api/clubs` · `/clubs/:id` · `/clubs/:id/players` | GET | Público |
| `/api/clubs` · `/clubs/:id` · `/clubs/:id/players` | POST/PATCH/PUT/DELETE | Admin |
| `/api/events/:id` | GET | Público |
| `/api/events` · `/events/active` · `/events/:id/draws/current` | GET | Autenticado |
| `/api/events` · `/events/:id` · `/events/:id/status` | POST/PATCH | Admin |
| `/api/draws` · `/draws/current` · `/draws/:id` | GET | Público¹ |
| `/api/draws` · `/draws/:id/teams` | POST/PUT | Admin |
| `/api/matches` · `/matches/current` | GET | Público |
| `/api/matches` e todas as mutações de partida e gol | POST/DELETE | Admin |
| `/api/tournaments/:drawEventId` | GET | Autenticado |
| `/api/tournaments/:drawEventId` · `/fixtures` | PUT/POST | Admin |
| `/api/signups/window` · `/window/:id` · `/window/:id/me` | GET | Autenticado |
| `/api/signups/window/:id/confirm` · `/withdraw` | POST | Autenticado |
| `/api/signups/window/:id/signups` | GET | Admin |
| `/api/signups/window` · `/limits` · `/close` · `/guests` · `/signups/:id` | POST/PATCH/DELETE | Admin |
| `/api/roster` | GET | Autenticado |
| `/api/players/**` | todos | Admin |
| `/api/stats` | GET | Admin |

**¹ A leitura do sorteio é pública porque é ela que alimenta `/resultados` sem login — mas a nota dos jogadores só vai para admin.** O recorte é por papel: visitante recebe `stars: null` e `totalStars: 0`; admin recebe os valores reais, que o editor de times precisa para não rebaixar o elenco no próximo salvamento.

</details>

### Rotas do frontend

| URL | Tela | Acesso |
|---|---|---|
| `/` | Entrada → login → área do organizador ou do jogador, conforme o papel | Público |
| `/evento/<id>` | Convite do evento: data, formato, vagas, confirmar presença | Público |
| `/resultados` | Índice público de peladas | Público |
| `/resultados/<drawEventId>` | Resultados de um sorteio: campeão, artilharia, placares | Público |

> ⚠️ **O cadastro é aberto.** Qualquer pessoa com o endereço cria uma conta de jogador e passa a ver o elenco e as listas. Para um grupo fechado, trate isso antes de divulgar o link.

---

## 🛠️ Scripts de operação

Todos leem `DATABASE_URL` do ambiente. Para apontar para outro banco, exporte a variável antes — **o `export` vence o `.env`**, porque o dotenv não sobrescreve o que já existe:

```bash
export DATABASE_URL="postgresql://..."
```

| Script | Para que serve |
|---|---|
| `npx tsx scripts/check-db.ts` | Diagnóstico: diz se `db:push` sozinho basta e o que falta migrar. Não escreve nada. |
| `npx tsx scripts/migrate.ts` | Aplica as migrações de `drizzle/` na ordem. |
| `npx tsx scripts/run-sql.ts drizzle/<arquivo>.sql` | Aplica uma migração específica, com contagem antes/depois e abortando se alguma tabela encolher. |
| `npx tsx scripts/conta.ts promover <email> --confirmar` | Promove uma conta a admin. Existe porque a regra do "primeiro cadastro vira admin" só vale uma vez. |
| `npx tsx scripts/conta.ts senha <email> --confirmar` | Troca a senha (vem pelo stdin). Existe porque o app não tem "esqueci a senha". |

`conta.ts` sem `--confirmar` só mostra o que faria. Nenhum desses scripts apaga dados.

### Migração por botão

`.github/workflows/migrar-banco.yml` roda a migração pelo GitHub Actions, com acionamento manual. O segredo mora no *Environment* do GitHub — não no `.env` de um notebook —, e o Environment é onde se exige aprovação antes de tocar na produção. Tem modo "só diagnosticar", que é o padrão.

---

## 🧪 Verificação

```bash
npm run build
npm run lint
npm test
```

Os três rodam sozinhos no GitHub Actions (`.github/workflows/verificar.yml`) a cada push em `main`/`v2` e em todo pull request. Essa é a régua: PR vermelho é PR que não passou, não uma opinião separada sobre o código.

Os testes cobrem **lógica de domínio** — utilitários do frontend e módulos `.pure.ts` do backend: parser da lista, balanceamento, ranking, ciclo de vida do evento, tabela do torneio, validação do escudo. Componentes e rotas seguem verificados por build, lint e passada no app. É uma escolha, não uma lacuna: teste de rota aqui exigiria banco, e a lógica que de fato erra é a pura.

`strict` está ligado nos dois `tsconfig`, e `noUnusedLocals`, `noUnusedParameters` e `noFallthroughCasesInSwitch` junto.

---

## 🌐 Deploy

<details open>
<summary><b>Vercel (recomendado)</b></summary>
<br/>

O `vercel.json` já está configurado: o frontend sai como estático do Vite e a API Express roda em **uma única** Vercel Function atendendo `/api/*`.

```bash
vercel          # preview
vercel --prod   # produção
```

| Config | Valor |
|---|---|
| Framework preset | `Vite` |
| Build command | `npm run build:web` (já em `vercel.json`) |
| Output directory | `dist` (já em `vercel.json`) |
| Root directory | raiz do repositório |

Em **Settings → Environment Variables**, configure `DATABASE_URL` e `JWT_SECRET` em **todos** os ambientes que você usa — Production, Preview e Development. Um ambiente sem `DATABASE_URL` derruba a função inteira, `/api/health` incluído. Depois de alterar variáveis, faça um deploy novo: elas entram no build.

Antes do primeiro uso, aplique o schema a partir de um ambiente local com a mesma `DATABASE_URL` (`npm run db:push`). Use `/api/health` para confirmar que a função responde.

> **Primeiro acesso:** o primeiro cadastro vira admin. Crie a sua conta logo após o deploy, **antes** de divulgar o endereço.

</details>

<details>
<summary><b>Node tradicional</b></summary>
<br/>

```bash
npm run build
NODE_ENV=production npm start
```

O Express passa a servir o frontend de `dist/` e a API em `/api/*`. Configure `DATABASE_URL`, `JWT_SECRET`, `NODE_ENV=production` e a porta do provedor (`PORT`).

> `NODE_ENV=production` não é decoração: é essa variável que liga o serviço do estático de `dist/` e marca o cookie de sessão como `secure`. Sem ela, `npm start` sobe só a API e a raiz responde 404.

</details>

---

## 🔧 Solução de problemas

| Sintoma | Causa | O que fazer |
|---|---|---|
| Toda rota falha, até `/api/health` | `DATABASE_URL` ausente no ambiente | `server/db/client.ts` exige a URL no import do módulo. Defina a variável e faça deploy novo |
| Login e rotas autenticadas dão erro | `JWT_SECRET` ausente | Defina a variável em **todos** os ambientes e faça deploy novo |
| `drizzle-kit migrate` falha com *"type already exists"* | Histórico de `drizzle/` bifurcado entre `main` e `v2` | Use `npm run db:push` ou `npm run db:migrate`. Ver [Migração](#migração) |
| Salvar time responde 500 com `42P10` | Falta a constraint `teams_draw_event_id_sort_order_unique`, que a `0014` cria e o journal do drizzle-kit não lista | `npm run db:migrate` (não `drizzle-kit migrate`). Ver [Migração](#migração) |
| Tabela nova aparece vazia depois do push | `db:push` não copia linha; migração de dados é outro passo | Rode `npm run db:check` e aplique a migração que move os dados |
| Rota aninhada da API dá 404 na Vercel, mas funciona local | Foi criado um arquivo por rota em `api/` | Volte a uma função só: `api/index.ts`. Ver [Arquitetura](#-arquitetura) |
| "Senha errada" num login que você jurava estar certo | A conta é por banco: trocar `DATABASE_URL` troca quem consegue entrar | `npx tsx scripts/check-db.ts` mostra quantas contas e admins existem naquele banco |
| Ninguém é admin | A regra do primeiro cadastro já foi gasta | `npx tsx scripts/conta.ts promover <email> --confirmar` |
| Esqueceu a senha | O app não tem recuperação por e-mail | `npx tsx scripts/conta.ts senha <email> --confirmar` |
| Em dev, o front não acha a API | O proxy do Vite aponta fixo para `localhost:3001` | Não mude `API_PORT` em desenvolvimento, ou ajuste o proxy em `vite.config.ts` |
| `npm test` falha com erro de versão do Node | Vitest 5 não roda em Node 20 | Suba para Node 22.12 ou mais novo. Ver [Pré-requisitos](#-começando) |
| Upload de escudo recusado | SVG não é aceito, e o limite é 64 KB decodificados | Use WebP, PNG ou JPEG. Ver [Arquitetura](#-arquitetura) |

---

## 📋 Contribuindo

Antes de abrir PR, os três passam: `npm run build`, `npm run lint`, `npm test`. Endpoint novo tem validação Zod. Funcionalidade que precisa aparecer em estatística depois não vive só em estado de componente.

O planejamento técnico, as regras de evolução e a dívida conhecida estão em **[AGENTS.md](./AGENTS.md)**.

---

<p align="center"><sub>Feito para tirar o "quem vai ficar com quem" do grupo do WhatsApp.</sub></p>
