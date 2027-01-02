---
status: ativo
data: 2027-01-02
resumo: "Uma recusa por papel que nenhuma ferramenta deu volta ao modelo, e no nome de um membro a ferramenta é exigida"
pedido: 98-prompt/2027-01-02-recusa-por-papel.md
---

# 2027-01-02: recusa por papel

- Dizer no texto o que cada papel pode baixou a recusa errada de 6 em 7 para 2 em 9, e não a zerou. De novo, a instrução não bastou e a trava no serviço é que resolve.
- "Só um administrador pode..." sem nenhuma ferramenta ter recusado volta uma vez ao modelo (`ROLE_ASKED`), e a pessoa não lê a recusa. No log: `turn.unbacked` com `refused_by_role`.
- Para o nome de um membro, o passo seguinte é a lista de membros, exigida, e depois `update_member_name`, exigida só quando um único membro achado tem o nome dito. De outro adulto, o serviço recusa, e a pessoa lê o motivo.
- O que só quem administra faz (nome da família, convites, quem administra) fica como estava: não há ferramenta para o membro, e a recusa vale.
