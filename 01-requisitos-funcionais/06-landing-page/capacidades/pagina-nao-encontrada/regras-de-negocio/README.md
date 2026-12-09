---
id: RN-LND-INEXISTENTE
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/pagina-nao-encontrada]
afeta: [landing-page]
atualizado: 2026-12-08
---

# regras-de-negocio — pagina-nao-encontrada

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-LND-INEXISTENTE-001 | Todo endereço do domínio que não é página da landing nem rota reservada responde com a página 404 da landing e o código 404 (nunca com a página inicial e código 200). | `RNF-LANDING-COMPAT-001`; `RNF-LANDING-SEO-001` | RF-LND-INEXISTENTE-001 |
| RN-LND-INEXISTENTE-002 | O 404 segue o idioma do prefixo do endereço; sem prefixo, a escolha salva do visitante ou en-US (`RN-LND-IDIOMA-001`, `RN-LND-IDIOMA-005`). Tem cabeçalho, rodapé e os links "Ir para o início" e "Ver recursos", e não é indexado. | pedido | RF-LND-INEXISTENTE-001 |
| RN-LND-INEXISTENTE-003 | `/app`, `/api`, `/agent`, `/invite/` e `/.well-known/` são tratados pelos seus destinos e nunca recebem o 404 da landing. Endereços legais que mudaram redirecionam de forma permanente (`RN-LND-LEGAL-006`) em vez de cair no 404. | ADR-0003; ADR-0023; `RNF-LANDING-COMPAT-001` | RF-LND-INEXISTENTE-002 |

## Mensagens ao usuário

| Situação | Mensagem (sugerida, pt-BR) |
|---|---|
| Título | "Não encontramos esta página" |
| Orientação | "O endereço pode ter mudado ou ter sido digitado com erro." |
| Links | "Ir para o início", "Ver recursos" |
