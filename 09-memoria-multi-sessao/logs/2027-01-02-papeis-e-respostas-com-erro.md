---
status: ativo
data: 2027-01-02
resumo: "O assistente sabe o que cada papel pode fazer, e uma resposta boa não termina mais em erro"
pedido: 98-prompt/2027-01-02-papeis-e-respostas-com-erro.md
---

# 2027-01-02: papéis e respostas com erro

- Dizer ao modelo só o que um papel não pode fez ele recusar o que pode. O nome de um dependente parecia estar na regra do nome da família. Toda proibição no texto precisa do outro lado.
- "Foi outra" e "feito" com tudo feito: o modelo repete que a série está registrada, sem usar ferramenta. O serviço trata como "disse que fez e não fez". Agora pede uma terceira vez (`SAY_WHAT_IS_SO`), e a resposta passa pelas mesmas conferências: nenhuma que afirma uma mudança aparece.
- `claimsAChange` lia "receitas cadastradas" depois de preposição como algo feito.
- Nomes de campos do painel e de ferramentas (`setIndex`, `log_workout_set`) nunca chegam à pessoa, em nenhum idioma.
- Depois de o celular recusar a série, "não tenho como confirmar" também volta ao modelo: o serviço sabe que ela não foi gravada.
- A meta diária do dependente com conta ficou fora do texto do papel até o responsável responder sobre a linha do catálogo de ferramentas.
