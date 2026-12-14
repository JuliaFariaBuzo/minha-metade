# Dicionário de dados — Minha Metade

**Versão:** 0.2 — proposta para MySQL 8.0.16+ / 8.4, InnoDB, utf8mb4.

PK = chave primária; FK = chave estrangeira; UK = chave única; AI = AUTO_INCREMENT; NN = NOT NULL. Identificadores são INT positivos gerados pelo banco. Datas em UTC (configurar conexão).

O modelo lógico anterior possui oito tabelas. A implementação proposta acrescenta `EVENTO_FRASE.id_par` para validar o par de origem diretamente por FKs compostas. Atualizar o DER lógico quando o modelo físico for criado.

## ADM

| Campo | Tipo | Restrições | Finalidade |
|---|---|---|---|
| id_adm | INT | PK, AI, NN | Identificador da conta |
| nome | VARCHAR(100) | NN | Nome |
| email | VARCHAR(255) | UK, NN | E-mail normalizado pelo serviço |
| senha_hash | VARCHAR(255) | NN | Hash Argon2id da senha |

## EVENTO

| Campo | Tipo | Restrições | Finalidade |
|---|---|---|---|
| id_evento | INT | PK, AI, NN | Identificador |
| id_adm | INT | FK ADM, NN | Proprietário |
| nome | VARCHAR(100) | NN | Nome |
| descricao | TEXT | NULL | Descrição opcional |
| data_evento | DATETIME | NN | Data em UTC |
| qtd_participantes | INT | NN, CHECK > 0 e par | Capacidade prevista |
| senha_hash | VARCHAR(255) | NN | Hash Argon2id da senha coletiva |
| codigo_evento | VARCHAR(100) | UK, NN | Código de compartilhamento, sensível a maiúsculas |
| status | ENUM(RASCUNHO, ABERTO, CONCLUIDO, ENCERRADO) | NN, DEFAULT RASCUNHO | Estado |

## PAR

| Campo | Tipo | Restrições | Finalidade |
|---|---|---|---|
| id_par | INT | PK, AI, NN | Identificador |
| id_adm | INT | FK ADM, NULL | Proprietário privado; NULL para público |
| descricao | VARCHAR(255) | NN | Título/descrição do par |
| visibilidade | ENUM(PUBLICO, PRIVADO) | NN, DEFAULT PRIVADO | Categoria de acesso |
| data_criacao | DATETIME | NN, DEFAULT CURRENT_TIMESTAMP | Criação em UTC |

## FRASE

| Campo | Tipo | Restrições | Finalidade |
|---|---|---|---|
| id_frase | INT | PK, AI, NN | Identificador da frase original |
| id_par | INT | FK PAR, NN | Par de origem |
| descricao | TEXT | NN | Texto original |
| ordem | TINYINT | NN, CHECK IN (1,2) | Posição fixa no par |

## PARTICIPANTE

| Campo | Tipo | Restrições | Finalidade |
|---|---|---|---|
| id_participante | INT | PK, AI, NN | Identificador interno; não é conta |
| nome | VARCHAR(100) | NN | Nome informado, não verificado |

## EVENTO_PAR

| Campo | Tipo | Restrições | Finalidade |
|---|---|---|---|
| id_evento_par | INT | PK, AI, NN | Identificador da seleção |
| id_evento | INT | FK EVENTO, NN | Evento |
| id_par | INT | FK PAR, NN | Par selecionado |

## EVENTO_FRASE

| Campo | Tipo | Restrições | Finalidade |
|---|---|---|---|
| id_evento_frase | INT | PK, AI, NN | Identificador da frase no evento |
| id_evento | INT | FK EVENTO, NN | Evento |
| id_evento_par | INT | FK composta EVENTO_PAR, NN | Vínculo do par |
| id_par | INT | NN, componente de FKs compostas | Par de origem; acrescentado para integridade |
| id_frase | INT | FK composta FRASE, NN | Frase original |
| texto_frase | TEXT | NN | Cópia imutável do texto após abertura |

## EVENTO_PARTICIPANTE

| Campo | Tipo | Restrições | Finalidade |
|---|---|---|---|
| id_evento_participante | INT | PK, AI, NN | Identificador da inscrição |
| id_evento | INT | FK EVENTO, NN | Evento |
| id_participante | INT | FK PARTICIPANTE, NN | Participante |
| id_evento_frase | INT | FK composta EVENTO_FRASE, UK, NULL | Frase atribuída; NULL antes de sortear |
| token_acesso_hash | VARCHAR(255) | UK, NN | SHA-256 hexadecimal de token aleatório; ASCII binário |
| data_entrada | DATETIME | NN, DEFAULT CURRENT_TIMESTAMP | Entrada em UTC |
| data_sorteio | DATETIME | NULL | Momento do sorteio em UTC |

## Chaves e invariantes adicionais

| Tabela | Restrição |
|---|---|
| PAR | CHECK: PUBLICO exige id_adm NULL; PRIVADO exige id_adm preenchido. |
| FRASE | UNIQUE(id_par, ordem); UNIQUE(id_frase, id_par) para FK composta. |
| EVENTO_PAR | UNIQUE(id_evento, id_par); UNIQUE(id_evento_par, id_evento, id_par) para FK composta. |
| EVENTO_FRASE | UNIQUE(id_evento, id_frase); UNIQUE(id_evento_frase, id_evento); FK(id_evento_par, id_evento, id_par) → EVENTO_PAR; FK(id_frase, id_par) → FRASE. |
| EVENTO_PARTICIPANTE | UNIQUE(id_evento, id_participante); UNIQUE(id_evento_frase), aceita múltiplos NULL; FK(id_evento_frase, id_evento) → EVENTO_FRASE; CHECK: frase e data_sorteio ambas nulas ou ambas preenchidas. |

As FKs usam RESTRICT por padrão. Índices de FKs são criados conforme necessário pelo InnoDB. Exclusões permitidas são explícitas e transacionais; sem cascatas destrutivas. Um par deve ter exatamente duas frases: CHECK e UNIQUE limitam as posições, mas a existência das duas é validada no serviço em uma transação. Capacidade, permissões, estados, cópias e aleatoriedade também pertencem ao serviço. Não existe campo `utilizada`: a atribuição é derivada de EVENTO_PARTICIPANTE. O link deriva do código do evento; não é armazenado. O modelo não impede que uma pessoa crie várias inscrições com a senha coletiva. A tabela PARTICIPANTE não contém credenciais, e não se reutiliza um cadastro apenas pelo nome.
