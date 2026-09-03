# Sorteio da Pelada

App para organizar sorteio de times, acompanhar partidas e gerar estatisticas da pelada.

## Estado Atual

- Frontend em React + TypeScript + Vite.
- Backend em Node + Express + TypeScript.
- Banco planejado e configurado para Neon Postgres.
- ORM com Drizzle.
- Validacao de payloads com Zod.

## Fluxo do Produto

1. Colar a lista do WhatsApp.
2. Conferir jogadores, goleiros e pagamentos.
3. Avaliar jogadores novos com estrelas.
4. Sortear times equilibrados.
5. Editar times depois do sorteio.
6. Escolher quais times comecam jogando, manualmente ou por sorteio.
7. Configurar a partida por tempo limite ou limite de gols.
8. Registrar gols, placar final e historico.
9. Consultar estatisticas do dia e do mes.

## Estrutura

```text
src/
  components/        UI reutilizavel e etapas do fluxo atual
  hooks/             estado e integracao do frontend
  types/             tipos do dominio usados no frontend
  utils/             parser, normalizacao, balanceamento e formatacao

server/
  app.ts             app Express
  index.ts           entrada da API
  config/            variaveis de ambiente
  db/                client e schema Drizzle
  features/          rotas, validacoes e repositorios por feature

drizzle/             migracoes SQL geradas pelo Drizzle Kit
```

Veja [AGENTS.md](./AGENTS.md) para o planejamento tecnico e as regras de evolucao.

## Configurando Neon

Crie um arquivo `.env` a partir de `.env.example`:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST.neon.tech/DB?sslmode=require"
API_PORT=3001
```

Depois gere/aplique o schema:

```bash
npm run db:generate
npm run db:push
```

`db:generate` cria migracoes em `drizzle/`. `db:push` aplica o schema no Neon usando `DATABASE_URL`.

## Rodando Localmente

```bash
npm install
npm run dev
```

O comando sobe a API em `http://localhost:3001` e o Vite no endereco exibido no terminal.

## Deploy

O deploy mais simples roda um unico servico Node:

```bash
npm install
npm run build
npm start
```

Nesse modo:

- `npm run build` gera o frontend em `dist/`.
- `npm run build:api` compila a API TypeScript em `dist-server/`.
- `npm start` roda `node dist-server/server/index.js`.
- A API atende `/api/*`.
- O Express serve o frontend compilado para as demais rotas.
- O banco continua sendo o Neon via `DATABASE_URL`.

Variaveis necessarias no provedor:

```bash
DATABASE_URL="postgresql://..."
NODE_ENV="production"
PORT="3001"
```

Localmente, `API_PORT` continua aceito. Em deploy, prefira `PORT`, que e o padrao da maioria das plataformas.

## Verificacao

```bash
npm run build
npm run lint
```
