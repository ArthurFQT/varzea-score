# Evolução do Sistema — Peladas e Torneios

> Spec original, registrada em 28/11/2026. O plano de implementação está em
> `docs/superpowers/plans/2026-11-28-plataforma-eventos.md`.

Transformar a aplicação em uma plataforma completa para gerenciamento de peladas
e torneios de futebol, com gestão de jogadores, times, resultados, agendamentos e
identidade visual dos eventos. Aproveitar o que já existe, sem criar estruturas
duplicadas nem quebrar o que funciona.

## 1. Identidade visual e autenticação

- Logo real, com identidade visual própria e profissional.
- Telas de login e cadastro completamente melhoradas.
- Hierarquia visual, espaçamento, tipografia, responsividade e experiência de uso.
- Consistência visual entre todas as telas.
- Evitar aparência genérica de template ou de interface gerada por IA.

## 2. Usuários e banco de jogadores

Área de gerenciamento de usuários e jogadores:

- Listar e pesquisar jogadores.
- Visualizar informação e histórico de cada jogador.
- Gerenciar cadastro e informação dos jogadores.
- Gerenciar estrelas e pontuação: adicionar, remover, ajustar.
- Visualizar estatística e desempenho.
- Identificar jogadores mais bem avaliados e destaques.

Banco de jogadores permanente, reutilizável entre peladas e torneios, sem
recadastrar a mesma pessoa.

## 3. Gerenciamento de torneios

O administrador deve conseguir:

- Criar torneio com nome personalizado.
- Definir data e horário.
- Adicionar descrição e informações.
- Configurar regras personalizadas.
- Definir o formato do torneio.
- Cadastrar e gerenciar times participantes.
- Adicionar logo para cada time.
- Gerenciar resultados e classificação.
- Acompanhar o andamento.

Diferentes configurações de torneio, sem limite de um formato único.

## 4. Agendamento de peladas e torneios

A mudança mais importante. Hoje existe uma lógica de expiração de 48 horas que
precisa ser repensada.

Eventos agendados e permanentes, criáveis para datas futuras. Exemplo: criar um
torneio para 20/12, organizar peladas preparatórias antes, manter jogadores e
times salvos todo esse período, e consultar depois participantes e resultados.

Nada de evento, time ou jogador apagado automaticamente após 48 horas.

Cada evento tem ciclo de vida próprio: agendado, inscrições abertas, em
andamento, finalizado, cancelado. O histórico permanece disponível.

## 5. Dashboard administrativo

Centralizar o gerenciamento: visualizar todas as peladas e torneios, criar e
editar eventos, gerenciar participantes e times, acompanhar inscrições,
visualizar resultados, consultar eventos anteriores, identificar eventos
próximos, gerenciar links e listas.

Organizado de forma que seja fácil ver o que está acontecendo, o que está
agendado e o que já terminou.

## 6. Links individuais e integração com WhatsApp

Manter o link individual por pelada ou torneio, com página própria acessível
pelo link. Duas formas de gerenciar participantes:

**Por link:** o admin compartilha, os jogadores acessam a página, veem as
informações e participam conforme as regras de inscrição.

**Por lista do WhatsApp:** o admin gerencia manualmente — adiciona jogadores,
organiza e atualiza a lista, e compartilha as informações pelo WhatsApp.

Ninguém é obrigado a se cadastrar pelo link; o admin precisa de liberdade para
organizar na mão.

## 7. Times e identidade visual nos torneios

Cada time deve poder ter nome, logo ou escudo, lista de jogadores, informação de
participação, resultado e classificação. A logo aparece nas telas de torneio,
resultado, classificação e nos materiais visuais gerados.

## 8. Melhorias na tela de resultados

Mais visual e profissional: melhor apresentação dos times, logos, placar em
destaque, identificação de vencedores, destaque para campeão e vice, melhor
apresentação das estatísticas, histórico, e layout adequado para
compartilhamento. Precisa funcionar bem no celular.

## 9. Overlays e cards para compartilhamento

Sistema de geração de material visual para divulgar resultados, inspirado no
estilo do Strava.

- Overlay de campeão: logo, nome do time, identificação de campeão, nome do
  torneio, data.
- Overlay de vice-campeão: logo, nome do time, identificação, nome do torneio.
- Outras: melhor jogador, artilheiro, destaque do torneio, resultado de uma
  partida, classificação final.

Qualidade visual adequada para Stories e feed do Instagram, com
compartilhamento direto.

## 10. Diretrizes de implementação

Antes de desenvolver: analisar o projeto atual, mapear o que muda, identificar
mudanças de banco e relacionamento, entender a expiração de 48 horas, propor
arquitetura consistente para eventos, peladas, torneios, times e jogadores, e
identificar impacto no que já existe.

### Requisitos

- Não só visual: as funcionalidades precisam funcionar de verdade.
- Sem solução improvisada ou dado mockado na entrega final.
- Preservar os dados existentes e planejar migração.
- Boa separação de responsabilidades.
- Responsividade desde o início.
- Sem duplicidade de jogador ou time.
- Histórico dos eventos preservado.
- Escalável, sem complexidade desnecessária.

### Resultado esperado

Uma plataforma onde o administrador organiza toda a operação: do agendamento e
inscrição até times, resultados, classificação e divulgação dos campeões.
