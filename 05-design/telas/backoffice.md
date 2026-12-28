---
id: TELAS-BKO
status: aprovado
deriva_de: [01-requisitos-funcionais/05-backoffice, 05-design/design-system, 05-design/design-system/componentes, 03-arquitetura/01-sistema/02-decisoes-adr/0060-identidade-dos-operadores-sso-passkey-e-mfa, 03-arquitetura/01-sistema/02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes]
afeta: [web-admin-app]
atualizado: 2026-12-24
---

# Telas do backoffice v1

> **Aprovadas** na rodada `2026-12-13-r02` do módulo 05: 2 componentes, 9 telas e 3 fluxos.

Protótipo navegável do painel do módulo [`05-backoffice`](../../01-requisitos-funcionais/05-backoffice/README.md), aprovado na rodada r01 (2026-12-13). O painel é o `web-admin-app` (`admin.my-family-pal.com`), usado só pela equipe e só no computador.

Design é nível 4: o protótipo **não cria requisitos**. Tudo o que ele mostra vem dos 57 RFs e das regras aprovadas; onde o desenho precisou escolher algo que os requisitos não dizem, a escolha está em [Pontos a confirmar](#pontos-a-confirmar).

## Como abrir

```sh
python3 -I -m http.server 8000    # na pasta 05-design
```

Abra `http://localhost:8000/telas/3-aprovado/backoffice/Busca/Busca.dc.html`. Parâmetros: `?state=<id>&theme=system|light|dark&size=compact|medium|expanded|large&papel=admin|suporte|curador|leitura`. A navegação lateral leva de uma tela a outra e mostra só os destinos do papel escolhido.

## Princípios do desenho

1. **Tela de computador, densa e calma.** O painel é feito para 1024 px ou mais (`expanded` e `large`). Usa a navegação lateral expandida com o nome do operador e do papel no rodapé, e a faixa "Backoffice · dev" no topo para nunca confundir os ambientes. Abaixo de 1024 px aparece um aviso e as tabelas rolam na horizontal: não há layout de celular.
2. **Tabelas no lugar de cartões.** Listas de usuários, membros, itens, lotes e eventos usam o componente novo [DataTable](../design-system/componentes/3-aprovado/DataTable/README.md), com a variante compacta para a trilha e as prévias de lote, e as colunas "antes" e "depois" marcadas.
3. **Um clique, sem diálogo modal.** As ações sobre famílias e contas usam o componente novo [InlineConfirm](../design-system/componentes/3-aprovado/InlineConfirm/README.md): o botão abre uma confirmação curta presa a ele, com o motivo e "Confirmar" (BKO-P-22). As reversíveis mostram "Desfazer" por 10 segundos num Snackbar; as irreversíveis usam a variante de perigo e pedem a passkey (RF-BKO-ACESSO-004).
4. **Dado sensível escondido por padrão.** Na ficha da família, metas, restrições, diário, treinos, objetivos e medidas aparecem como "Oculto" até o operador revelar com motivo, por 30 minutos (BKO-P-14). Dados de dependente ganham a marca "Dado de dependente".
5. **O papel decide o que aparece.** Suporte, Curador e Leitura veem menos destinos e menos botões (RF-BKO-ACESSO-007); os estados `leitura` mostram o caso.
6. **Mesmo vocabulário do app da família.** Família de Guilherme, Marina, Pedro, Ana e Lia são as mesmas pessoas de exemplo dos outros módulos; os e-mails são `@exemplo.com`.

## Telas

| # | Tela | O que mostra | Estados | Requisitos |
|---|---|---|---|---|
| 1 | [Entrar](3-aprovado/backoffice/Entrar/README.md) | Login com passkey, primeiro acesso, código do autenticador, recuperação, aprovação de uma ação pedida pelo MCP, reautenticação, sessão encerrada | 8 | RF-BKO-ACESSO-001 a -005, -008; RF-BKO-MCP-001 |
| 2 | [Busca](3-aprovado/backoffice/Busca/README.md) | Busca de usuários e famílias com filtros | 4 | RF-BKO-VISAO-001; RF-BKO-ACESSO-007 |
| 3 | [FichaUsuario](3-aprovado/backoffice/FichaUsuario/README.md) | Conta, família, linha do tempo e as ações sobre a conta (bloquear, encerrar sessões, exportar, excluir, liberar e retirar o MCP) | 16 | RF-BKO-VISAO-002, -006; RF-BKO-ACAO-001, -003, -007, -008, -009; RF-BKO-MCPMEM-001, -002 |
| 4 | [FichaFamilia](3-aprovado/backoffice/FichaFamilia/README.md) | Membros, dados por módulo com revelação, uso do assistente, exceção de teto e pausa, ações sobre a família e os membros | 19 | RF-BKO-VISAO-003 a -005; RF-BKO-ACAO-002, -004 a -006, -009; RF-BKO-USOIA-003, -005, -007 |
| 5 | [Catalogo](3-aprovado/backoffice/Catalogo/README.md) | Catálogo base, ficha do item com versões, correção pela tela, sugestões das famílias | 7 | RF-BKO-CATBASE-001, -005, -006, -008 |
| 6 | [Lotes](3-aprovado/backoffice/Lotes/README.md) | Envio de arquivo, prévia com erros, aplicação, acompanhamento, retomada e desfazer | 10 | RF-BKO-CATBASE-002 a -004, -007, -008 |
| 7 | [UsoDoAssistente](3-aprovado/backoffice/UsoDoAssistente/README.md) | Custo do mês, teto padrão, limites por pedido, exceções por família, histórico, membros com acesso ao MCP, pausas, alertas e confirmações por ferramenta | 13 | RF-BKO-USOIA-001, -002, -004 a -008; RF-BKO-MCPMEM-003 |
| 8 | [Trilha](3-aprovado/backoffice/Trilha/README.md) | Trilha de auditoria com filtros, detalhe e exportação | 3 | RF-BKO-AUDIT-001 a -003 |
| 9 | [Operadores](3-aprovado/backoffice/Operadores/README.md) | Equipe, papéis, convite, desativação, redefinição dos métodos e clientes MCP e API | 11 | RF-BKO-ACESSO-006 a -008; RF-BKO-MCP-007 |
| 10 | [MinhaConta](3-aprovado/backoffice/MinhaConta/README.md) | Conexões abertas com o login do próprio operador, com a saída de uma ou de todas, e a troca das próprias passkeys | 9 | RF-BKO-MCP-007; RF-BKO-ACESSO-003; RF-BKO-ACESSO-008 |

Os outros 15 RFs (API-001 a -009, MCP-002 a -006 e -008) não têm tela: são a API de gestão e as ferramentas do MCP, que fazem o mesmo que as telas acima por outro canal. Na matriz de rastreabilidade eles aparecem como `sem tela (API e MCP)`.

## Componentes

Aprovados e reaproveitados: [NavigationRail](../design-system/componentes/3-aprovado/NavigationRail/README.md) (expandido), [Button](../design-system/componentes/3-aprovado/Button/README.md), [Field](../design-system/componentes/3-aprovado/Field/README.md), [Chip](../design-system/componentes/3-aprovado/Chip/README.md), [Card](../design-system/componentes/3-aprovado/Card/README.md), [Badge](../design-system/componentes/3-aprovado/Badge/README.md), [Banner](../design-system/componentes/3-aprovado/Banner/README.md), [Avatar](../design-system/componentes/3-aprovado/Avatar/README.md), [Sheet](../design-system/componentes/3-aprovado/Sheet/README.md) (diálogo), [Snackbar](../design-system/componentes/3-aprovado/Snackbar/README.md), [ProgressBar](../design-system/componentes/3-aprovado/ProgressBar/README.md), [StatGroup](../design-system/componentes/3-aprovado/StatGroup/README.md), [SegmentedControl](../design-system/componentes/3-aprovado/SegmentedControl/README.md) (abas), [EmptyState](../design-system/componentes/3-aprovado/EmptyState/README.md).

Novos, aprovados na rodada r02 do 05 (2026-12-13): [DataTable](../design-system/componentes/3-aprovado/DataTable/README.md) e [InlineConfirm](../design-system/componentes/3-aprovado/InlineConfirm/README.md).

O shell comum (navegação por papel, operador de exemplo, grade da página) está em [`_compartilhado/bko-proto.js`](_compartilhado/bko-proto.js) e [`_compartilhado/bko-proto.css`](_compartilhado/bko-proto.css), só para os protótipos.

## Fluxos

- [01. Atender um pedido de suporte](../fluxos/3-aprovado/backoffice/01-atender-suporte/README.md): busca, ficha, revelar, ação de um clique, desfazer.
- [02. Corrigir o catálogo em lote](../fluxos/3-aprovado/backoffice/02-lote-do-catalogo/README.md): envio, prévia, aplicação, desfazer.
- [03. Calibrar o uso do assistente](../fluxos/3-aprovado/backoffice/03-calibrar-assistente/README.md): visão do mês, teto, limites, exceção.

## Pontos a confirmar

Escolhas do desenho que os requisitos não fixam. Aceitas como propostas na aprovação da rodada r02 (2026-12-13, mensagem "aprovado" do responsável na thread do projeto).

1. **Faixa do ambiente:** "Backoffice · dev" no topo da navegação, em amarelo; em produção, "Backoffice · prod" em vermelho.
2. **Ficha da família como página e não painel lateral:** a ficha do membro aparece dentro da ficha da família, numa tabela por módulo, em vez de uma tela por membro. A ficha do usuário cuida só da conta.
3. **Ações por membro fora da tabela:** os botões de promover, cancelar convite e remover ficam abaixo da tabela de membros e agem sobre o membro selecionado, para a tabela não virar uma fileira de botões.
4. **Exceção de teto em diálogo:** é a única ação de família que pede valores (teto, data, motivo), por isso usa diálogo e não InlineConfirm.
5. **Trilha com detalhe ao lado:** em `large`, o detalhe do evento fica à direita da tabela; em `expanded`, abaixo.
6. **Sem layout de celular:** em `compact` e `medium` o painel só mostra o aviso "Tela estreita" e uma coluna com rolagem horizontal nas tabelas. Ações irreversíveis continuam funcionando, mas o desenho não foi otimizado para toque (responde à pergunta 5 de `adaptatividade.md` junto com o DataTable compacto).

### Acesso ao MCP para membros

Escolhas do desenho de 2026-12-22, aprovadas na rodada r07 do módulo 05 (DEC-944).

1. **Liberar e retirar na ficha do usuário:** um cartão "Acesso ao MCP", com a confirmação curta das outras ações. A ficha da família não ganha botão nenhum.
2. **Lista na tela Uso do assistente:** uma aba "Acesso ao MCP", em vez de um destino novo na navegação. Suporte e Leitura abrem a tela para consultar essa aba.
3. **Dependente:** o estado `mcpDependente` mostra Lia com conta vinculada. Sem conta, ela não tem ficha de usuário, e a ação não aparece.

### Pausa do assistente e confirmação a mais

Escolhas do desenho de 2026-12-23, aprovadas na rodada r08 do módulo 05.

1. **Pausar e retomar na ficha da família:** no cartão "Assistente neste mês", num diálogo que escolhe a família toda ou um adulto. A lista e os alertas ficam na tela Uso do assistente, na aba "Pausas e alertas", e levam à ficha.
2. **Confirmação por ferramenta numa aba "Confirmações"** da mesma tela, com o nível em vigor, os cartões de 30 dias e a marca "Para rever".
3. **Retomar e retirar a exigência também pedem passkey,** como diz a `RN-BKO-USOIA-002`.
4. **Tela estreita:** a confirmação curta fica presa embaixo da tela, para não sair dela.
