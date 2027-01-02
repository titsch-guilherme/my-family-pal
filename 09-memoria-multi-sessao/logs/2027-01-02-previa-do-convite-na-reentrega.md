---
status: ativo
data: 2027-01-02
resumo: "O projetor da família grava as prévias dos convites de novo na reentrega (DIV-2960)"
pedido: 98-prompt/2027-01-02-previa-do-convite-na-reentrega.md
---

# 2027-01-02: a prévia do convite na reentrega

- Um projetor que grava mais de um documento por evento não pode decidir tudo pelo "a versão é maior" do primeiro: a tentativa que falhou no meio já deixou esse primeiro na versão atual.
- Gravar as prévias antes da família também resolveria a reentrega, mas uma entrega atrasada poderia ressuscitar a prévia de um convite cancelado. Por isso a ordem ficou, e a mesma versão grava de novo.
- "Este convite não está mais disponível" num convite recém-criado, no Android, sem `GetInvitePreview` nos logs: confira se o link abriu no app de `dev`, e não no Mock.
