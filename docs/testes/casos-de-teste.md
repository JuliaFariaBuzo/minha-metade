# Casos de teste — Minha Metade

**Versão:** 0.2 — todos os casos não executados.

Usar [plano de testes](plano-de-testes.md), [requisitos](../requisitos/requisitos-funcionais.md) e [regras](../regras-de-negocio/regras-de-negocio.md). Preparar fixtures conforme cenário; executar operações SQL negativas apenas em banco descartável.

| ID | Referência | Cenário / ação | Resultado esperado | Status |
|---|---|---|---|---|
| CT01 | RF01 | Cadastrar ADM com dados válidos | 201; conta criada; senha em hash | Não executado |
| CT02 | RF01 | Cadastrar e-mail já existente | 409; nenhuma nova conta | Não executado |
| CT03 | RF02 | Login válido / inválido e logout local | 200 com token / 401; interface descarta token no logout | Não executado |
| CT04 | RF03–RF04 | Consultar e editar perfil; tentar trocar e-mail sem senha atual | 200 sem hash; alteração sensível recusada sem senha | Não executado |
| CT05 | RF05, RN31 | Excluir ADM sem vínculos e outro com vínculos | 204 no primeiro; 409 no segundo | Não executado |
| CT06 | RF06, RN03 | Criar evento com 4 participantes e depois com 3, 0 e -2 | 201 RASCUNHO; inválidos 400 | Não executado |
| CT07 | RF07, RN01 | ADM A lista e tenta acessar evento de B | Lista só A; acesso a B 404 | Não executado |
| CT08 | RF08–RF09 | Editar/excluir rascunho sem inscrição; tentar em evento aberto | 200/204; aberto 409 | Não executado |
| CT09 | RF10, RN24 | Criar dois eventos e compartilhar link | Códigos distintos; URL sem senha | Não executado |
| CT10 | RF16, RN15 | ADM A e B consultam biblioteca pública | Ambos veem os pares públicos | Não executado |
| CT11 | RF17, RN04 | Criar par com duas frases; tentar uma frase, três ou textos iguais | 201 para válido; 400 para inválidos | Não executado |
| CT12 | RF18, RN18 | ADM B lista ou consulta par privado de A | Não aparece na lista; detalhe 404 | Não executado |
| CT13 | RF19, RN22 | Incorporar par, editar textos na biblioteca | Cópias no evento não mudam | Não executado |
| CT14 | RF20, RN31 | Excluir par não utilizado e par referenciado | 204 / 409; histórico preservado | Não executado |
| CT15 | RF11, RF21, RN19 | Adicionar par público e privado próprio a evento | Dois vínculos e quatro cópias | Não executado |
| CT16 | RN18, RN21 | Adicionar par privado alheio ou repetir par | 404 / 409; nenhuma cópia indevida | Não executado |
| CT17 | RN05, RN13 | Adicionar par acima da capacidade; tentar liberar com total incompleto | 409; sem alteração parcial | Não executado |
| CT18 | RF12, RN12 | Remover par em rascunho e tentar após abertura | Duas cópias removidas em rascunho; 409 após abertura | Não executado |
| CT19 | RF13 | Liberar evento com configuração completa | 200 ABERTO | Não executado |
| CT20 | RF14, RN33 | Encerrar evento aberto e tentar reabrir | ENCERRADO; reabertura 409 | Não executado |
| CT21 | RF15, RN10 | Consultar progresso via ADM e inspecionar JSON | Contagens corretas; sem associação nome/frase | Não executado |
| CT22 | RF22–RF23 | Acessar código existente/inexistente; senha errada | 200 / 404; senha errada 401 | Não executado |
| CT23 | RF24–RF25 | Inscrever nome com senha correta e evento aberto | 201; token entregue; hash no banco; frase NULL | Não executado |
| CT24 | RN26, RN28 | Disparar 3 inscrições simultâneas com 1 vaga | Somente uma 201, demais 409; capacidade não excedida | Não executado |
| CT25 | RF26, RN06–RN07 | Sortear com token válido | 200; uma atribuição e data de sorteio | Não executado |
| CT26 | RN07, RN14 | 20 inscrições válidas disputam 20 frases simultaneamente | 20 atribuições distintas; evento CONCLUIDO; medir p95 | Não executado |
| CT27 | RF27, RN30 | Enviar 2 sorteios simultâneos com o mesmo token | Ambos retornam a mesma frase; uma atribuição | Não executado |
| CT28 | RN29 | Via SQL de teste tentar atribuir frase de outro evento | FK composta rejeita UPDATE | Não executado |
| CT29 | RN29 | Via SQL de teste tentar incluir frase de par diferente do EVENTO_PAR | FK composta rejeita INSERT | Não executado |
| CT30 | RNF15 | Injetar erro após UPDATE e antes do COMMIT | Rollback; sem atribuição ou mudança de estado parcial | Não executado |
| CT31 | RN30 | Simular perda da resposta após COMMIT e repetir token | Retorna frase existente; sem consumir outra | Não executado |
| CT32 | RN27 | Atribuir última frase livre | Estado CONCLUIDO na mesma transação | Não executado |
| CT33 | RF28, RN11 | Consultar própria frase e tentar usar token em outro evento | 200 própria; outro evento 403; token inválido 401 | Não executado |
| CT34 | RN32–RN33 | Encerrar evento com inscritos com e sem frase; consultar e sortear | Resultado existente acessível; nova atribuição/inscrição 409 | Não executado |
| CT35 | RF29–RF30 | Consultar status e copiar própria frase | Contagens sem terceiros; clipboard contém texto próprio | Não executado |
| CT36 | RNF01–RNF02, RNF07 | Inspecionar banco, Git e respostas | Senhas e tokens não estão em texto puro; sem credenciais reais no Git | Não executado |
| CT37 | RNF03–RNF04 | Tentar IDOR, payload SQL injection e XSS em nome/frase | Sem acesso alheio; sem SQL executado; texto escapado | Não executado |
| CT38 | RNF05, RNF16 | Exceder limite de tentativas e revisar logs | 429; HTTPS em produção; sem segredos/resultados nos logs | Não executado |
| CT39 | RNF09 | Inserir posição de frase 3 ou posição repetida; PAR privado sem dono | CHECK/UNIQUE rejeitam operações | Não executado |
| CT40 | RNF10–RNF11 | Usar telas em celular e desktop e navegar por teclado | Sem cortes indevidos; rótulos e foco visíveis | Não executado |
| CT41 | RNF12–RNF14 | Revisar camadas e acessar deploy de outro dispositivo | Camadas separadas; MySQL remoto; computador local desligado | Não executado |
| CT42 | RNF17–RNF18 | Executar suíte crítica e carga de CT26 | Cobertura das regras críticas; p95 até 2 s como meta inicial | Não executado |
| CT43 | RN25 | Inscrever mesmo nome duas vezes com capacidade disponível | Duas inscrições possíveis; documentar limitação, sem afirmar identidade | Não executado |
| CT44 | RN08, RN20 | Usar o mesmo par em dois eventos e sortear em ambos | Atribuições independentes; sem bloquear frase de outro evento | Não executado |
| CT45 | RNF06 | Tentar obter resultado por rota ADM, senha coletiva ou sem token | Nenhuma associação individual exposta | Não executado |
| CT46 | RF28, RN32 | Abrir outro navegador e usar código + token guardado | Consulta do próprio resultado sem cadastro; sem token não recupera | Não executado |

## Modelo de registro de execução

- ID / data / commit / ambiente:
- Pré-condições e dados fictícios:
- Passos executados:
- Resultado observado:
- Status e evidência sanitizada:
- Issue / reteste:
