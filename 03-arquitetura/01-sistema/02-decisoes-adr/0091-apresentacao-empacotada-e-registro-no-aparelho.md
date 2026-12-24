---
id: ADR-0091
status: aprovado
deriva_de: [DEC-1370, DEC-1371, DEC-1372, 01-requisitos-funcionais/09-onboarding, ADR-0038, ADR-0080]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-24   # revisão holística (09-onboarding)
---

# ADR-0091 — Apresentação empacotada no app, cenas nativas e registro no aparelho

## Contexto

- O módulo 09 apresenta o app na primeira instalação e mostra as novidades depois de uma atualização. O responsável pediu que o registro do que foi visto fique no aparelho e que a reinstalação ou outro canal mostre tudo de novo (`DEC-1371`).
- O armazenamento comum das preferências não cumpre isso sozinho. No iPhone, o `UserDefaults` entra no backup e volta ao restaurar um aparelho novo, e o Keychain sobrevive à desinstalação. No Android, o backup do app já está desligado (`allowBackup="false"`).
- As animações precisam ser iguais nas três plataformas, respeitar tema e movimento reduzido e não pesar na abertura (`RNF-DESEMP-005`).

## Decisão (proposta)

1. **Conteúdo no pacote.** Páginas, ordem e revisões vêm do artefato `apresentacoes.json` e os textos, do catálogo. Tudo é compilado no app. Não há serviço, contrato nem configuração remota, e a apresentação funciona sem conexão.
2. **Cenas desenhadas pelo app.** Cada cena é uma lista de formas (posição, tamanho, raio e cor), e a animação leva as formas de uma cena à outra. Compose, SwiftUI e CSS desenham a partir dos mesmos números. Nenhuma biblioteca de animação, vídeo ou imagem é acrescentada.
3. **Registro por instalação,** com a versão do formato e a maior revisão vista de cada módulo: `{"version": 1, "seen": {"nutrition": 2}}`.

   | Plataforma | Onde | Cuidado |
   |---|---|---|
   | Android | DataStore próprio | Fora do backup e da transferência entre aparelhos; o manifesto já desliga o backup |
   | iPhone | Arquivo JSON em *Application Support* | `isExcludedFromBackup`; nunca no `UserDefaults` nem no Keychain |
   | Web | `localStorage`, chave `mfp.onboarding.seen` | Sem dado pessoal; se o navegador recusar, vale a memória da aba |

4. **Sair da conta não apaga** o registro. É preferência do aparelho (ADR-0038, item 3).
5. **Uma função pura decide** o que mostrar, a partir das páginas, dos módulos disponíveis e do registro. As três plataformas passam pela mesma tabela de casos de teste.
6. **Módulo próprio, montado pela casca do app.** O domínio `onboarding` não conhece os outros. A lista de destinos disponíveis chega da navegação, e quem compõe o app abre a apresentação por cima do Início. No web, o código só é baixado quando há página pendente.
7. **E2E sem atalho.** Todo aparelho limpo mostra a apresentação, então as jornadas do Maestro e do Playwright passam a tocar em "Pular", como uma pessoa faria. Não há interruptor de teste (ADR-0066).

## Alternativas consideradas

| Opção | Motivo |
|---|---|
| Guardar no servidor, com as preferências do membro (ADR-0070) | Rejeitada: outro canal não mostraria de novo, ao contrário do pedido |
| `UserDefaults` no iPhone, como as outras preferências | Rejeitada: o backup restaurado levaria o registro para o aparelho novo |
| Comparar a versão do app em vez de uma revisão por módulo | Rejeitada: toda correção reabriria a apresentação, e não diria qual módulo mudou |
| Lottie ou Rive | Rejeitada nesta fase: mais uma dependência por plataforma e um arquivo por cena e tema, para formas simples |
| Vídeo | Rejeitada: pesa no pacote, não segue tema nem idioma |
| Conteúdo pelo Remote Config | Rejeitada: dependeria de rede na primeira abertura e poderia anunciar o que a versão instalada não tem |

## Consequências

- (+) Nenhum serviço, custo ou dado pessoal novo.
- (+) Uma novidade entra no mesmo PR da funcionalidade.
- (−) Corrigir um texto da apresentação pede uma versão nova do app.
- (−) Num aparelho compartilhado, só a primeira pessoa vê.
- (−) Todas as jornadas E2E que chegam ao Início ganham um passo, e isso precisa entrar junto com a primeira plataforma.

## Relação com outros ADRs

Complementa o ADR-0038 (nova linha de preferência do aparelho, com local próprio no iPhone). Usa ADR-0080 (blocos da marca), ADR-0031 e ADR-0032 (módulos), ADR-0042 (funciona sem conexão) e ADR-0066 (E2E).

## Perguntas em aberto

ONB-P-03 e ONB-P-08.
