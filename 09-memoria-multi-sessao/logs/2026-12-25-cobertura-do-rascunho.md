---
status: ativo
resumo: Mudar a meta de um membro refaz a cobertura dos cardápios em rascunho (RF-ALI-MACRO-004 C01, DIV-1624, DEC-1950)
---
# 2026-12-25: A cobertura do cardápio em rascunho acompanha a meta

- Pedido: fechar a alimentação (Guilherme, 2026-12-25 04:23 UTC). O defeito foi achado pela jornada Android do cardápio (`DIV-1624`, PR 501) e passado a esta thread.
- **Serviço:** `SetMemberMacroTargets` e `DeleteMemberMacroTargets` regravam, na mesma transação, a cobertura e os avisos dos rascunhos das semanas que não acabaram. A projeção relê os cardápios nos eventos da meta. Sem evento nem contrato novo.
- **Não muda:** pratos, porções, cardápio aprovado e rascunho de semana passada (DEC-1950, a revisar).
- **Falta:** a jornada Android do cardápio, na thread do passivo de E2E, e a do web, nesta thread, depois do deploy em dev.
