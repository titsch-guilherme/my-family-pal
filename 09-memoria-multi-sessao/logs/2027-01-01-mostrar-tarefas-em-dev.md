---
status: ativo
data: 2027-01-01
resumo: "Tarefas e Calendário saem da lista de módulos escondidos do web-app de dev (DEC-1267); o PR espera as contagens do reenvio dos membros, e prod segue escondido"
pedido: 98-prompt/2027-01-01-mostrar-tarefas-em-dev.md
---

# 2027-01-01: Tarefas e Calendário visíveis em dev

- `envs/dev.ts`: `hiddenModules` fica vazio (DEC-1267). `envs/prod.ts` não muda.
- **Espera** as duas contagens do reenvio dos membros em dev. Sem a cópia, uma família antiga recebe 403 ao abrir Tarefas.
- **Logo depois do deploy:** rodar contra o site publicado as jornadas do módulo 08 e as de navegação e Início, que estão no PR das jornadas. As versões delas na `main` esperam cinco destinos e falham até esse PR entrar.
- O assistente ainda não oferece os dois destinos (DIV-1266): a lista dele é a mesma em prod, e muda com a publicação em prod.
