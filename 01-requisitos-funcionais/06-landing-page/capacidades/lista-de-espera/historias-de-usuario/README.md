---
id: HU-LND-ESPERA
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera]
afeta: [landing-page]
atualizado: 2026-12-08
---

# historias-de-usuario — lista-de-espera

Decidido em 2026-12-08 (LND-P-01; PQ-009 e PQ-232): a landing é lançada antes do app, no modo lista de espera; a inscrição confirmada não vence; o aviso de lançamento é requisito futuro (PQ-238). Arquitetura (aprovada): [ADR-0037](../../../../../03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md) e contratos em [`catalogo-lista-de-espera.md`](../../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md). Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/` (estado "lista de espera"). Fluxo: `05-design/fluxos/3-aprovado/landing-page/01-visitante-ate-o-app/` (caminho alternativo).

### RF-LND-ESPERA-001 — Modo lista de espera no lugar dos selos das lojas

**Como** equipe do produto, **quero** publicar a landing antes do app estar nas lojas, mostrando uma inscrição no lugar dos selos, **para** reunir famílias interessadas desde já.

- Origem: (decidido em 2026-12-08, LND-P-01) (PQ-009, `VIS-PQ-22`). Regras: `RN-LND-ESPERA-001`, `RN-LND-ESPERA-002`. Fluxo: `FL-LND-ESPERA-01`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/` (hero e chamada final no estado "lista de espera").
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Hero no modo lista de espera
  Dado que a landing está no modo lista de espera
  Então o hero mostra "Seja avisado quando o app for lançado" com o campo de e-mail e o botão "Quero ser avisado"
  E os selos das lojas não aparecem em nenhuma página
  E "Usar no navegador" não aparece

Cenário: Entrar continua disponível
  Dado que a landing está no modo lista de espera
  Então o link "Entrar" do cabeçalho continua levando a /app/, para quem já foi convidado a testar

Cenário: Troca de modo sem mudar o conteúdo
  Dado que a equipe muda a landing do modo lista de espera para o modo lançamento
  Então só as chamadas para obter o app mudam
  E as demais seções continuam iguais
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Hero no modo lista de espera | — | land | land | — |
| C02 Entrar continua disponível | — | land | land | land |
| C03 Troca de modo sem mudar o conteúdo | — | land | land | land |

### RF-LND-ESPERA-002 — Inscrever o e-mail

**Como** visitante interessado, **quero** deixar só o meu e-mail, **para** ser avisado do lançamento sem preencher cadastro.

- Origem: (decidido em 2026-12-08, LND-P-01). Regras: `RN-LND-ESPERA-003`, `RN-LND-ESPERA-005`, `RN-LND-ESPERA-009`. Fluxo: `FL-LND-ESPERA-01`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/` (estados "lista de espera", "inscrição enviada" e "erro").
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Inscrição enviada
  Dado que a landing está no modo lista de espera
  Quando o visitante digita "ana@example.com" e toca em "Quero ser avisado"
  Então a landing mostra "Enviamos um link de confirmação para ana@example.com"
  E o idioma da página é guardado junto com o e-mail para o aviso

Cenário: E-mail inválido
  Quando o visitante digita "ana@" e toca em "Quero ser avisado"
  Então o campo mostra "Digite um e-mail válido"
  E nada é enviado

Cenário: E-mail já inscrito
  Dado que "ana@example.com" já está na lista
  Quando ele é inscrito de novo
  Então a landing mostra a mesma mensagem de inscrição enviada
  E a landing não revela que o e-mail já estava na lista

Cenário: Falha ao enviar
  Dado que o serviço da lista de espera não responde
  Quando o visitante toca em "Quero ser avisado"
  Então a landing mostra "Não foi possível fazer a inscrição agora. Tente de novo em alguns minutos."
  E o e-mail digitado continua no campo

Cenário: Funciona sem consentimento de cookies
  Dado que o visitante recusou os cookies de medição
  Então a inscrição funciona normalmente
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Inscrição enviada | — | espera, land | land | land |
| C02 E-mail inválido | espera | land | land | land |
| C03 E-mail já inscrito | — | espera, land | land | land |
| C04 Falha ao enviar | — | land | land | — |
| C05 Funciona sem consentimento de cookies | — | land | — | land |

### RF-LND-ESPERA-003 — Informar o uso do e-mail e registrar o consentimento

**Como** visitante, **quero** saber para que o meu e-mail será usado antes de enviá-lo, **para** decidir com informação.

- Origem: (decidido em 2026-12-08, LND-P-01); `RNF-PRIV-004`, `RNF-PRIV-016`. Regras: `RN-LND-ESPERA-004`, `RN-LND-ESPERA-006`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/` (texto junto ao campo).
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Texto junto ao campo
  Dado que o campo de e-mail está visível
  Então junto a ele aparece "Usaremos seu e-mail só para avisar do lançamento. Você pode sair da lista quando quiser."
  E aparece o link para a seção da Política de privacidade sobre a lista de espera

Cenário: Público adulto
  Então o texto diz que a inscrição é para pessoas adultas
  E o formulário não pede nome, idade, dados da família ou dos filhos

Cenário: Registro do consentimento
  Quando a inscrição é confirmada (RF-LND-ESPERA-004)
  Então ficam registrados a data, o idioma e a versão do texto exibido
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Texto junto ao campo | — | land | land | land |
| C02 Público adulto | — | land | land | land |
| C03 Registro do consentimento | espera | espera | — | — |

### RF-LND-ESPERA-004 — Confirmar o e-mail

**Como** equipe do produto, **quero** que a inscrição só valha depois da confirmação pelo próprio dono do e-mail, **para** não enviar avisos a quem não pediu.

- Origem: (decidido em 2026-12-08, LND-P-01). Regras: `RN-LND-ESPERA-005`. Fluxo: `FL-LND-ESPERA-01`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingListaDeEspera/` (`/waitlist/confirm`).
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Confirmar pelo link
  Dado que "ana@example.com" recebeu o e-mail de confirmação no idioma da página em que se inscreveu
  Quando ela abre o link de confirmação dentro do prazo
  Então a landing mostra "Pronto! Vamos avisar você quando o app for lançado."
  E a inscrição passa a "confirmada"

Cenário: Link vencido
  Dado que o link de confirmação passou do prazo
  Quando ela o abre
  Então a landing mostra que o link venceu e oferece inscrever de novo
  E a inscrição não confirmada é descartada

Cenário: Sem confirmação
  Dado que a pessoa nunca abriu o link
  Então ela não recebe o aviso de lançamento
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Confirmar pelo link | — | espera, land | land | — | o link chega por e-mail, fora do E2E |
| C02 Link vencido | — | espera, land | land | — | — |
| C03 Sem confirmação | espera | — | — | — | — |

### RF-LND-ESPERA-005 — Sair da lista

**Como** pessoa na lista, **quero** sair com um toque, **para** não receber o aviso e ter o meu e-mail apagado.

- Origem: (decidido em 2026-12-08, LND-P-01); `RNF-PRIV-006`. Regras: `RN-LND-ESPERA-007`. Fluxo: `FL-LND-ESPERA-02`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingListaDeEspera/` (`/waitlist/leave`).
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Sair pelo link
  Dado que todo e-mail enviado pela lista tem o link "Sair da lista"
  Quando a pessoa toca no link
  Então a landing mostra "Você saiu da lista e seu e-mail foi apagado."
  E o e-mail é excluído da lista sem pedir login nem confirmação adicional

Cenário: Link usado de novo
  Dado que a pessoa já saiu da lista
  Quando ela abre o link de saída de novo
  Então a landing mostra a mesma mensagem, sem erro
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Sair pelo link | espera | espera, land | land | — | o link chega por e-mail, fora do E2E |
| C02 Link usado de novo | — | espera, land | land | — | — |

### RF-LND-ESPERA-006 — Fim do modo lista de espera e retenção da inscrição

**Como** pessoa na lista, **quero** que a minha inscrição continue valendo até o lançamento, por mais que ele demore, e que eu possa sair quando quiser, **para** ser avisada quando o app estiver disponível (o aviso em si é um requisito futuro, PQ-238).

- Origem: (decidido em 2026-12-08, LND-P-01); `RNF-PRIV-007`. Regras: `RN-LND-ESPERA-006`, `RN-LND-ESPERA-008`. Fluxo: `FL-LND-ESPERA-03`.
- Tela: nenhuma na landing.
- Componentes: landing-page, servico-lista-de-espera.

**Critérios de aceite**

```gherkin
Cenário: Inscrição confirmada sem data de vencimento
  Dado que "ana@example.com" confirmou a inscrição
  Quando passam meses sem o lançamento do app
  Então a inscrição continua confirmada
  E o e-mail só é apagado quando a pessoa sai da lista (RF-LND-ESPERA-005) ou o endereço é recusado pelo provedor de e-mail

Cenário: Aviso de lançamento fora deste requisito
  Dado que o app foi publicado nas lojas
  Então nenhum aviso é enviado à lista por este requisito
  E o aviso de lançamento segue o requisito futuro registrado na PQ-238

Cenário: Lista preservada na troca de modo
  Dado que a equipe muda a landing para o modo lançamento
  Então as inscrições confirmadas continuam guardadas

Cenário: Inscrição depois do lançamento
  Dado que a landing está no modo lançamento
  Então a inscrição por e-mail não aparece mais
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Inscrição confirmada sem data de vencimento | espera | — | — | — | — |
| C02 Aviso de lançamento fora deste requisito | espera | land | land | — | — |
| C03 Lista preservada na troca de modo | espera | — | — | — | — |
| C04 Inscrição depois do lançamento | — | land | land | — | o E2E roda no modo em vigor no ambiente |

