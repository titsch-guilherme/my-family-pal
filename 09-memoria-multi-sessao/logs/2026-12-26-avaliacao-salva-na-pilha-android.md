---
status: ativo
data: 2026-12-26
resumo: "\"Registrar medida\" abre uma avaliação nova depois de \"Ver medidas\" no Android (DIV-1627, DIV-1974)"
pedido: 98-prompt/2026-12-25-003-fechar-a-alimentacao.md
atualizado: 2026-12-26
---
# 2026-12-26: Avaliação salva na pilha de telas do Android (DIV-1627, DIV-1974)

- PR 794, separado do 729: "Ver medidas" tira a avaliação salva da pilha, e o próximo "Registrar medida" abre uma avaliação nova.
- O teste da pilha fica em `feature/goals`. Em `core/navigation` ele envelheceria as capturas de todos os módulos.
- A revisão achou outro caminho para o mesmo defeito, o atalho "Medidas" do Início (DIV-1974). `MfpRoute.BodyAssessment` leva quantas avaliações da pessoa já foram salvas (`attempt`): depois de salvar, "Registrar medida" abre outra tela; sem salvar, volta à mesma, com o que foi digitado.
- Falta no aparelho: a jornada 02/29, do PR 729, que encontrou o defeito.
