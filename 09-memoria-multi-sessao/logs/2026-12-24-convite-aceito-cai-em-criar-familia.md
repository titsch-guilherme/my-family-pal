---
status: ativo
resumo: Convite aceito que caía em "Criar sua família", corrigido em GetMyContext
---
# 2026-12-24: Convite aceito que caía em "Criar sua família"

- Pedido: [prompt](../../98-prompt/2026-12-24-006-convite-aceito-cai-em-criar-familia.md).
- Causa: conta e família são dois documentos da projeção. Numa conta nova, o evento do registro pode ser projetado depois do aceite; o projetor relê a conta, já na versão do aceite, antes de a família listar o novo membro. `GetMyContext` com `minVersion` respondia então `200` com `family: null`, e o cliente dava a versão por alcançada e não lia de novo.
- Correção: com `minVersion`, `GetMyContext` responde `409 projection-behind` enquanto a conta aponta para uma família que não a lista como membro ativo. Vale para web, Android e iPhone, sem mudança nos apps nem no contrato.
- O teste em `adr-0078-min-version.test.ts` reproduz a ordem dos eventos e falha sem a correção.
- Falta: conferir em dev depois do deploy, repetindo a jornada web 10 do 02.
