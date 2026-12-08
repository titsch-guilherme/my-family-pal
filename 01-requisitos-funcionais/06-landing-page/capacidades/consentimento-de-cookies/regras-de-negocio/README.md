---
id: RN-LND-COOKIES
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/consentimento-de-cookies]
afeta: [landing-page, web-app]
atualizado: 2026-12-08
---

# regras-de-negocio — consentimento-de-cookies

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-LND-COOKIES-001 | Há duas categorias. **Essenciais** (sem consentimento): a própria escolha de cookies e a preferência de idioma escolhida pelo visitante. **Medição** (com consentimento): Google Analytics 4. Não há categoria de publicidade nem remarketing. | `RNF-PRIV-014`; `RNF-LANDING-MANUT-001` | RF-LND-COOKIES-001, RF-LND-COOKIES-002 |
| RN-LND-COOKIES-002 | Antes do consentimento, nenhum script, cookie ou requisição de medição ou de terceiros acontece. O GA4 é o único script de terceiros permitido e só depois do consentimento. | `RNF-LANDING-PRIV-001`; `RNF-OBS-009` | RF-LND-COOKIES-001, RF-LND-COOKIES-003 |
| RN-LND-COOKIES-003 | Estados da escolha: **sem escolha** (padrão, equivale a recusa), **aceito** e **recusado**. Fechar o aviso sem escolher mantém "sem escolha". | `RNF-PRIV-014` | RF-LND-COOKIES-002, RF-LND-COOKIES-003 |
| RN-LND-COOKIES-004 | Recusar exige o mesmo número de toques que aceitar; não há opção pré-marcada; o aviso não bloqueia a leitura nem a navegação (sem "parede de cookies"); a landing funciona por completo sem consentimento. | `RNF-PRIV-014` | RF-LND-COOKIES-001, RF-LND-COOKIES-002, RF-LND-COOKIES-006 |
| RN-LND-COOKIES-005 | O link "Preferências de cookies" fica no rodapé de todas as páginas e reabre o painel com a escolha atual. Retirar o consentimento interrompe a medição a partir da próxima página e apaga os cookies de medição do domínio. | pedido; `RNF-PRIV-014` | RF-LND-COOKIES-004, RF-LND-INICIO-011 |
| RN-LND-COOKIES-006 | Eventos de medição não contêm dado pessoal, de saúde, de dependente nem token de convite; rotas com identificador são normalizadas (ex.: `/invite/:token`). A landing não identifica pessoas, então a regra "sem GA4 em sessões de dependentes identificados" não tem caso aqui. | `RNF-OBS-009`; `RNF-PRIV-008`; ADR-0023 | RF-LND-COOKIES-003 |
| RN-LND-COOKIES-007 | A escolha vale por 12 meses ou até as finalidades de medição mudarem; depois disso o aviso volta. | (decidido em 2026-12-08, LND-P-10) | RF-LND-COOKIES-005 |
| RN-LND-COOKIES-008 | A escolha feita na landing vale para o `web-app` na mesma origem (`my-family-pal.com`) e vice-versa. O `web-admin-app`, em outro subdomínio, tem escolha própria. | (decidido em 2026-12-08, LND-P-10) | RF-LND-COOKIES-005 |

## Estados

| Estado | Significado | Vai para | Quando |
|---|---|---|---|
| Sem escolha | Nenhuma resposta válida; medição desligada | Aceito, Recusado | O visitante toca em "Aceitar", "Recusar" ou salva o painel |
| Aceito | Medição ligada | Recusado, Sem escolha | Retira pelo rodapé; validade expira |
| Recusado | Medição desligada | Aceito, Sem escolha | Dá o consentimento pelo rodapé; validade expira |

```mermaid
stateDiagram-v2
  [*] --> SemEscolha
  SemEscolha --> Aceito: aceitar
  SemEscolha --> Recusado: recusar
  Aceito --> Recusado: retirar pelo rodapé
  Recusado --> Aceito: aceitar pelo rodapé
  Aceito --> SemEscolha: validade expira
  Recusado --> SemEscolha: validade expira
```

## Mensagens ao usuário

| Situação | Mensagem (sugerida, pt-BR) |
|---|---|
| Aviso | "Usamos cookies de medição para entender como o site é usado. Você escolhe." |
| Botões | "Aceitar", "Recusar", "Personalizar" |
| Rodapé | "Preferências de cookies" |
