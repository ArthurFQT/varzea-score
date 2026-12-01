# Plataforma de Peladas e Torneios — Diagnóstico e Plano

> **Para quem for executar:** cada etapa é entregável por conta própria. Use `superpowers:executing-plans` por etapa. Os passos usam checkbox (`- [ ]`).

**Objetivo:** transformar o VárzeaScore de "uma pelada por vez" em uma plataforma de eventos agendados — peladas e torneios com ciclo de vida próprio, times persistentes com escudo, banco de jogadores reutilizável e material de divulgação.

**Arquitetura:** promover `signup_windows` a entidade `events` de primeira classe, que passa a ser a raiz de tudo que hoje pende de `draw_events`. Tirar o estado do torneio do `localStorage` e levá-lo para o banco. Introduzir `clubs` (times persistentes) separados de `teams` (escalação de um sorteio).

**Stack:** sem dependências novas no runtime. React 19 + Vite + Tailwind 4 no front, Express 5 + Drizzle + Neon no back, Zod nas bordas. Única adição é `vitest` em devDependencies (Etapa 1).

**Spec:** a mensagem "Evolução do Sistema — Peladas e Torneios" (10 seções), reproduzida em `docs/specs/2026-11-28-plataforma-eventos.md`.

---

## Parte I — Diagnóstico

Levantado lendo o código, rodando o app e exercitando a API contra o Neon de dev.

### O que já existe e deve ser aproveitado

| Área | Situação | Veredito |
|---|---|---|
| Banco de jogadores | `players` com chave estável, estrelas, posição, soft-delete (`in_player_database`) e vínculo opcional a `users` | **Já é permanente.** A seção 2 do spec é quase toda UI sobre o que já existe |
| Estatísticas de jogador | `playerHistoryRepository` já calcula peladas, jogos, V/E/D, gols e assistências | Reaproveitar, não reescrever |
| Classificação de torneio | `calculateTournamentStandings` é função pura, fora do React | Reaproveitar |
| Cards de compartilhamento | `storyCard.ts` (383 linhas, canvas 2D) + `useShareImage` com Web Share API | **A seção 9 não começa do zero** |
| Design system | Tokens em `index.css` com paleta clara e escura, Teko/Archivo/Space Mono | Base sólida; falta a marca |
| Autenticação e papéis | Sessão em cookie, `requireAdmin` reconsultando o banco | Nada a mudar |

### Os cinco problemas reais

**1. A expiração de 48h não apaga nada.**

É uma única linha, `drawRepository.ts:77`:

```sql
where created_at >= now() - interval '48 hours'
```

Ela vive só em `getLatestDraw()`, que atende `GET /api/draws/current`. Nenhum dado é apagado — todos os sorteios, times, partidas e gols continuam no banco para sempre, e `GET /api/draws` lista todos. O que esse filtro faz é decidir **qual sorteio o app retoma sozinho ao abrir**.

Então o pedido "não quero que sejam apagados após 48 horas" já está atendido pelos dados. O problema verdadeiro é outro, e é mais sério: **não existe o conceito de "evento selecionado"**. O app só sabe abrir "o mais recente"; não há como dizer "quero trabalhar no torneio do dia 20/12". Criar um evento futuro hoje é possível, mas ele some da tela até virar o mais recente. É isso que a Etapa 2 resolve — substituindo o filtro de tempo por seleção explícita, não aumentando as 48h.

**2. O torneio vive no `localStorage` do navegador.**

`useTournamentState.ts:36` lê e `:87` grava `tournament:${drawEventId}`. Regras, seleção de times e a associação entre jogo e partida não existem no banco. Consequências: trocou de celular, perdeu o torneio; o admin não consegue acompanhar de outro aparelho; e nada disso aparece na página pública. As partidas e os gols *estão* no banco — só o chaveamento que os amarra é que não está.

**3. O torneio é um formato só, fixo em código.**

`tournament.ts:26` devolve lista vazia se não houver exatamente 4 times, e os 6 jogos da fase são literais escritos à mão. "Diferentes configurações" exige gerar o chaveamento em vez de listá-lo.

**4. Times são descartáveis.**

`teams` pende de `draw_event_id` com `on delete cascade` e carrega nome, cor e capitão daquele sorteio. Não existe time que atravesse eventos, então não há onde pendurar escudo, histórico ou elenco fixo. As seções 3 e 7 do spec precisam de uma entidade nova.

**5. Não há infraestrutura de upload.**

Nenhuma dependência de upload, nenhum storage de blob, e o deploy é uma função serverless sem disco persistente. Escudos de time e a logo do sistema precisam de uma decisão explícita (ver D4).

### Riscos de regressão

- `teams` com cascade: qualquer mexida em `draw_events` arrisca apagar histórico de partida. Toda migração aqui é aditiva.
- `players.key` é a chave primária e é derivada do nome normalizado. Renomear jogador não troca a chave — e **salvar um sorteio sobrescreve `players.name` e `players.stars`** a partir do payload (`drawRepository.ts:238-246`). Qualquer tela nova que poste um sorteio herda essa armadilha.
- O histórico de migrations bifurcou entre `main` e `v2`; o projeto usa `db:push`, não `migrate`.

---

## Parte II — Decisões de arquitetura

### D1. `signup_windows` vira `events`

A tabela já tem `title`, `event_type` (`pelada|tournament`), `scheduled_at`, `format_notes`, `status`, `line_limit`, `goalkeeper_limit`, `draw_event_id` e `created_by_user_id`. Isso é 80% do que o spec chama de evento. Criar uma tabela `events` paralela duplicaria o conceito e quebraria as inscrições.

**Decisão:** renomear `signup_windows` → `events`, trocar o enum de status e inverter o dono da relação com o sorteio.

Hoje `signup_windows.draw_event_id → draw_events`. Invertendo para `draw_events.event_id → events`, um evento passa a comportar vários sorteios (as "peladas preparatórias" do exemplo do spec), e o sorteio deixa de ser a raiz.

Ciclo de vida, substituindo `open|closed`:

```
scheduled → signups_open → in_progress → finished
                 ↘            ↙
                   cancelled
```

A migração mapeia `open → signups_open` e `closed → finished`.

### D2. Seleção explícita de evento, sem janela de tempo

`GET /api/draws/current` passa a ser `GET /api/events/:id/draws/current`, e a tela guarda o evento escolhido. O filtro de 48h sai inteiro.

Para não piorar a vida de quem só quer tocar a pelada de hoje, o dashboard destaca o evento "ativo" — o `in_progress`, ou o `signups_open` mais próximo da data. Conveniência de UI, não regra de banco.

### D3. `clubs` separado de `teams`

Duas coisas diferentes com o mesmo nome hoje:

- **`clubs`** (novo, persistente): nome, escudo, cores. Atravessa eventos.
- **`teams`** (existente, efêmero): a escalação de um sorteio. Ganha `club_id` opcional.

Separar preserva todo o histórico de partidas, que aponta para `teams.id`. Um sorteio de pelada continua gerando times sem clube; um torneio amarra cada time a um clube e herda escudo e cores.

### D4. Escudo como WebP em coluna `text`, limitado a 64 KB

Sem disco e sem storage de blob, as opções eram Vercel Blob (serviço novo, outra credencial, outro ponto de falha) ou o próprio Postgres. Um escudo exibido no máximo a 256px, reamostrado e comprimido para WebP no browser antes de subir, fica na casa das dezenas de KB.

**Decisão:** `clubs.crest` como `text` com data URI, teto de 64 KB validado no Zod, redimensionamento via canvas no cliente. Zero infraestrutura nova. Se um dia virar galeria de fotos, aí sim troca-se por object storage — a coluna isola essa mudança.

### D5. Chaveamento gerado, não escrito à mão

`buildTournamentFixtures` passa a gerar round-robin por round-robin circle method, para qualquer número de times de 3 a 8, com turno único ou ida e volta, e fase final configurável (nenhuma, final, ou semi + final). Os 6 jogos de hoje viram o caso particular de 4 times.

### D6. Estado do torneio no banco

Tabelas `tournament_fixtures` (jogo do chaveamento, com os times e o vínculo opcional à `matches`) e as regras no próprio `events`. O `useTournamentState` deixa de ler `localStorage` e passa a ler a API; na primeira carga, se achar estado antigo no `localStorage`, migra e limpa.

### D7. Vitest para a lógica de domínio

O spec exige "funcionar de verdade" e proíbe mock na entrega. Hoje não há runner de teste, e a Definition of Done é `build` + `lint`. Chaveamento, classificação, transições de estado e capacidade de inscrição são lógica pura e densa em casos de borda — exatamente o que não dá para validar clicando.

**Decisão:** `vitest` em devDependencies, `npm test`, cobrindo só `src/utils/**` e `server/features/**/*.pure.ts`. Sem testar componente nem rota, que continuam verificados por build, lint e passada no app.

---

## Parte III — Etapas

Cada etapa é mergeável na `v2` sozinha e deixa o app funcionando.

| # | Etapa | Entrega | Spec |
|---|---|---|---|
| 1 | Fundação de testes e marca | `npm test`, logo real, login e cadastro redesenhados | §1, §10 |
| 2 | Eventos e ciclo de vida | `events`, estados, fim das 48h, seleção explícita | §4 |
| 3 | Dashboard administrativo | visão de agendados / em andamento / finalizados, CRUD de evento | §5 |
| 4 | Banco de jogadores | busca, perfil, estrelas, destaques | §2 |
| 5 | Clubes e escudos | `clubs`, upload de escudo, vínculo com times | §7 |
| 6 | Torneios de verdade | chaveamento gerado, estado no banco, formatos | §3 |
| 7 | Resultados e overlays | página de evento, página pública por link, cards de campeão | §6, §8, §9 |

Ordem não é negociável em três pontos: a Etapa 2 é pré-requisito de 3, 6 e 7; a 5 é pré-requisito da 6; a 1 entrega o runner que as demais usam.

---

## Etapa 1 — Fundação de testes e identidade visual

**Entrega:** `npm test` rodando, marca própria no lugar do ícone genérico, telas de login e cadastro reconstruídas.

**Arquivos:**
- Criar: `vitest.config.ts`, `src/utils/__tests__/balanceTeams.test.ts`, `src/utils/__tests__/tournament.test.ts`, `src/utils/__tests__/parseWhatsappList.test.ts`
- Criar: `src/components/ui/Wordmark.tsx`, `public/logo.svg`, `public/og-image.png`
- Modificar: `package.json` (script `test`, devDependency `vitest`), `src/components/ui/Logo.tsx`, `src/components/auth/LoginScreen.tsx`, `index.html`, `public/favicon.svg`

**Interfaces:**
- Produz: `Logo({ size?, variant?: "mark" | "lockup", className? })` e `Wordmark({ size?, className? })`, usados por `AppHeader`, `PublicShell`, `LoginScreen` e `Landing`.

- [ ] **Passo 1: instalar o runner**

`npm i -D vitest`, e em `package.json` o script `"test": "vitest run"`. `vitest.config.ts` com `environment: "node"` e `include: ["src/**/*.test.ts", "server/**/*.test.ts"]`.

- [ ] **Passo 2: escrever os testes que falham para a lógica existente**

Três arquivos cobrindo o que já existe, para travar o comportamento atual antes de qualquer refatoração posterior:

```ts
// balanceTeams
test("distribui jogadores por nível entre os times", ...)       // soma de estrelas não difere em mais de 1 entre times
test("respeita goleiros quando useGoalkeepers está ligado", ...) // um goleiro por time antes de completar a linha
test("devolve times vazios quando não há jogadores", ...)

// tournament
test("gera 6 jogos de fase para 4 times", ...)                   // comportamento atual, congelado
test("devolve lista vazia para 3 times", ...)                    // comportamento atual; a Etapa 6 troca esta asserção
test("ordena classificação por pontos, saldo e confronto direto", ...)

// parseWhatsappList
test("separa nome, goleiro e confirmado de uma lista colada", ...)
test("ignora numeração e emojis no começo da linha", ...)
test("não duplica quem aparece duas vezes", ...)
```

- [ ] **Passo 3: rodar e ver falhar ou passar**

`npm test`. Os que passarem de primeira estão corretos e viram rede de segurança. Qualquer um que falhe aponta divergência entre o que o código faz e o que se espera — **não corrija o código nesta etapa**; ajuste a asserção para o comportamento real e abra uma linha em "Known Issues" do AGENTS.md.

- [ ] **Passo 4: desenhar a marca**

Substituir o ícone atual (bola de traço genérica, `Logo.tsx`) por uma marca própria em SVG. Requisitos, não sugestões: legível a 16px no favicon e a 512px no og-image; monocromática por padrão, herdando `currentColor`; funcionando sobre fundo claro e escuro; sem gradiente e sem degradê, porque ela é rasterizada no canvas dos cards de compartilhamento.

Direção: o projeto é várzea, não Champions League. A paleta já é verde campo (`--brand`) com âmbar (`--accent`), e a display é Teko, condensada e esportiva. A marca deve conversar com isso — algo construído a partir de um "V" que também leia como bandeira de escanteio ou meio-campo, não mais uma bola.

Entregar: `Logo` (só o símbolo) e `Wordmark` (símbolo + "VárzeaScore" em Teko), além de `public/logo.svg` e `public/favicon.svg`.

- [ ] **Passo 5: reconstruir login e cadastro**

Hoje é um card centrado, sem hierarquia e com o campo de senha mal destacado. Reconstruir com: layout de duas colunas em desktop que colapsa para uma em telas estreitas, a marca com respiro, erro de validação por campo em vez de alerta global, estado de carregando no botão, e o seletor "Entrar / Criar conta" como segmento de verdade.

No cadastro, o "Quem é você?" é o passo mais importante e hoje é um `<select>` comum com 38 nomes. Trocar por campo de busca com filtro, mais a saída explícita "não estou na lista".

Remover o prefill de dev do formulário de cadastro — ele só faz sentido no login, e no cadastro garante um 409.

- [ ] **Passo 6: verificar**

`npm run build`, `npm run lint` e `npm test` passando. Subir o app e percorrer: landing, login com credencial errada (erro por campo), login válido, cadastro com busca de nome, cadastro sem estar na lista. Conferir em 400px de largura.

- [ ] **Passo 7: commit**

```bash
git add -A && git commit -m "feat(ui): marca própria, login e cadastro reconstruídos, vitest"
```

---

## Etapa 2 — Eventos e ciclo de vida

**Entrega:** `events` como raiz, cinco estados, fim do filtro de 48h, seleção explícita de evento. Esta é a etapa que destrava o resto.

**Arquivos:**
- Criar: `server/features/events/{eventRepository,eventRoutes,eventSchemas,eventLifecycle.pure.ts}`, `server/features/events/__tests__/eventLifecycle.test.ts`, `src/utils/eventApi.ts`, `src/context/EventContext.tsx`
- Modificar: `server/db/schema.ts`, `server/app.ts`, `server/features/draws/drawRepository.ts:72-85`, `server/features/signups/*` (passa a consumir `events`), `src/hooks/useDrawFlow.ts`
- Migração: `drizzle/0009_events.sql`

**Interfaces:**
- Produz: `EventStatus = "scheduled" | "signups_open" | "in_progress" | "finished" | "cancelled"`; `canTransition(from: EventStatus, to: EventStatus): boolean`; `listEvents(filter: { status?: EventStatus[] }): Promise<EventSummary[]>`; `getActiveEvent(): Promise<EventSummary | null>`.
- Consome: nada das etapas anteriores.

- [ ] **Passo 1: testes da máquina de estados**

```ts
test("permite scheduled -> signups_open", ...)
test("permite signups_open -> in_progress", ...)
test("permite cancelar de qualquer estado não finalizado", ...)
test("recusa finished -> qualquer coisa", ...)       // histórico é imutável
test("recusa in_progress -> scheduled", ...)         // não se volta no tempo
```

- [ ] **Passo 2: rodar e ver falhar** — `npm test`, erro de módulo inexistente.

- [ ] **Passo 3: implementar `canTransition` em `eventLifecycle.pure.ts`**

Tabela de adjacência explícita, não condicional encadeada. `finished` e `cancelled` são terminais.

- [ ] **Passo 4: rodar e ver passar.**

- [ ] **Passo 5: migração aditiva**

`0009_events.sql`, nesta ordem:

```sql
alter type signup_window_status rename to event_status;   -- preserva os dados
alter table signup_windows rename to events;
-- novos valores do enum, depois UPDATE mapeando open->signups_open, closed->finished
alter table draw_events add column event_id uuid references events(id) on delete set null;
-- backfill: draw_events.event_id a partir do events.draw_event_id existente
-- events.draw_event_id fica por ora; remover só na Etapa 3, depois do backfill validado
```

`on delete set null`, nunca cascade: apagar evento não pode levar histórico de partida junto.

- [ ] **Passo 6: rotas**

`GET /api/events` (filtro por status), `POST /api/events`, `PATCH /api/events/:id`, `PATCH /api/events/:id/status` (validando por `canTransition`), `GET /api/events/:id`. As rotas de inscrição passam a pendurar em `/api/events/:id/signups`, mantendo as antigas respondendo com 308 por uma versão.

- [ ] **Passo 7: remover as 48h**

Apagar o `where created_at >= now() - interval '48 hours'` de `drawRepository.ts:77`. `getLatestDraw()` vira `getCurrentDrawForEvent(eventId)`. `EventContext` guarda o evento escolhido, com `getActiveEvent()` como padrão na primeira carga.

- [ ] **Passo 8: verificar sem perder dado**

Antes: anotar contagem de `draw_events`, `teams`, `matches`, `goals` e `signups`. Depois da migração: mesmas contagens, e todo `signup_window` virou `event` com status mapeado. Percorrer no app: abrir pelada antiga, ver times e placares intactos.

- [ ] **Passo 9: commit.**

---

## Etapas 3 a 7 — escopo fechado, tarefas na execução

As quatro primeiras etapas fixam a fundação; detalhar passo a passo as três últimas agora seria planejar sobre interfaces que ainda não existem. Cada uma recebe seu detalhamento ao ser iniciada, seguindo o mesmo formato. O escopo, esse sim, está fechado:

**Etapa 3 — Dashboard.** Substitui a entrada atual do admin. Três faixas: em andamento, agendados (ordenados por data) e finalizados (paginados). Criar e editar evento em modal, com data, formato, limites e descrição. Ações rápidas por cartão: abrir inscrições, iniciar, finalizar, copiar link. Remove `events.draw_event_id`, já substituída por `draw_events.event_id`.

**Etapa 4 — Banco de jogadores.** Tela própria, saindo do painel lateral atual. Busca por nome com normalização de acento (reaproveitar `normalize.ts`), ordenação por estrelas, gols e aproveitamento. Perfil com o histórico que `playerHistoryRepository` já calcula. Edição de estrelas em lote. Painel de destaques: artilheiro, melhor aproveitamento, mais presente. Expõe `GET /api/players/:key/stats` reusando o repositório existente.

**Etapa 5 — Clubes e escudos.** `clubs` (nome, escudo, cores primária e secundária), `teams.club_id` opcional, CRUD de clube, upload com reamostragem para 256px e WebP no cliente, teto de 64 KB no Zod. Escudo aparece em escalação, placar e classificação.

**Etapa 6 — Torneios.** `buildTournamentFixtures` generalizada por circle method para 3 a 8 times, turno único ou ida e volta, fase final configurável. `tournament_fixtures` no banco com vínculo opcional a `matches`. `useTournamentState` migra o que houver no `localStorage` na primeira carga e passa a ler a API. Regras por evento, não por dispositivo.

**Etapa 7 — Resultados e divulgação.** Página pública por evento em `/evento/:id`, com inscrição por link para quem tem conta e lista manual para quem o admin adiciona na mão. Reformulação do `/resultados` com escudo, placar em destaque, campeão e vice. Overlays em cima do `storyCard.ts` existente: campeão, vice, artilheiro, destaque e resultado de partida, em 1080×1920 para Stories e 1080×1350 para feed, compartilhados pelo `useShareImage` que já existe.

---

## Restrições globais

- Sem dependência nova em produção. A única adição é `vitest` em devDependencies.
- Uma função serverless só: nada de arquivo novo em `api/`.
- `DATABASE_URL` e `JWT_SECRET` exigidos em todo ambiente.
- Toda migração é aditiva e reversível; `on delete set null` em qualquer referência nova a `events` ou `clubs`.
- `db:push`, nunca `drizzle-kit migrate`.
- Arquivo acima de 250 linhas deve ser dividido.
- Mobile primeiro: toda tela nova precisa funcionar a 400px antes de ser considerada pronta.
- Texto de interface em português do Brasil.

## Pontos de atenção para revisão

Casos que o spec implica mas nenhuma tarefa exercita naturalmente, e que mordem o usuário se ficarem de fora:

1. **Evento cancelado com partidas já jogadas.** Cancelar não pode apagar nem esconder resultado — o histórico continua consultável. Teste na Etapa 2.
2. **Dois eventos em andamento ao mesmo tempo.** Nada impede, e o dashboard precisa lidar; `getActiveEvent()` tem que ser determinística, não "o primeiro que vier". Teste na Etapa 2.
3. **Jogador na lista de espera quando uma vaga abre.** Alguém desiste e o primeiro da fila precisa ser promovido; hoje `withdrawSignup` não promove ninguém. Teste na Etapa 3.
4. **Escudo que não é imagem, ou de 10 MB.** O Zod precisa recusar por tipo e por tamanho antes de chegar ao banco. Teste na Etapa 5.
5. **Torneio com número ímpar de times.** O circle method exige um "bye"; sem isso, um time joga duas vezes na mesma rodada. Teste na Etapa 6.

## Definition of Done por etapa

- `npm run build`, `npm run lint` e `npm test` passam.
- Endpoint novo tem validação Zod.
- Nenhuma funcionalidade depende de estado só de componente se precisa aparecer em estatística depois.
- Tela nova verificada a 400px.
- Contagem de linhas das tabelas existentes inalterada após qualquer migração.
- README e AGENTS.md refletem o que mudou.
