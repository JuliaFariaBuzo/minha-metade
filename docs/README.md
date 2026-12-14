# Documentação técnica — Minha Metade

Índice consolidado dos documentos planejados. Os diagramas e requisitos foram preparados anteriormente; este pacote complementa a documentação. Não representa software implementado ou testes executados.

## Requisitos e regras

- [Escopo](requisitos/escopo-do-projeto.md)
- [Requisitos funcionais](requisitos/requisitos-funcionais.md)
- [Requisitos não funcionais](requisitos/requisitos-nao-funcionais.md)
- [Regras de negócio](regras-de-negocio/regras-de-negocio.md)

## Modelagem

- [Índice de diagramas](INDICE-DIAGRAMAS.md)
- [Casos de uso](diagramas/casos-de-uso/diagrama-casos-de-uso.svg)
- [Especificação de casos de uso](diagramas/casos-de-uso/especificacao-casos-de-uso.md)
- [Classes](diagramas/classes/diagrama-classes.svg)
- [Objetos](diagramas/objetos/diagrama-objetos.svg)
- [Modelo conceitual](diagramas/der/modelo-conceitual.svg)
- [Modelo lógico](diagramas/der/modelo-logico.svg)
- [Dicionário de dados](diagramas/der/dicionario-de-dados.md)
- [Atividade: criar evento](diagramas/atividades/criacao-evento.svg)
- [Atividade: sortear frase](diagramas/atividades/realizacao-sorteio.svg)
- [Sequência: autenticação](diagramas/sequencia/autenticacao-adm.svg)
- [Sequência: criar evento](diagramas/sequencia/criacao-evento.svg)
- [Sequência: entrada](diagramas/sequencia/entrada-evento.svg)
- [Sequência: sorteio](diagramas/sequencia/realizacao-sorteio.svg)
- [Estados do evento](diagramas/estados/estados-evento.svg)

## Arquitetura, API e testes

- [Arquitetura do sistema](arquitetura/arquitetura-sistema.md)
- [Diagrama de arquitetura](arquitetura/diagrama-arquitetura.svg)
- [Contrato REST](api/endpoints.md)
- [Plano de testes](testes/plano-de-testes.md)
- [Casos de teste](testes/casos-de-teste.md)

## Pendências

- [ ] Criar e testar o schema MySQL; gerar modelo físico e arquivo Workbench pela autora.
- [ ] Atualizar DER lógico: coluna EVENTO_FRASE.id_par e FKs compostas, conforme dicionário.
- [ ] Validar decisões propostas (exclusão, retenção, acesso individual e sessão administrativa).
- [ ] Protótipos (não incluídos nesta entrega).
- [ ] Implementação, execução dos testes e deploy.

O pacote complementar substitui apenas este índice se já existir. Não substitui os requisitos nem os diagramas anteriores.
