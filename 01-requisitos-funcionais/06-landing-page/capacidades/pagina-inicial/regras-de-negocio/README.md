---
id: RN-LND-INICIO
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/pagina-inicial]
afeta: [landing-page, web-app]
atualizado: 2026-12-08
---

# regras-de-negocio — pagina-inicial

Algumas regras valem para todas as páginas da landing (cabeçalho, rodapé, fidelidade à fase, marca) e são citadas pelas outras capacidades.

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-LND-INICIO-001 | A landing é pública: nenhuma página exige login, e nenhuma página coleta dados pessoais, exceto a inscrição na lista de espera quando esse modo estiver ativo (`CAP-LND-ESPERA`). | pedido; `RNF-PRIV-004` | RF-LND-INICIO-001, RF-LND-INICIO-002 |
| RN-LND-INICIO-002 | "Entrar" e "Usar no navegador" levam sempre ao `web-app` do mesmo ambiente (`/app/` em `my-family-pal.com` ou `dev.my-family-pal.com`). A landing não mostra estado de sessão nem pede credenciais. | `AGENTS.md` (mapa de domínio); ADR-0003 | RF-LND-INICIO-001, RF-LND-INICIO-003 |
| RN-LND-INICIO-003 | **Fidelidade à fase:** um módulo ou funcionalidade só é apresentado como disponível quando está liberado em produção para as famílias. O que faz parte da visão e ainda não foi lançado aparece como "Em breve", sem data e sem ordem. Vale para textos, imagens e exemplos do assistente em todas as páginas. | `VIS-JOR-01` (risco "promessa maior que a fase atual entrega"); `00-visao/roadmap` | RF-LND-INICIO-002, RF-LND-INICIO-004, RF-LND-INICIO-005, RF-LND-INICIO-006, RF-LND-INICIO-008 |
| RN-LND-INICIO-004 | Os botões das lojas usam os selos oficiais do Google Play e da App Store, no idioma da página, e apontam para a ficha do My Family Pal. Sem o id real da ficha (PQ-178), o selo daquela loja não aparece. | pedido; (decidido em 2026-12-08, LND-P-09) | RF-LND-INICIO-003, RF-LND-INICIO-010 |
| RN-LND-INICIO-005 | Destino por dispositivo: Android mostra o Google Play em destaque; iPhone e iPad mostram a App Store em destaque; computador ou aparelho não identificado mostra os dois selos com "Usar no navegador" como ação primária. "Usar no navegador" está disponível em todos os dispositivos. | (decidido em 2026-12-08, LND-P-07) | RF-LND-INICIO-003, RF-LND-INICIO-010 |
| RN-LND-INICIO-006 | O logotipo é o oficial, "quatro blocos" (sem letra, com versão para o tema claro e o escuro), usado a partir dos arquivos de `05-design/marca/logotipo`, sem redesenho. Ele leva à página inicial do idioma atual. | `05-design/marca` (decidido em 2026-12-08; símbolo trocado em 2026-12-17, ADR-0080, `DEC-574`) | RF-LND-INICIO-001 |
| RN-LND-INICIO-007 | Cada seção tem no máximo uma ação primária, na cor de ação do design system (abeto). Rosé é apenas acento e nunca aparece em botão, erro ou aviso. | `05-design/marca`; ADR-0027 | RF-LND-INICIO-002, RF-LND-INICIO-010 |
| RN-LND-INICIO-008 | **Sem prova social fictícia:** depoimentos, avaliações, número de famílias, logotipos de imprensa ou selos de premiação só aparecem com fonte real verificável e autorização de quem aparece. Até haver essa fonte, a seção não existe (PQ-235). | (decidido em 2026-12-08, LND-P-04) | RF-LND-INICIO-002 |
| RN-LND-INICIO-009 | **Sem preço:** a landing não informa preço, plano, período de teste ou gratuidade enquanto o modelo de negócio não for decidido (PQ-003). | (decidido em 2026-12-08, LND-P-05) | RF-LND-INICIO-009 |
| RN-LND-INICIO-010 | Os textos usam os termos do [glossário](../../../../../00-visao/glossario/README.md) (família, membro, convite, perfil de dependente, cardápio semanal, assistente) e as regras reais de entrada: os jeitos de entrar ligados em produção (hoje, só a conta Google); convite por link enviado pelo compartilhamento do próprio celular; dependente sem conta, gerenciado pelo responsável. | `VIS-PRI-04`; `01-identidade-e-familia` | RF-LND-INICIO-002, RF-LND-INICIO-004, RF-LND-INICIO-005 |
| RN-LND-INICIO-011 | Exemplos do assistente mostram só pedidos atendidos por ferramentas disponíveis em produção ([catálogo](../../../../04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md)), dizem que o assistente age com as permissões de quem conversa e que pede confirmação antes de ações sensíveis, e usam nomes e dados fictícios. | `VIS-PRI-03`; `RF-IA-LIMITES-001`, `RF-IA-LIMITES-004` | RF-LND-INICIO-006 |
| RN-LND-INICIO-012 | Toda afirmação sobre privacidade, dependentes ou dados de saúde na landing tem respaldo na Política de privacidade vigente (`RF-LND-LEGAL-001`) e em `privacidade-e-conformidade`. Nada é afirmado como garantia jurídica antes da validação jurídica (PQ-050, adiada). | `RNF-PRIV-011`; `ADI-009` | RF-LND-INICIO-007 |
| RN-LND-INICIO-013 | Pergunta frequente cuja resposta depende de decisão em aberto não é publicada. As respostas usam as decisões vigentes e linkam a casa da regra quando ela é pública (ex.: exclusão de conta). | (decidido em 2026-12-08, LND-P-08) | RF-LND-INICIO-009 |
| RN-LND-INICIO-014 | O rodapé aparece em todas as páginas da landing, inclusive nas legais e no 404, com os links de privacidade, termos, exclusão de conta, preferências de cookies, troca de idioma e contato (`support@my-family-pal.com`, PQ-234). | pedido; (decidido em 2026-12-08, LND-P-03) | RF-LND-INICIO-011 |
| RN-LND-INICIO-015 | O cabeçalho é o mesmo em todas as páginas da landing. Atalhos de seção da página inicial usam âncoras estáveis (`#how-it-works`, `#modules`, `#assistant`, `#privacy`, `#faq`), que podem ser linkadas de fora. | pedido | RF-LND-INICIO-001 |

## Mensagens ao usuário

| Situação | Mensagem (sugerida, pt-BR) |
|---|---|
| Selo "Em breve" em módulo não lançado | "Em breve" |
| Aviso da seção "Em breve" | "Estes módulos fazem parte do que planejamos para a sua casa. A ordem e o conteúdo podem mudar." |
| Ação no computador | "Usar no navegador" |
| Acesso de quem tem conta | "Entrar" |
