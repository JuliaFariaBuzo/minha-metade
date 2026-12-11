# 🧩 Minha Metade — Sistema de Sorteio de Pares Secretos

![Status](https://img.shields.io/badge/Status-Em%20desenvolvimento-yellow)
![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E)
![Node.js](https://img.shields.io/badge/Node.js-339933)

## 📖 Sobre o projeto

O **Minha Metade** é uma aplicação web desenvolvida para facilitar a organização de eventos e sorteios de pares de frases complementares, oferecendo uma alternativa ao tradicional amigo secreto.

Diferentemente dos sorteios convencionais, nos quais os participantes recebem nomes de outras pessoas, neste sistema cada participante recebe uma frase que possui uma correspondente.

Por exemplo:

- Participante A: "Eu sou o queijo sem goiabada."
- Participante B: "Eu sou a goiabada sem queijo."

O objetivo da brincadeira é descobrir, durante a confraternização, quem possui a frase complementar à sua.

A plataforma permite que diferentes organizadores criem seus próprios eventos, utilizem uma biblioteca de frases predefinidas ou cadastrem pares personalizados, mantendo o sigilo dos resultados durante o sorteio.

## 🎯 Objetivos

- Automatizar o sorteio de frases complementares.
- Facilitar a participação remota em confraternizações.
- Garantir que uma mesma frase não seja sorteada mais de uma vez no mesmo evento.
- Preservar o sigilo dos resultados na aplicação.
- Permitir a criação e personalização de diferentes eventos.
- Disponibilizar uma biblioteca reutilizável de pares de frases.
- Aplicar conhecimentos de desenvolvimento full-stack, Engenharia de Software e modelagem de bancos de dados relacionais.

## ⚙️ Funcionalidades previstas

### Administrador

- [ ] Criar conta.
- [ ] Realizar autenticação.
- [ ] Visualizar, editar e excluir perfil.
- [ ] Criar, editar, visualizar e excluir eventos.
- [ ] Definir a quantidade de participantes.
- [ ] Configurar a senha de acesso ao evento.
- [ ] Gerar link de compartilhamento.
- [ ] Consultar a biblioteca pública de pares de frases.
- [ ] Cadastrar, editar e excluir pares personalizados.
- [ ] Selecionar e remover pares de um evento.
- [ ] Liberar e encerrar sorteios.
- [ ] Acompanhar o progresso do evento sem visualizar os resultados individuais.

### Participante

- [ ] Acessar um evento por meio de um link.
- [ ] Informar a senha do evento.
- [ ] Informar o nome, sem necessidade de criar uma conta.
- [ ] Sortear uma frase aleatoriamente.
- [ ] Consultar a própria frase por meio de um acesso individual protegido.
- [ ] Visualizar o status do evento.

## 📚 Biblioteca de frases

O sistema contará com duas categorias de pares de frases:

**Pares públicos**

Disponibilizados pela plataforma e acessíveis a todos os administradores, permitindo a reutilização em diferentes eventos.

**Pares privados**

Criados e personalizados pelo administrador, sendo acessíveis exclusivamente ao proprietário e reutilizáveis em seus próprios eventos.

Um evento poderá combinar pares públicos e privados.

## 📋 Regras de negócio

- Um administrador poderá gerenciar múltiplos eventos.
- Cada evento deverá possuir uma senha de acesso.
- A quantidade prevista de participantes deverá ser positiva e par.
- Cada par deverá conter exatamente duas frases complementares.
- A quantidade de frases deverá corresponder à quantidade prevista de participantes.
- Uma frase poderá ser sorteada apenas uma vez por evento.
- Cada inscrição poderá realizar somente um sorteio.
- Os sorteios deverão ocorrer exclusivamente em eventos abertos.
- Pares personalizados serão privados.
- O administrador não poderá visualizar os resultados individuais pelo painel administrativo.
- Alterações na biblioteca de frases não deverão modificar frases já incorporadas aos eventos.
- O sorteio deverá utilizar transações no banco de dados para evitar duplicidades em acessos simultâneos.
- A seleção de um par deverá incluir obrigatoriamente suas duas frases.

## 🛠️ Tecnologias previstas

| Tecnologia | Finalidade |
|---|---|
| HTML5 | Estrutura das interfaces |
| CSS3 | Estilização e responsividade |
| JavaScript | Interatividade |
| Node.js | Desenvolvimento back-end |
| Express.js | Construção da API REST |
| MySQL | Banco de dados relacional |
| MySQL Workbench | Modelagem e gerenciamento do banco |
| Git | Controle de versão |
| GitHub | Versionamento e documentação |
| Railway | Hospedagem da aplicação e do banco de dados |

## 🏗️ Arquitetura do sistema

O projeto terá uma arquitetura baseada no padrão MVC (Model-View-Controller), buscando separar responsabilidades e facilitar a manutenção e a escalabilidade da aplicação.

- **Model:** manipulação dos dados e comunicação com o banco de dados.
- **View:** interfaces e interação com os usuários.
- **Controller:** gerenciamento das requisições e integração entre as camadas.
- **Services:** implementação das regras de negócio e da lógica de sorteio.
- **API REST:** comunicação entre o front-end e o back-end.

## 🗄️ Modelagem do banco de dados

O banco de dados será desenvolvido utilizando MySQL, com as seguintes entidades:

| Entidade | Responsabilidade |
|---|---|
| ADM | Gerenciamento das contas administrativas |
| EVENTO | Armazenamento das informações dos eventos |
| PAR | Biblioteca de pares públicos e privados |
| FRASE | Armazenamento das frases complementares |
| PARTICIPANTE | Identificação dos participantes |
| EVENTO_PAR | Associação entre eventos e pares |
| EVENTO_FRASE | Controle das frases disponíveis em cada evento |
| EVENTO_PARTICIPANTE | Registro das participações e dos sorteios |

A modelagem considera relacionamentos 1:N e N:N, integridade referencial, chaves primárias, chaves estrangeiras e restrições de unicidade.

## 📐 Documentação

A documentação técnica será elaborada utilizando conceitos de Engenharia de Software e UML (Unified Modeling Language).

- [ ] Levantamento de requisitos funcionais.
- [ ] Levantamento de requisitos não funcionais.
- [ ] Documentação das regras de negócio.
- [ ] Diagrama de Casos de Uso.
- [ ] Diagrama de Classes.
- [ ] Diagrama de Objetos.
- [ ] Diagrama Entidade-Relacionamento (DER).
- [ ] Diagrama de Atividades.
- [ ] Diagrama de Sequência.
- [ ] Prototipação das interfaces.
- [ ] Documentação da API REST.

## 🔒 Segurança e privacidade

O sistema será desenvolvido considerando boas práticas de segurança:

- Armazenamento de senhas utilizando hash.
- Proteção de credenciais por meio de variáveis de ambiente.
- Autenticação e autorização administrativa.
- Validação de dados no back-end.
- Isolamento de dados entre administradores.
- Proteção contra SQL Injection.
- Controle de concorrência durante os sorteios.
- Restrição de acesso aos resultados individuais pela interface e pela API.

## 🚧 Etapas de desenvolvimento

- [x] Definição da proposta do projeto.
- [x] Identificação dos atores do sistema.
- [x] Levantamento inicial de funcionalidades.
- [x] Definição inicial das regras de negócio.
- [x] Modelagem inicial do banco de dados.
- [ ] Finalização da documentação UML.
- [ ] Prototipação das interfaces.
- [ ] Implementação do banco de dados.
- [ ] Desenvolvimento do back-end.
- [ ] Desenvolvimento do front-end.
- [ ] Integração entre as camadas.
- [ ] Testes funcionais e de segurança.
- [ ] Deploy da aplicação.

## 🚀 Status do projeto

**Em desenvolvimento — fase de planejamento e modelagem.**

Este projeto está sendo desenvolvido para fins de aprendizado, aplicação prática de conhecimentos em desenvolvimento de software e composição de portfólio profissional.

## 👩‍💻 Autora

**Júlia Faria Buzo**

Projeto desenvolvido com o objetivo de aplicar conhecimentos de Engenharia de Software, desenvolvimento web e bancos de dados relacionais na construção de uma solução para uma necessidade real.
