---
status: ativo
data: 2027-01-02
resumo: "Jornada do site para idioma, unidades e zona de perigo do perfil; o que ainda falta de jornada no site, por módulo"
pedido: 98-prompt/2027-01-02-jornadas-web-do-perfil.md
---

# 2027-01-02: jornada do site para o perfil

- **Coberto:** sete casos de `RF-IDF-MEMBRO-008`, `-011` e `-012`, na jornada `01/07`. Ana usa três navegadores, e Lia, dependente com conta, usa o dela.
- **O que já estava completo no site:** 02 e 03, pela matriz `cobertura-e2e.json`. O relatório da auditoria diz "falta E2E × web" quando a suíte não rodou naquela máquina, mesmo com a jornada escrita: a lista do que falta é a matriz.
- **O valor guardado** (`RF-IDF-MEMBRO-012` C04) é lido na resposta do serviço, observada de fora: a carga continua 20 kg com a tela em libras.
- **Falta no 01:** senha (próximo PR) e os dois casos em que o assistente muda idioma e unidades, que dependem das jornadas do 04.
