---
status: ativo
data: 2027-01-02
resumo: "No site, o plano de treino aparece sem esperar a biblioteca de exercícios (DIV-2931)"
pedido: 98-prompt/2027-01-02-primeiro-carregamento-do-treino.md
---

# 2027-01-02: o primeiro carregamento do treino, no web

- **Causa (`DIV-2931`):** metade da espera era o catálogo de exercícios, 14 pedidos em série, baixado para escrever "Peito, ombros e tríceps". O catálogo base já vai no site.
- **Medido em dev, da nuvem, três vezes antes e três depois:** plano na tela de 3.985, 3.939 e 3.399 ms para 1.905, 1.393 e 1.396 ms. Em rede de celular cada pedido em série pesa mais (dedução).
- **Prod, nos logs de 7 dias:** saúde tem 4,8% de partidas a frio (cerca de 2,0 s cada), identidade e família 9,3% (1,4 s). Vai num PR de serviços (`DIV-2930`).
- **Regra a lembrar:** pedir leitura depois de um comando pode esperar o serviço alcançá-lo. O que não depende do comando se pede antes.
- **Não mudado:** o site manda os arquivos com `max-age=0`, então o navegador os confirma a cada abertura, mesmo os que têm hash no nome. Página maior em `SearchExercises` (hoje 100) pediria contrato novo.
