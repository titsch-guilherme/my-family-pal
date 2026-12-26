---
status: ativo
data: 2026-12-26
resumo: "\"Registrar medida\" abre uma avaliação nova depois de \"Ver medidas\" no Android (DIV-1627)"
pedido: 98-prompt/2026-12-25-003-fechar-a-alimentacao.md
atualizado: 2026-12-26
---
# 2026-12-26: Avaliação salva na pilha de telas do Android (DIV-1627)

- PR 794, separado do 729: "Ver medidas" tira a avaliação salva da pilha, e o próximo "Registrar medida" abre uma avaliação nova.
- O teste da pilha fica em `feature/goals`. Em `core/navigation` ele envelheceria as capturas de todos os módulos.
- Falta no aparelho: a jornada 02/29, do PR 729, que encontrou o defeito.
