# ⚽ Sorteio da Pelada

App web para organizar o sorteio de times de uma pelada semanal: cole a lista
de confirmados do grupo do WhatsApp, o app separa quem pagou, cruza os nomes
com um ranking de habilidade (1 a 5 estrelas) salvo localmente e sorteia
times equilibrados — prontos para copiar e colar de volta no grupo.

## Como funciona

1. **Colar lista** — cole o texto exatamente como sai do WhatsApp (com
   numeração, "PAGO", ✅, seção de goleiros e lista de espera).
2. **Conferir** — o parser identifica jogadores, goleiros e quem está
   marcado como pago. Tudo fica editável: dá pra incluir/excluir, corrigir
   nomes e adicionar alguém manualmente.
3. **Notas** — quem já tem estrelas salvas de peladas anteriores aparece
   direto no ranking; quem é novo, o app pede uma nota de 1 a 5.
4. **Times** — você escolhe quantos jogadores por time, e o app calcula
   quantos times formar e distribui todo mundo (incluindo goleiros) de
   forma equilibrada pela soma de estrelas. É possível sortear de novo a
   qualquer momento e copiar o resultado formatado para o WhatsApp.

O banco de jogadores fica salvo no `localStorage` do navegador, então as
notas persistem de uma pelada para a outra sem precisar de backend. Como
isso é por navegador/dispositivo, o painel "Jogadores" tem botões para
**exportar** o banco como `.json` e **importar** o `.json` de outra pessoa —
é assim que o ranking é compartilhado entre quem organiza a pelada em
aparelhos diferentes. Ao importar, jogadores novos são adicionados e os que
já existem têm a nota atualizada pela do arquivo, sem apagar ninguém.

## Stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/) como build tool
- [Tailwind CSS v4](https://tailwindcss.com/) para estilos
- [lucide-react](https://lucide.dev/) para ícones

## Estrutura do projeto

```
src/
├── components/
│   ├── steps/            # Um componente por etapa do fluxo (colar, conferir, notas, times)
│   ├── StarPicker.tsx     # Seletor de estrelas reutilizável
│   ├── StepIndicator.tsx  # Indicador visual de progresso
│   └── PlayerDatabasePanel.tsx  # Painel para editar o banco de jogadores salvo
├── hooks/
│   └── usePlayerDatabase.ts  # Estado + persistência do banco de jogadores
├── utils/
│   ├── parseWhatsappList.ts  # Parser da lista colada do WhatsApp
│   ├── balanceTeams.ts       # Algoritmo de balanceamento de times por estrelas
│   ├── shareText.ts          # Formatação do texto final para o WhatsApp
│   ├── normalize.ts          # Normalização de nomes para casar com o banco
│   └── playerStorage.ts      # Camada de persistência (localStorage)
├── types/
│   └── player.ts          # Tipos centrais do domínio
└── App.tsx                # Orquestra o fluxo entre as etapas
```

A lógica de domínio (parsing, balanceamento, persistência) fica isolada em
`utils/` e `hooks/`, sem depender de React — o que facilita testar e reusar
cada parte separadamente dos componentes visuais.

## Rodando localmente

```bash
npm install
npm run dev
```

## Build de produção

```bash
npm run build
```

Gera os arquivos estáticos em `dist/`, prontos para deploy em qualquer
hospedagem estática (Vercel, Netlify, GitHub Pages etc.).
