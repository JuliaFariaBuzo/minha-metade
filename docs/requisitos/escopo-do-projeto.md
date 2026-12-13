# Escopo do projeto — Minha Metade

**Versão:** 0.1 — proposta para revisão  
**Situação:** planejamento e modelagem

## 1. Contextualização

O Minha Metade é uma aplicação web para organização de eventos e sorteios de frases complementares. A proposta surgiu da necessidade de incluir familiares que moram longe em uma brincadeira semelhante ao amigo secreto, sem depender de e-mails ou de contas individuais para os participantes.

Cada pessoa recebe uma frase que possui uma metade correspondente, como “Eu sou o queijo sem goiabada” e “Eu sou a goiabada sem queijo”. Na confraternização, os participantes descobrem quem recebeu a frase complementar.

## 2. Objetivo geral

Desenvolver uma plataforma web reutilizável para criação de eventos e realização de sorteios de frases complementares, com controle de acesso, integridade dos sorteios e privacidade dos resultados na aplicação.

## 3. Objetivos específicos

- Permitir que administradores criem e gerenciem múltiplos eventos.
- Disponibilizar uma biblioteca pública de pares de frases e uma coleção privada por administrador.
- Permitir a participação remota mediante link e senha do evento, sem conta individual.
- Sortear frases aleatoriamente, sem repetição dentro do mesmo evento.
- Permitir a consulta da própria frase mediante acesso individual protegido.
- Exibir o progresso do sorteio sem revelar resultados individuais ao administrador do evento.
- Aplicar conceitos de Engenharia de Software, desenvolvimento full-stack e modelagem relacional.

## 4. Público-alvo e atores

- **Administrador:** pessoa que organiza eventos, gerencia seu perfil e seleciona ou cria pares de frases.
- **Participante:** pessoa convidada que acessa o evento, informa o nome e realiza o sorteio, sem criar conta.
- **Responsável pela plataforma:** mantém a biblioteca pública inicialmente por script de carga, sem painel próprio previsto para o MVP.

## 5. Dentro do escopo (MVP)

Autenticação e CRUD administrativo; CRUD de eventos; biblioteca pública e privada; seleção de pares completos; configuração de quantidade prevista, data e senha; compartilhamento de link; inscrição de participantes; sorteio transacional; consulta individual do resultado; status e progresso do evento.

## 6. Fora do escopo inicial

Envio automático de e-mails ou WhatsApp; aplicativo móvel nativo; pagamentos; chat; notificações em tempo real; contas permanentes de participantes com login; painel geral da plataforma; sorteio tradicional por nomes; recuperação de acesso individual perdido por identidade verificada.

## 7. Premissas e limitações

- A quantidade prevista de participantes será positiva e par.
- O organizador compartilhará o link e a senha pelos canais de sua preferência.
- A senha coletiva e o nome não comprovam identidade nem impedem múltiplas inscrições pela mesma pessoa. O MVP limita um sorteio por inscrição.
- O acesso individual será baseado em um token secreto. Quem perder o token poderá perder acesso ao resultado.
- O sigilo no painel e na API não impede o proprietário da infraestrutura de consultar diretamente o banco de dados.
- O código será público no GitHub, mas credenciais e dados reais não serão publicados.

## 8. Tecnologias previstas

HTML5, CSS3, JavaScript, Node.js, Express.js, MySQL, MySQL Workbench, Git/GitHub e Railway. A arquitetura prevista é MVC com camada de serviços e API REST.

## 9. Documentos relacionados

- [Requisitos funcionais](requisitos-funcionais.md)
- [Requisitos não funcionais](requisitos-nao-funcionais.md)
- [Regras de negócio](../regras-de-negocio/regras-de-negocio.md)
