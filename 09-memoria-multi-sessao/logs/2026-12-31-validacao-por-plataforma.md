---
status: ativo
data: 2026-12-31
resumo: "A checagem dos registros de validação cobra do PR só os componentes que ele muda (DEC-2661)"
pedido: 98-prompt/2026-12-31-validacao-por-plataforma.md
---

# 2026-12-31: cada app entra no próprio PR

- `validacao.py verificar --estrito-no-pr` e o `gate` leem do diff os componentes cujo código o PR muda. O que falta revalidar neles é erro; o que falta nos outros é aviso.
- Continua cobrado por inteiro o PR só de documentos, o que mexe num pacote comum (`service-kit`, `admin-kit`, `design-tokens`) e aquele cujo código não é de nenhum componente do registro.
- O portão G3 (`--estrito`) não muda: o requisito só fica validado quando o último componente entrar.
- Conferido no PR 1096 (web das rodadas r42, r37 e r55): de sete registros com erro, por faltarem Android e iPhone, para nenhum. No PR 1100, só de documentos, seguem os dez erros da DEC-2660.
