---
id: ATA-2026-12-13-DIV-012-015
status: proposto
deriva_de: [08-governanca/backlog/divergencias.md, 08-governanca/atas-e-decisoes/2026-12-12-revisao-r01-alimentacao.md]
afeta: [01-requisitos-funcionais/01-identidade-e-familia, 01-requisitos-funcionais/03-saude-e-exercicios, 05-design/telas/3-aprovado/identidade-e-familia, 05-design/telas/3-aprovado/saude-e-exercicios/AvaliacaoCorporal, servico-identidade-familia, servico-saude, app-android, app-ios, web-app, api-agente]
atualizado: 2026-12-13
---

# Proposta: dependentes geridos por qualquer adulto (DIV-015) e perfil de saúde opcional (DIV-012)

Origem: decisões do responsável na revisão r01 do módulo 02 (2026-12-12): "qualquer membro adulto da família gerencia os dependentes, não é apenas o administrador" (`PQ-214`) e `ALI-P-25` (perfil de saúde opcional no módulo 03). Aplicação pedida em 2026-12-13 ("pode seguir com as demais correções"), com o responsável fora: as escolhas abaixo foram feitas pelo agente e vão para reaprovação nas rodadas `2026-12-12-r11` do 01 e `2026-12-12-r13` do 03. Dados de dependentes e de saúde: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

## DIV-015: ação por ação

Regra-mãe: `RN-IDF-MEMBRO-004` passa a dizer que **responsável é todo adulto ativo** (administrador ou membro; adulto pendente ainda não é). Como os demais textos já falavam em "responsável", a maior parte do módulo segue valendo sem reescrita.

| Ação sobre um dependente | Antes | Proposta | Por quê |
|---|---|---|---|
| Adicionar (criar o perfil) | só administrador (`PQ-024`) | qualquer adulto ativo | É a primeira ação de "gerenciar"; a mãe com papel Membro (exemplo de `IDF-P-07`) precisa cadastrar o filho. Convidar **adulto** continua só com administrador |
| Ver e editar o perfil e os dados em todos os módulos (nome, metas, treinos, objetivos, progresso) | administrador | qualquer adulto ativo | Texto literal da decisão; já é assim no 02 |
| Convite de vínculo e desvincular a conta | administrador | qualquer adulto ativo | Faz parte de gerir o perfil |
| Converter em adulto | administrador | qualquer adulto ativo, confirmação reforçada | O resultado é papel Membro, não administrador; a confirmação reforçada fica |
| Remover o perfil | administrador | qualquer adulto ativo, confirmação reforçada | Mesmo motivo. Remover **adulto** continua só com administrador (`RN-IDF-FAMILIA-006`) |
| Selo "Menor de idade · gerenciado por você" | só para administradores | para todo adulto; só "Menor de idade" para dependentes com conta | Consequência da regra-mãe |

Alternativa recusada: manter converter e remover só com administrador. Contradiz o "qualquer adulto gerencia" e cria uma terceira categoria de poder; se o responsável preferir, basta rejeitar `RN-IDF-MEMBRO-004` na rodada com esse feedback.

**O que muda na tela (rodada do 01):** Familia `membro` ganha "Adicionar dependente", a orientação "Você gerencia os perfis dos dependentes…" e o perfil da Lia; Convite ganha o estado `membro` (título "Adicionar dependente", sem a caixa "É dependente", nota "Para convidar um adulto, peça a um administrador."); InicioDependente diz "Os adultos da família cuidam do seu perfil" e marca a Marina como "Membro · seu responsável"; PerfilAdulto, ao promover, deixa de listar "adicionar e gerenciar dependentes" como poder novo. Cinco chaves novas e duas alteradas no catálogo de textos.

**Módulo 03:** só o ator "Responsável" e a linha de dependente da matriz do README; as regras do 03 já diziam "responsável".

## DIV-012: perfil de saúde

| Ponto | Proposta |
|---|---|
| Casa | Nova `RN-SAU-PROGRESSO-011` no 03 |
| Campos | Todos opcionais: sexo para as equações, data de nascimento, altura, nível de atividade, gasto em repouso informado |
| Quando é pedido | Só numa conta que precise: gordura estimada (`RF-SAU-PROGRESSO-008`) e meta sugerida do 02 (`RN-ALI-MACRO-013`/`-015`). Nunca no cadastro |
| Onde se altera | Na própria conta: a etapa "Antes de calcular" mostra os valores guardados para conferir ou alterar. Sem tela própria nesta fase |
| Idade | Guardada como data de nascimento (como no contrato `nutrition`); a AvaliacaoCorporal troca o campo "Idade" por "Data de nascimento" |
| Dependentes | Sem perfil de saúde (nenhuma conta é feita para eles) |
| `RN-IDF-MEMBRO-009` | "o cadastro não coleta data de nascimento"; a data do perfil de saúde nunca muda o tipo do membro |

Fica para a próxima rodada do 02 (regra aprovada, não é correção mecânica): `RN-ALI-MACRO-015` trocar "casa a definir" por `RN-SAU-PROGRESSO-011`.

## Depois da reaprovação

- Módulo 01: serviço `servico-identidade-familia` (permissões de adicionar, editar, vincular, desvincular, converter e remover dependente para qualquer adulto ativo), web-app, Android e iOS (botão e formulário do membro, selo) e assistente; revalidação dos RFs afetados e auditoria de dev.
- Módulo 03: a thread "Implementar o módulo 03" implementa o perfil de saúde no `servico-saude` e nos três apps, no fluxo da avaliação.
