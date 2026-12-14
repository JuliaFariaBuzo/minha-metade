# Plano de testes — Minha Metade

**Versão:** 0.2 — planejado, não executado.

## Objetivo e escopo

Validar requisitos RF01–RF30 e regras RN01–RN33, incluindo autorização por proprietário, integridade do MySQL, privacidade, capacidade e concorrência, fluxo de cadastro, biblioteca e sorteio. Protótipos e interface final ainda não disponíveis; seus testes serão executados após implementação.

## Estratégia

| Nível | Abordagem | Alvos |
|---|---|---|
| Unitário | node:test ou framework equivalente | Validação, estados, seleção de pares, DTOs, regras de autorização. |
| Integração | Supertest (proposto), MySQL real isolado | Rotas, FKs, hashes, rollback, unicidade e concorrência. |
| E2E | Navegador e, futuramente, Playwright | Fluxos ADM e participante, recuperação com token, responsividade. |
| Segurança | Testes negativos automatizados e inspeção | IDOR, SQL injection, XSS, rate limit, exposição de credenciais/resultados. |
| Desempenho | Carga concorrente em ambiente aquecido | p95 proposto de até 2 s para 20 sorteios simultâneos (RNF17), sem duplicidade. |

## Ambiente e dados

MySQL 8.0.16+ ou 8.4, InnoDB; schema de teste separado e credenciais próprias, nunca produção. UTC; variáveis `.env.test` fora do Git. Criar fixtures: ADM A e B, dois pares públicos e um privado de cada ADM, eventos em cada estado, inscrições com e sem frase. Usar tokens e senhas fictícios. Resetar banco entre cenários com ordem de dependências; testes concorrentes usam conexões independentes e dados isolados. Nunca executar testes destrutivos no Railway de produção.

## Execução

1. Instalar dependências de teste quando a aplicação existir; criar banco isolado e executar schema.
2. Rodar testes unitários, integração e E2E; guardar resultados e versão do commit.
3. Para concorrência, disparar requisições com barreira de início (Promise.all e conexões independentes), verificar respostas e consultar estado final do banco.
4. Testar rollback com falha injetada entre UPDATE e COMMIT; confirmar ausência de alteração parcial. Simular resposta perdida após commit, repetir token e confirmar mesma frase.
5. Revisar segurança, logs e acesso via dispositivos. Repetir testes após correção.

## Critérios de entrada e saída

Entrada: requisitos revisados, schema aplicado em ambiente de testes e endpoints implementados. Saída: todos os casos críticos (autorização, duplicidade, estado, transação e integridade) aprovados; nenhuma falha crítica/alta aberta; resultados documentados. Meta de desempenho é inicial, não garantia. Falhas restantes precisam de decisão explícita antes de release.

## Registro de evidências

Para cada CT registrar: data, ambiente/versão, commit, dados usados, esperado, observado, status (não executado/aprovado/reprovado/bloqueado), evidência sem segredos e issue associada. Ver [casos de teste](casos-de-teste.md). Os scripts executáveis ficarão em `tests/` da raiz, e não nesta pasta.
