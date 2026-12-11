---
id: REV-LIG-ADR-2026-12-11-r01
status: registrado
deriva_de: [10-revisoes-de-requisitos/_ligacoes-adr/2026-12-11-r01/decisoes.json]
afeta: [06-qualidade/rastreabilidade]
atualizado: 2026-12-11
---

# Rodada 2026-12-11-r01 — ligações RF → ADR

Revisor: **Guilherme** · exportado em 2026-12-11T16:23:59.523Z · registrado em 2026-12-11

Resultado: **39 aprovados**, 0 rejeitados, 0 sem decisão, de 39 itens (RFs sem ADR na matriz de rastreabilidade). Nenhum feedback.

## Aplicado

- `06-qualidade/rastreabilidade/README.md`, coluna ADR: 28 RFs com os ADRs aprovados; 11 RFs com `n/a (decidido em 2026-12-11, _ligacoes-adr r01)`.
- `revisao_requisitos.py`: a verificação "ADRs aprovados" trata `n/a (decidido em …)` como "não se aplica" (sem o aviso "Nenhum ADR na matriz"); regra descrita no README de `10-revisoes-de-requisitos`.
- RFs que passaram a citar o ADR-0042 (ainda `proposto`) ficam com a verificação "ADRs aprovados" em falha até o ADR ser aprovado.

## Itens

| Módulo | RF | Título | Coluna ADR |
|---|---|---|---|
| 00-compartilhado | RF-APP-NAV-006 | Selo de atenção num destino | ADR-0028, ADR-0026 |
| 00-compartilhado | RF-APP-NAV-008 | Mesma navegação para o dependente | ADR-0028, ADR-0015 |
| 01-identidade-e-familia | RF-IDF-MEMBRO-007 | Converter perfil de dependente em adulto | ADR-0018, ADR-0015 |
| 02-alimentacao | RF-ALI-CARDAPIO-009 | Avisos quando não é possível atender as metas | ADR-0018, ADR-0017 |
| 03-saude-e-exercicios | RF-SAU-EXECUCAO-004 | Timer de descanso | ADR-0039, ADR-0040 |
| 03-saude-e-exercicios | RF-SAU-EXECUCAO-005 | Navegar, trocar, adicionar e pular exercícios durante a sessão | ADR-0018, ADR-0038 |
| 03-saude-e-exercicios | RF-SAU-PROGRESSO-005 | Registrar medida sem objetivo | ADR-0018, ADR-0019 |
| 03-saude-e-exercicios | RF-SAU-PROGRESSO-008 | Gordura corporal estimada pelas dobras | ADR-0018, ADR-0019 |
| 06-landing-page | RF-LND-COOKIES-006 | Landing completa sem consentimento | ADR-0012, ADR-0021 |
| 06-landing-page | RF-LND-LEGAL-001 | Política de privacidade pública | ADR-0021, ADR-0003 |
| 06-landing-page | RF-LND-LEGAL-002 | Termos de uso públicos | ADR-0021, ADR-0003 |
| 06-landing-page | RF-LND-LEGAL-003 | Versão e data de vigência dos textos legais | ADR-0021, ADR-0018 |
| 06-landing-page | RF-LND-IDIOMA-001 | Todo o conteúdo em en-US e pt-BR | ADR-0021, ADR-0003 |
| 06-landing-page | RF-LND-IDIOMA-002 | Idioma da primeira visita | ADR-0003 |
| 06-landing-page | RF-LND-IDIOMA-003 | Trocar o idioma na mesma página | ADR-0003 |
| 06-landing-page | RF-LND-IDIOMA-005 | Idioma levado ao app | ADR-0003, ADR-0032 |
| 06-landing-page | RF-LND-IDIOMA-006 | Selos das lojas e formatos por idioma | n/a — Regra de conteúdo e de marca das lojas (selos e formato de datas por idioma); nenhuma decisão de arquitetura está envolvida. |
| 06-landing-page | RF-LND-INICIO-004 | Como funciona em 3 passos | n/a — Seção de conteúdo editorial da página inicial; a arquitetura da página já está nos RF-LND-INICIO-001 a 003. |
| 06-landing-page | RF-LND-INICIO-005 | Módulos do produto | n/a — Seção de conteúdo editorial (módulos do produto). |
| 06-landing-page | RF-LND-INICIO-007 | Privacidade e dependentes | n/a — Seção de conteúdo sobre privacidade; as obrigações vêm dos RNF de privacidade, não de um ADR. |
| 06-landing-page | RF-LND-INICIO-008 | Em breve: módulos futuros | n/a — Seção de conteúdo editorial (módulos futuros). |
| 06-landing-page | RF-LND-INICIO-009 | Perguntas frequentes | n/a — Seção de conteúdo editorial (perguntas frequentes). |
| 06-landing-page | RF-LND-INICIO-010 | Chamada final | ADR-0013 |
| 06-landing-page | RF-LND-INICIO-011 | Rodapé | ADR-0012, ADR-0003 |
| 06-landing-page | RF-LND-RECURSOS-002 | Seção Família e convites | n/a — Seção de conteúdo editorial (família e convites). |
| 06-landing-page | RF-LND-RECURSOS-003 | Seção Alimentação | n/a — Seção de conteúdo editorial (alimentação). |
| 06-landing-page | RF-LND-RECURSOS-004 | Seção Saúde e exercícios | n/a — Seção de conteúdo editorial (saúde e exercícios). |
| 06-landing-page | RF-LND-RECURSOS-006 | Chamada para obter o app no fim da página | ADR-0013 |
| 07-inicio | RF-INI-ATALHO-001 | Atalhos no Início | ADR-0042 |
| 07-inicio | RF-INI-ATALHO-003 | Atalhos padrão | ADR-0042 |
| 07-inicio | RF-INI-PASSOS-001 | Sugerir os primeiros passos | ADR-0042 |
| 07-inicio | RF-INI-PASSOS-002 | Passo feito some da lista | ADR-0042 |
| 07-inicio | RF-INI-PASSOS-003 | Dispensar os primeiros passos | ADR-0042 |
| 07-inicio | RF-INI-RESUMO-001 | Saudação com o nome e a data | ADR-0042, ADR-0015 |
| 07-inicio | RF-INI-RESUMO-002 | Pilha de avisos que pedem ação | ADR-0042 |
| 07-inicio | RF-INI-RESUMO-003 | Próxima refeição da família | ADR-0042 |
| 07-inicio | RF-INI-RESUMO-004 | Próximo treino de quem está usando | ADR-0042 |
| 07-inicio | RF-INI-RESUMO-005 | Atalho para o assistente | n/a — Só abre o Composer do assistente; a arquitetura do assistente é dos RFs do módulo 04. |
| 07-inicio | RF-INI-RESUMO-006 | Sem módulos "em breve" no app | n/a — Regra de produto (não mostrar módulos que não existem); nenhuma decisão de arquitetura. |
