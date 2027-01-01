---
status: ativo
data: 2026-12-31
resumo: "Proposta do RF-ALI-DIARIO-020: alterar cada valor de um registro de calorias rápidas (r39 do 02)"
pedido: 98-prompt/2026-12-31-editar-calorias-rapidas.md
atualizado: 2026-12-31
---
# 2026-12-31: Proposta para alterar as calorias rápidas

- Hoje o registro de calorias rápidas já aceita cada valor separado ao registrar. Ao alterar, o serviço (`updateEntry`), o web e o iPhone só mudam a refeição.
- Proposto: `RF-ALI-DIARIO-020`, `RN-ALI-DIARIO-023`, `ALI-P-85` (`PQ-2720`) e os estados `editarRapidas` e `editarRapidasAviso` da tela `Diario`. RF novo para não invalidar a aprovação dos RF-ALI-DIARIO-007 e -008.
- Aprovada pelo Guilherme no chat do projeto em 2026-12-31 15:45 UTC e registrada na rodada própria r39 (a r38 é da thread "Montar refeição com vários alimentos no cardápio").
- Depois da aprovação: `CMD-UpdateDiaryEntry` ganha `quick` (cada valor opcional) e `quickName` (nulo volta ao padrão); a linha do aviso entra no catálogo de textos; e `AdicionarAlimento` ganha o estado do aviso ao registrar (mudança mecânica, `DEC-054`). Serviço e web primeiro, Android e iPhone depois.
- Web (2026-12-31, noite UTC): "Alterar registro" ganha os campos, e o aviso dos macros aparece ao registrar e ao alterar (`quick-values.tsx`, campos iguais nas duas telas). A tela só manda o que mudou, porque o serviço grava 0 onde recebe vazio. Texto `addFood.macrosAbove` com destino só do web; Android e iPhone acrescentam o deles.
- PR 1117 (web) na main em 2026-12-31 23:35 UTC. Jornada web 02/03 com C01, C02, C03, C04 e C06 do `RF-ALI-DIARIO-020`: passou contra dev em 2027-01-01, na suíte do módulo (30 de 30). O passo "copiar o café da manhã" falhou 1 vez em 3: saía da tela antes de o registro ser gravado; agora espera o aviso.
- Achado da revisão do PR 1136: quem toca em "Registrar" e sai antes de as leituras chegarem perde o registro sem aviso (`DIV-2723`, `PQ-2721`). Ele escolheu "Gravar mesmo assim" (00:55 UTC) e aprovou a regra e os textos (01:02 UTC): `RF-ALI-DIARIO-021`, `RN-ALI-DIARIO-024`, rodada r40, `DEC-2721`.
- Web no PR 1141 (2027-01-01). A primeira revisão achou registro em dobro e perdido ao voltar para a busca com itens escolhidos; agora o item a caminho sai de "Escolhidos" e só volta se não for gravado. Falta: Android e iPhone, com os mesmos casos.
