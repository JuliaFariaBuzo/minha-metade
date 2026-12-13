# Requisitos funcionais — Minha Metade

**Versão:** 0.1 — proposta para revisão  
**Situação:** planejados, não implementados

Os requisitos funcionais descrevem as funcionalidades que o sistema deverá oferecer. Os identificadores RF serão usados para relacionar casos de uso e testes.

## 1. Administração e perfil

| ID | Requisito | Prioridade |
|---|---|---|
| RF01 | Permitir que o administrador crie uma conta com nome, e-mail e senha. | Alta |
| RF02 | Permitir autenticação e encerramento da sessão administrativa. | Alta |
| RF03 | Permitir que o administrador visualize seu perfil. | Alta |
| RF04 | Permitir que o administrador edite seu perfil. | Alta |
| RF05 | Permitir que o administrador solicite a exclusão de seu perfil, respeitando a integridade dos eventos associados. | Alta |

## 2. Eventos

| ID | Requisito | Prioridade |
|---|---|---|
| RF06 | Permitir criar eventos em rascunho, informando nome, descrição, data, quantidade prevista de participantes e senha. | Alta |
| RF07 | Permitir listar e consultar os próprios eventos. | Alta |
| RF08 | Permitir editar eventos conforme seu estado e regras de negócio. | Alta |
| RF09 | Permitir excluir os próprios eventos conforme as regras de integridade e estado. | Alta |
| RF10 | Gerar um código único e um link compartilhável para cada evento. | Alta |
| RF11 | Permitir selecionar e adicionar pares completos ao evento. | Alta |
| RF12 | Permitir remover pares do evento antes da abertura. | Alta |
| RF13 | Validar a configuração e permitir a abertura do sorteio. | Alta |
| RF14 | Permitir encerrar o evento. | Alta |
| RF15 | Exibir quantidade de frases sorteadas e disponíveis, sem resultados individuais no painel. | Alta |

## 3. Biblioteca de frases

| ID | Requisito | Prioridade |
|---|---|---|
| RF16 | Permitir consultar os pares públicos da biblioteca. | Alta |
| RF17 | Permitir criar pares personalizados privados, com duas frases complementares. | Alta |
| RF18 | Permitir listar e visualizar os próprios pares privados. | Alta |
| RF19 | Permitir editar os próprios pares privados sem alterar eventos que já os incorporaram. | Alta |
| RF20 | Permitir excluir ou arquivar os próprios pares privados, preservando referências históricas. | Alta |
| RF21 | Permitir combinar pares públicos e privados em um mesmo evento. | Alta |

## 4. Participação e sorteio

| ID | Requisito | Prioridade |
|---|---|---|
| RF22 | Permitir acessar o evento por seu código ou link. | Alta |
| RF23 | Validar a senha coletiva do evento. | Alta |
| RF24 | Permitir informar o nome e criar uma inscrição sem conta de usuário, respeitando a capacidade do evento. | Alta |
| RF25 | Emitir um token secreto individual associado à inscrição, sem cadastro de login e senha. | Alta |
| RF26 | Permitir sortear aleatoriamente uma frase disponível, registrando a atribuição de forma atômica. | Alta |
| RF27 | Retornar o resultado existente caso a mesma inscrição solicite novo sorteio, sem atribuir outra frase. | Alta |
| RF28 | Permitir consultar exclusivamente a própria frase mediante token válido. | Alta |
| RF29 | Permitir visualizar o status e o progresso agregado do evento. | Alta |
| RF30 | Permitir copiar a própria frase para guardá-la. | Média |

## 5. Observações de modelagem

A exclusão de contas, eventos e pares já referenciados necessita de política definitiva (restrição, arquivamento ou exclusão controlada). O token individual será necessário para recuperar a frase; a forma de entrega e armazenamento ainda será definida. O nome informado não será usado como prova de identidade.

## 6. Referências internas

- [Escopo](escopo-do-projeto.md)
- [Regras de negócio](../regras-de-negocio/regras-de-negocio.md)
