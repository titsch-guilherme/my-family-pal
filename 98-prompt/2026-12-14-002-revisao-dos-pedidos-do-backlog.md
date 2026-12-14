# 2026-12-14 — Revisão dos pedidos do backlog

Pedido do Guilherme na thread do projeto:

> gere um html seguindo os moldes da revisão de tudo que pedi no backlog

Contexto passado pelo coordenador: HTML no molde das revisões de requisitos (standalone, com status e "Exportar decisões"), listando os itens de backlog pedidos pelo responsável (ex.: BL-APP-DADOS-01, BL-APP-DADOS-02, AppConfig no EP-10, BL-ALI-DIARIO-01), com id, título, módulo, origem e data, descrição, critério de aceite, estado e links; aprovar, rejeitar e comentar, exportando JSON; reaproveitar a ferramenta existente; publicar como artefato para o celular e informar o caminho no Mac; PR para a thread "Revisar código dos PRs abertos" se houver ferramenta nova. Sem builds nem emulador (Mac ocupado com E2E).

## Pedido seguinte (2026-12-14)

> adicione mais um requisito no backlog, para configurar as unidades de medida, como uma sub-tela do membro na familia
> quero 2 modelos, um simples, Imperial(US), Internacional(BR), ou granular por capacidade da app
> um exemplo: moro no EUA, mas sou brasileiro, minhas medidas vou tirar em mm, peso em KG, ja na academia quero fazer o log dos pesos em lb

Registrado como `BL-IDF-UNIDADES-01` em `08-governanca/backlog/README.md`; a revisão do backlog foi regerada com ele.

## Pedido seguinte (2026-12-14)

> adcione um improvement no backlog na tela de membro, criar uma destinçao de "danger zone" nas açoes de apagar conta e excluir familia

Registrado como `BL-IDF-PERFIL-01` em `08-governanca/backlog/README.md`; a revisão do backlog foi regerada com ele.

## Pedido seguinte (2026-12-14)

> remova do backlog
> BL-IDF-SOBRE-01

Linha tirada da tabela de itens de produto, com nota de remoção logo abaixo; PQ-287 atualizada; revisão do backlog regerada.

## Pedido seguinte (2026-12-14)

> revisar o backlog removendo os items de login que implementamos,
> sobre o danger zone, não, manter apenas acoes atuais existentes

Removidos do EP-14 os itens do login por e-mail e senha (viraram `RF-IDF-SENHA-*`); `BL-IDF-AUTH-01` e `-02` (promovidos a RF) saem da revisão do backlog; ficam `BL-IDF-AUTH-03` e `BL-IDF-AUTH-04`. `BL-IDF-PERFIL-01` registra a decisão: só as ações existentes, sem "Excluir família".
