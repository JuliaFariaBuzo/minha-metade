# Requisitos não funcionais — Minha Metade

**Versão:** 0.1 — proposta para revisão  
**Situação:** planejados, não verificados

Os requisitos não funcionais definem atributos de qualidade e restrições técnicas da aplicação.

| ID | Categoria | Requisito | Critério de aceitação proposto |
|---|---|---|---|
| RNF01 | Segurança | Senhas administrativas e de eventos deverão ser armazenadas por hash de senha adequado, com salt e parâmetros seguros. | Nenhuma senha em texto puro no banco; verificação por biblioteca de Argon2id ou bcrypt. |
| RNF02 | Segurança | Credenciais privadas deverão ser mantidas em variáveis de ambiente. | Repositório contém apenas `.env.example` com valores fictícios; `.env` é ignorado. |
| RNF03 | Segurança | A API deverá validar autenticação, autorização e propriedade dos recursos. | Requisições de um administrador a recursos privados de outro são recusadas. |
| RNF04 | Segurança | A API deverá validar dados e usar consultas parametrizadas. | Entradas inválidas são recusadas; dados fornecidos pelo usuário não são concatenados em SQL. |
| RNF05 | Segurança | O acesso em produção deverá utilizar HTTPS e limitar tentativas abusivas de autenticação e senha de evento. | HTTPS ativo; excesso de tentativas recebe resposta de limitação. |
| RNF06 | Privacidade | O painel e a API administrativa não deverão expor a associação entre participante e frase. | Nenhuma rota administrativa devolve o resultado individual. |
| RNF07 | Privacidade | Tokens individuais deverão ser imprevisíveis, gerados criptograficamente e armazenados por hash. | O banco não contém o token em texto puro; uma inscrição não consegue consultar outra sem seu segredo. |
| RNF08 | Integridade | Sorteios simultâneos não deverão gerar atribuições duplicadas. | Testes concorrentes demonstram unicidade por evento e inscrição, com transações e restrições no MySQL. |
| RNF09 | Integridade | A modelagem deverá preservar integridade referencial e as frases incorporadas aos eventos. | Chaves estrangeiras e restrições válidas; alterações da biblioteca não modificam textos históricos. |
| RNF10 | Usabilidade | Interfaces deverão ser responsivas e utilizáveis em celulares e computadores. | Fluxos principais funcionam em telas estreitas e largas sem rolagem horizontal indevida. |
| RNF11 | Acessibilidade | Formulários e ações deverão ter identificação clara, navegação por teclado e contraste adequado. | Campos possuem rótulos; foco visível e erros compreensíveis. |
| RNF12 | Manutenibilidade | O código deverá separar rotas, controllers, serviços, models e interfaces. | Estrutura modular documentada e regras de sorteio concentradas na camada de serviços. |
| RNF13 | Tecnologia | O sistema deverá utilizar Node.js, Express e MySQL. | Aplicação conecta-se ao MySQL e disponibiliza os endpoints HTTP previstos. |
| RNF14 | Implantação | A aplicação deverá ser acessível remotamente, sem depender do computador da desenvolvedora. | Ambiente publicado permite acesso remoto à aplicação e utiliza banco hospedado. |
| RNF15 | Confiabilidade | Falhas no sorteio deverão impedir gravações incompletas. | Uma falha durante a transação provoca rollback; repetir a solicitação não cria outro resultado. |
| RNF16 | Privacidade | Registros de aplicação não deverão conter senhas, tokens secretos nem resultados individuais desnecessários. | Revisão dos logs não identifica esses dados. |
| RNF17 | Desempenho | As operações principais deverão responder em tempo adequado para eventos pequenos. | Meta inicial proposta: percentil 95 de até 2 segundos para sorteio com 20 requisições simultâneas, a validar no ambiente de hospedagem aquecido. |
| RNF18 | Testabilidade | As regras críticas deverão possuir testes automatizados. | Testes cobrem autorização, capacidade, pares, sorteios simultâneos e reconsulta. |

## Observações

Os critérios acima são metas de desenvolvimento, não resultados medidos. O acesso privilegiado ao banco não é bloqueado pelo sigilo do painel. A meta de desempenho, a retenção de dados pessoais e a política de recuperação de acesso ainda precisam de validação.
