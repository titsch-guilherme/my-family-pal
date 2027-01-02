---
status: ativo
data: 2027-01-02
resumo: "Android: a jornada 04/10 mede os botões do painel do treino (RF-IA-TREINO-002 C03), e o HomePanelTest cita o RF-INI-PAINEL-003 C04"
pedido: 98-prompt/2027-01-02-alvos-do-painel-e-cardapio-de-hoje-android.md
---

# 2027-01-02: os botões do painel do treino e o toque no cardápio de hoje, no Android

- Só testes e roteiros mudam; o app já fazia as duas coisas.
- **C03 na jornada 04/10**, e não numa nova: ela já abre o painel e já roda com o aparelho preparado. O Maestro mede em pixels, e a densidade muda de aparelho para aparelho. O preparo passou a pôr a densidade em 400 (2,5 pixels por ponto) e a devolve no fim.
- O Maestro lê a área de toque, que o Compose leva a 48 pontos em todo botão menor. Na jornada, só os 56 do "Registrar série" pegam um botão que encolheu. Quem prova os 48 e os 44 do desenho é o `WorkoutModeTest`, que agora mede todos os botões do painel.
- O texto de um botão do Compose é um elemento dentro dele, com a altura da letra. No ensaio, o Maestro 2.13.0 não achou nada com `containsChild` e `height` juntos, nem com a altura certa; `text` com `height` e `below` com `height` funcionam. "Registrar série" é achado pela posição, com a altura exata: a caixa de mensagem, mais abaixo, tem 82 pontos e passaria numa folga larga.
- "Como fazer", "Pular" e "Sair" ficam só com o `WorkoutModeTest`: por posição, a medida casaria com o vizinho.
- O tamanho da letra (22 e 24 pontos) só se vê nas capturas.
- As jornadas 04/04, 04/09, 04/10, 07/01 e 07/02 passaram de primeira em `e6dcb376fd`, em 2027-01-02. Depois disso, no app Android e no `e2e-mobile`, a junção com a `main` só trouxe um teste de captura de Alimentos.
