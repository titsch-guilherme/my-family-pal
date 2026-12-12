---
id: ART-DADOS-EXEMPLO
status: aprovado
titulo: Dados de exemplo canônicos
modulos: [01-identidade-e-familia]
requisitos: []
deriva_de: [08-governanca/atas-e-decisoes/2026-12-11-analise-vai-e-volta-modulos-01-e-06.md]
afeta: [05-design/telas, codigo/apps, codigo/e2e-mobile, codigo/ambiente-local]
atualizado: 2026-12-11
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
