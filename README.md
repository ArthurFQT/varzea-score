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

**VárzeaScore** organiza o dia a dia de uma pelada de futebol amador: parte da lista bagunçada que alguém cola no grupo do WhatsApp e termina em times equilibrados, partida cronometrada, estatísticas e até torneio entre quatro times.

```mermaid
flowchart LR
    A["📋 Colar lista<br/>do WhatsApp"] --> B["✅ Conferir<br/>pagos / goleiros"]
    B --> C["⭐ Avaliar<br/>jogadores novos"]
    C --> D["🎲 Sortear<br/>times equilibrados"]
    D --> E["⚽ Jogo ao vivo<br/>gols e assistências"]
    E --> F["📊 Estatísticas<br/>e histórico"]
    D -.4 times.-> G["🏆 Torneio<br/>classificação + final"]
```

## ✨ Funcionalidades

| | |
|---|---|
| 📋 **Importação inteligente** | Cola a lista do grupo do WhatsApp e o app separa nomes, goleiros e confirmados automaticamente. |
| ⭐ **Avaliação por estrelas** | Jogador novo? Avalie de 1 a 5 estrelas para o sorteio equilibrar o nível dos times. |
| 🎲 **Sorteio equilibrado** | Distribui os jogadores por nível entre os times, com opção de editar manualmente depois. |
| 🧢 **Times e capitães** | Renomeie os times, escolha capitão e ajuste jogadores a qualquer momento. |
| ⚽ **Placar ao vivo** | Cronômetro ou limite de gols, registro de gol com autor e assistente, histórico de partidas. |
| 📊 **Estatísticas por período** | Artilharia e assistências com recorte de datas, retomando o sorteio mais recente automaticamente. |
| 🏆 **Modo torneio** | Quatro times, todos contra todos, tabela com saldo de gols e confronto direto, final para os dois melhores. |
| ☁️ **Histórico preservado** | Cada sorteio novo vira o "atual"; os anteriores continuam salvos no Neon. |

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
```

Depois gere/aplique o schema:

```bash
npm run db:generate   # cria migrações em drizzle/
npm run db:push       # aplica o schema no Neon usando DATABASE_URL
```

> Ao atualizar uma instalação existente, rode `npm run db:push` de novo para aplicar colunas novas (capitão, assistência, remoção com histórico preservado) antes de usar a versão mais recente da API.

## 🌐 Deploy

<details>
<summary><b>Vercel (recomendado)</b></summary>

O projeto já está configurado para a Vercel: o frontend é publicado como estático (Vite) e a API Express roda em uma Vercel Function atendendo `/api/*`.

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

Depois de alterar a variável, faça um novo deploy. Antes do primeiro uso, aplique o schema ao Neon a partir de um ambiente local com a mesma `DATABASE_URL` (`npm run db:push`). Use `/api/health` para confirmar que a função está respondendo.

</details>

<details>
<summary><b>Node tradicional</b></summary>

```bash
npm run build
npm start
```

O Express passa a servir o frontend de `dist/` e a API em `/api/*`. Configure `DATABASE_URL`, `NODE_ENV=production` e a porta fornecida pelo provedor (`PORT`; localmente também aceita `API_PORT`).

</details>

> ⚠️ **Acesso à API:** as rotas atuais não exigem autenticação — qualquer pessoa com acesso à aplicação pode usar as operações da API. Antes de compartilhar publicamente dados de jogadores, partidas ou torneios, adicione um mecanismo de autenticação/autorização.

## 📁 Estrutura do projeto

```text
src/
  components/        UI reutilizável e etapas do fluxo atual
  hooks/              estado e integração do frontend
  types/               tipos do domínio usados no frontend
  utils/                parser, normalização, balanceamento e formatação

server/
  app.ts               app Express
  index.ts             entrada da API
  config/               variáveis de ambiente
  db/                    client e schema Drizzle
  features/              rotas, validações e repositórios por feature

drizzle/               migrações SQL geradas pelo Drizzle Kit
```

Veja [AGENTS.md](./AGENTS.md) para o planejamento técnico e as regras de evolução do projeto.

## 🧪 Verificação

```bash
npm run build
npm run lint
```

## 🏆 Modo torneio

A tela **Torneio** exige quatro times com cinco jogadores cada. Ela organiza os seis jogos classificatórios na ordem definida, calcula a tabela por pontos, saldo de gols, gols marcados e confronto direto, e libera a final para os dois primeiros colocados. Antes do primeiro jogo, configure a duração das partidas classificatórias, a duração total da final e o limite de gols — cada partida termina ao atingir primeiro o tempo ou o limite de gols. Placares e gols ficam persistidos junto das partidas; regras, seleção dos times e associação entre jogos ficam salvas no navegador para retomar o torneio no mesmo dispositivo.

## 🧢 Times, gols e estatísticas

Na tela **Times**, edite o nome de cada equipe e escolha um capitão entre os jogadores daquele time — use **Salvar** para persistir as alterações. Remover um jogador do banco apenas o oculta da lista, preservando vínculos e histórico de partidas; importar ou cadastrar o jogador novamente o reativa. No placar ao vivo, o registro de gol guia o usuário pela seleção do time, autor do gol e, opcionalmente, assistente. As estatísticas aceitam um intervalo de datas, destacam os três primeiros da artilharia e do ranking de assistências e permitem expandir as colocações restantes.

O app retoma automaticamente o sorteio mais recente salvo no Neon, desde que tenha sido criado nas últimas 48 horas. Gerar outro sorteio cria um novo registro e passa a ser o atual; os anteriores continuam preservados.

---

<p align="center"><sub>Feito pra tirar o papo "quem vai ficar com quem" do grupo do WhatsApp.</sub></p>
