# 2026-12-13 — Landing em prod (Amplify como ponte) e serviço da lista de espera

Pedido do responsável (thread do projeto):

> Use a mesma estratégia pra prod e implemente o serviço de espera

Contexto passado pelo coordenador: a landing não está em prod porque o CloudFront segue bloqueado pela verificação de
conta AWS; o dev web está no ar em https://dev.my-family-pal.com via Amplify como ponte. Pedido: (1) publicar a landing
em prod, em `my-family-pal.com`, com a mesma ponte do Amplify (zona apex no Route 53 da conta `mfp-shared`); (2)
implementar o `servico-lista-de-espera` (ADR-0037, RFs de `06-landing-page/capacidades/lista-de-espera`) e ligá-lo à
landing em dev e prod. A tela de consentimento OAuth de prod depende de `/privacy/` e `/terms/` da landing de prod.
