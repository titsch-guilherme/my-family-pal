---
id: ART-DADOS-EXEMPLO
status: aprovado
titulo: Dados de exemplo canônicos
modulos: [00-compartilhado, 01-identidade-e-familia]
requisitos: []
deriva_de: [08-governanca/atas-e-decisoes/2026-12-11-analise-vai-e-volta-modulos-01-e-06.md]
afeta: [05-design/telas, codigo/apps, codigo/e2e-mobile, codigo/ambiente-local]
atualizado: 2026-12-16
aprovado_em: 2026-12-11   # revisão holística (01-identidade-e-familia)
---

# Dados de exemplo canônicos

A família, as pessoas, as datas e o "hoje" que os protótipos aprovados mostram, num lugar só. Protótipos, fakes dos apps, seed do ambiente local, fluxos do Maestro e testes de snapshot usam estes valores, para que a captura da implementação seja comparada com o protótipo com o mesmo conteúdo. Origem: atrito A4 da [análise de 2026-12-11](../../../08-governanca/atas-e-decisoes/2026-12-11-analise-vai-e-volta-modulos-01-e-06.md), item BKL-009. Os valores foram tirados dos protótipos aprovados do módulo 01 (Família, FamiliaAdaptativa, PerfilAdulto, MembroPendente, Dependente).

Não é requisito (`requisitos: []`): não pede aprovação nem bloqueia RF. Os dados são sintéticos (invariante do `AGENTS.md`).

## Formato

[`dados-de-exemplo.json`](dados-de-exemplo.json), com o [schema](dados-de-exemplo.schema.json) ao lado:

- `data_de_referencia`: o "hoje" dos protótipos (8 de dezembro de 2026). Validade e expiração de convite contam a partir dele.
- `familias[].membros[]`: nome, inicial e tom do avatar (`mfp-avatar--tone-N`), papel, situação, conta e e-mail.
- `sessoes`: quem está logado em cada perspectiva do protótipo (`admin`, `membro`, `dependente`).

### Dados de um módulo, no formato do contrato

Cada módulo com serviço tem um arquivo `<modulo>.json` (o primeiro é [`02-alimentacao.json`](02-alimentacao.json)). Ele guarda as **respostas de exemplo das consultas do contrato**, uma por estado de tela, para a mesma família canônica:

- `contrato`: a pasta em `codigo/contratos` (`nutrition`); `data_de_referencia`: o "hoje" das telas do módulo.
- `respostas.<Query>[]`: `caso` (nome curto), `telas` (tela e estado que o caso alimenta), `params` e `result`. O `result` é validado contra `properties.result` do schema da consulta pelo `auditoria_dev.py pronto`.
- `respostas_de_outros_servicos.<contrato>.<Query>[]`: o mesmo formato, para uma consulta de outro serviço que uma tela do módulo usa.
- `nomes_dos_cenarios`: nomes citados nos cenários dos RFs que não aparecem nas respostas; são dados, não textos de interface.

O rótulo de quantidade de um registro é montado pelo app com o texto do catálogo: `{quantity} {measureName} · {baseAmount} {baseUnit}`. Os fakes dos apps, o seed local e os testes leem este arquivo; nenhum deles inventa valor.

## Quem usa

| Consumidor | Como |
|---|---|
| Protótipos (`05-design/telas`) | Os nomes, tons e e-mails seguem o arquivo. `dados_de_exemplo.py verificar` confere |
| Fakes dos apps, seed local, Maestro e snapshots | Leem ou copiam os valores ao criar a família de teste. A adoção é gradual, por plataforma, pela skill `/implementar-rf` |

## Como mudar

Mude o JSON e o protótipo juntos (skill `/sincronizar-prototipo`) e rode:

```sh
python3 -I 01-requisitos-funcionais/_artefatos/_ferramentas/dados_de_exemplo.py verificar
```

## Dados de exemplo por módulo

Além do arquivo principal, cada módulo com telas tem um arquivo `<modulo>.json` nesta pasta, com **respostas de exemplo no formato do contrato**: `{"modulo", "contrato", "data_de_referencia", "respostas": {"<Query>": [{"caso", "params"?, "result"}]}}`. O comando de prontidão valida cada `result` contra o schema da consulta em `codigo/contratos/`.

| Arquivo | Contrato | O que traz |
|---|---|---|
| [`00-compartilhado.json`](00-compartilhado.json) | `family` | Respostas de exemplo das telas compartilhadas (dados e conexão, navegação) e os nomes citados nos cenários do módulo 00. Incluído em 2026-12-16; aguarda reaprovação |
| [`01-identidade-e-familia.json`](01-identidade-e-familia.json) | `family` | A família de Guilherme como cada pessoa a vê: contexto, perfis, convites, preferências e o toggle do login por senha. Incluído em 2026-12-24 |
| [`04-assistente-ia.json`](04-assistente-ia.json) | `agent` | Início do assistente por papel (5 casos), lista de conversas (2), ações do assistente (3) e **49 conversas gravadas** de `QRY-GetConversation`, uma por estado da tela. São a fonte dos protótipos do módulo (`05-design/_ferramentas/gerar_prototipos_assistente.py`) e das capturas das três plataformas. O campo `rascunhos` guarda textos digitados que a tela mostra sem enviar |
| [`03-saude-e-exercicios.json`](03-saude-e-exercicios.json) | `health` | Treinos, planos, biblioteca, sessão em andamento e resumo, objetivos, medidas e avaliações de Guilherme, Marina e Theo (as pessoas dos protótipos do módulo). Extraído dos dados que o web-app já usa para reproduzir os protótipos, no formato do contrato |

As pessoas são as mesmas do arquivo principal (Guilherme, Marina, Lia, Pedro, Ana).
