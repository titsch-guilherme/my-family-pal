---
id: MEM-LOG-2026-12-13-38
iteracao: 38
status: ativo
data: 2026-12-13
executado_por: agente (Claude Code, Mac do responsável, worktree sleepy-euler-3b254f)
pedido: thread "Fechar o pacote do módulo 02" ([prompt](../../98-prompt/2026-12-12-004-fechar-o-pacote-do-modulo-02.md))
atualizado: 2026-12-13
resumo: "Pacote de implementação do módulo 02: specs, dados de exemplo no formato do contrato, 9 schemas completados, 7 protótipos corrigidos como mecânica, 322 textos no catálogo, roteiro e configuração da auditoria; `pronto` passa em 6 de 8 seções; `DEC-057` a `DEC-059`; faltam DIV-081 e as regras do 00, 01 e 03"
---

# Iteração 38 — Pacote de implementação do módulo 02

## Pedido

Mergear o PR 56 e seguir com os próximos passos: fechar o pacote de implementação do módulo 02 (alimentação).

## O que foi feito

| Área | Entrega |
|---|---|
| PR 56 | mergeado em 2026-12-13 |
| Registro | 25 perguntas decididas e 2 fluxos recarimbados (DIV-077, DIV-078); fluxo 01 segue os RFs da r03 |
| Specs | `11-especificacoes/02-alimentacao`: 266 specs de RF e as de design system, com `config.json` (DEC-057) |
| Dados de exemplo | `01-requisitos-funcionais/_artefatos/dados-de-exemplo/02-alimentacao.json`: 37 respostas das 11 consultas do contrato `nutrition`, uma por estado de tela, validadas contra o schema |
| Contrato | 9 schemas de `codigo/contratos/nutrition` ganharam campos opcionais que as telas aprovadas mostram (DIV-080) |
| Protótipos | 7 telas: valores coerentes entre estados e telas, textos que contrariavam regra, nomes iguais aos dos artefatos (DIV-079); aprovação mantida com `recarimbar` |
| Catálogo de textos | 322 chaves pt-BR e en-US em 8 grupos; arquivos de texto dos três apps gerados (DIV-013) |
| Auditoria | `roteiro-de-captura.json` (81 itens, 186 cenários ligados) e `config.json` (DEC-058) do módulo |
| Ferramentas | `auditar-prototipo.cjs`: limite de palavra com acento, separador no fim, datas antes dos dados. `auditoria_dev.py`: frase de cenário composta de rótulo e valor, dados de exemplo do módulo e artefatos como dados. `revisao_requisitos.py recarimbar`: perguntas decididas |
| Decisões | `DEC-057` a `DEC-059` |

## Resultado

`auditoria_dev.py pronto 02-alimentacao`: 6 de 8 seções passam (requisitos 71 de 71, protótipos, matriz 186 de 186, dados 11 de 11, specs, configuração). Faltam:

- DIV-081: 20 frases de cenário com redação diferente da tela aprovada. Escolha do responsável (recomendação: vale a tela).
- DIV-012, DIV-014, DIV-015: decididas, à espera da aplicação nos módulos 00, 01 e 03 e da reaprovação de cada um (DEC-059).

## Pendências

- Estados que o protótipo não desenha (cerca de 19 cenários, em `cenarios_sem_estado` com o motivo): aceitos como teste de componente, salvo decisão contrária.
- Restrições: a tela lista alérgenos (crustáceos e moluscos separados) e o artefato tem uma restrição só ("Alergia a frutos do mar"). Recomendação: seguir o artefato.

## DEC-059: o que foi aplicado e o que ficou

- **Módulo 00 (DIV-014): aplicado.** `RN-APP-NAV-008`, o cenário "Seções de Alimentação" e o estado `secoesAlimentacao` da NavegacaoPrincipal passam a "Cardápio · Diário · Receitas · Alimentos". Rodada `10-revisoes-de-requisitos/00-compartilhado/revisoes/2026-12-12-r08` gerada com 3 itens. Enquanto ela não é aprovada, o 00 cai de 15 para 4 RFs prontos (a capacidade de navegação mudou); por isso a aprovação da r08 deve vir junto com o merge.
- **Módulos 01 e 03 (DIV-012, DIV-015): não aplicado.** No 01 há 32 linhas que ligam administrador a dependente (regras, matriz `RN-IDF-MEMBRO-012`, cenários) e o módulo já está implementado e validado nas três plataformas; trocar "administrador" por "qualquer adulto" pede escolher ação por ação (criar, remover, converter, editar) e mexe em código entregue. O 03 está em implementação em outra branch. Não é correção de texto: fica para o responsável, com proposta própria.

## Depois da aprovação da r08 (2026-12-13)

- Rodada `r08` do módulo 00 registrada como aprovada ("r-08 aprovado", na thread); DIV-014 corrigida. O registro de validação do `RF-APP-NAV-007` passou a apontar para o cenário renomeado e ficou "a revalidar": os três apps ainda mostram Alimentação com três seções.
- PR 60 mergeado.
- DIV-081 (`DEC-060`, vale a redação da tela): 16 frases ajustadas nos cenários de 14 RFs do 02; três textos novos no catálogo; MetaNutricional ganhou "Ajustar" na meta sugerida e o Diario a marca "Planejado" no dia futuro. Rodada `r06` gerada e substituída pela `r07` depois da DIV-082.
- DIV-082 aberta: cobertura por macro no cardápio (o RF pede "Prot. 98%", a tela mostra uma cobertura só).
- DIV-012 e DIV-015 (módulos 01 e 03) seguem sem aplicar; pedem thread própria.

## Pacote carimbado (2026-12-13)

O responsável escreveu "depois de ajustar as frases pode inicar o desenvolvimento do 02, ja considere aprovado" e avisou que ficaria ausente (`DEC-061`).

- Rodada `2026-12-12-r07` do 02 registrada como aprovada: 15 RFs, o catálogo de textos e 3 telas. O ADR-0024 ficou sem decisão.
- DIV-082 corrigida: a tela Cardapio mostra a cobertura por macro de cada membro, com os valores dos dados de exemplo.
- DIV-012 e DIV-015 passaram para uma seção própria do registro de divergências: não seguram o código do 02.
- Specs do 02 regeradas. `pronto 02-alimentacao --carimbar`: PRONTO, pacote em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/pacote.json`.
- Próximo passo: implementação, com o web abrindo caminho (regra 22), em threads próprias por plataforma.
