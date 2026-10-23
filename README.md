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
5. Editar nomes dos times, escolher capitaes e ajustar os jogadores depois do sorteio.
6. Escolher quais times comecam jogando, manualmente ou por sorteio.
7. Configurar a partida por tempo limite ou limite de gols.
8. Registrar gols, placar final e historico.
9. Consultar estatisticas em qualquer intervalo de datas, com artilharia e assistencias.
10. Organizar torneios de quatro times, com classificacao e final.

O app retoma automaticamente o sorteio mais recente salvo no Neon, desde que tenha sido criado nas ultimas 48 horas. Gerar outro sorteio cria um novo registro e passa a ser o atual; os anteriores continuam preservados.

## Torneio

A tela **Torneio** exige quatro times com cinco jogadores cada. Ela organiza os seis jogos classificatorios na ordem definida, calcula a tabela por pontos, saldo de gols, gols marcados e confronto direto, e libera a final para os dois primeiros colocados. Antes do primeiro jogo, configure a duracao das partidas classificatorias, a duracao total da final e o limite de gols; cada partida termina quando atingir primeiro o tempo ou o limite de gols. Os placares e gols sao persistidos junto das partidas; as regras, a selecao dos times e a associacao entre jogos e partidas ficam salvas no navegador para retomar o torneio no mesmo dispositivo.

## Times, gols e estatisticas

Na tela **Times**, edite o nome de cada equipe e escolha um capitao entre os jogadores daquele time; use **Salvar** para persistir as alteracoes. Remover um jogador do banco apenas o oculta da lista, preservando os vinculos e o historico de partidas; importar ou cadastrar o jogador novamente o reativa. No placar ao vivo, o registro de gol guia o usuario pela selecao do time, autor do gol e, opcionalmente, assistente. As estatisticas aceitam um intervalo de datas, destacam os tres primeiros da artilharia e do ranking de assistencias e permitem expandir as colocacoes restantes.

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

Ao atualizar uma instalacao existente, aplique tambem as novas colunas de capitao e assistencia antes de usar os recursos:

```bash
npm run db:push
```

A remocao preservando o historico requer a coluna `players.in_player_database`. Aplique as migracoes atualizadas ao banco com `npm run db:push` antes de usar a versao nova da API.

## Rodando Localmente

```bash
npm install
npm run dev
```

O comando sobe a API em `http://localhost:3001` e o Vite no endereco exibido no terminal.

## Deploy em Vercel

O projeto esta configurado para deploy na Vercel. O frontend e publicado como arquivos estaticos do Vite, e a API Express roda em uma Vercel Function que atende `/api/*`.

```bash
vercel
```

Use `vercel --prod` para publicar diretamente em producao. Tambem e possivel conectar o repositorio Git ao projeto Vercel para publicar automaticamente cada push.

Na configuracao do projeto Vercel:

- Framework preset: **Vite**.
- Build command: `npm run build:web` (ja definido em `vercel.json`).
- Output directory: `dist` (ja definido em `vercel.json`).
- Root directory: a raiz deste repositorio.

Configure esta variavel em **Settings > Environment Variables** e selecione Production, Preview e/ou Development conforme necessario:

| Variavel | Valor |
| --- | --- |
| `DATABASE_URL` | Connection string do Neon, por exemplo `postgresql://usuario:senha@host/banco?sslmode=require` |

Depois de adicionar ou alterar a variavel, faca um novo deploy. Antes do primeiro uso, aplique o schema ao Neon a partir de um ambiente local configurado com a mesma `DATABASE_URL`:

```bash
npm run db:push
```

O endpoint `/api/health` pode ser usado para confirmar que a funcao esta respondendo. Localmente, `npm run dev` continua iniciando o Express em `localhost:3001` e o Vite com proxy da API.

### Deploy Node tradicional

O servidor compilado continua disponivel para plataformas que executam processos Node persistentes:

```bash
npm run build
npm start
```

Nesse modo, o Express serve o frontend de `dist/` e a API em `/api/*`. Configure `DATABASE_URL`, `NODE_ENV=production` e a porta fornecida pelo provedor (`PORT`; localmente tambem e aceito `API_PORT`).

> **Acesso a API:** as rotas atuais nao exigem autenticacao. Qualquer pessoa que possa acessar a aplicacao pode usar as operacoes da API. Antes de compartilhar publicamente dados de jogadores, partidas ou torneios, adicione um mecanismo de autenticacao/autorizacao apropriado.

## Verificacao

```bash
npm run build
npm run lint
```
