# Contrato da API REST — Minha Metade

**Versão:** 0.2 — planejada. Prefixo `/api`, JSON UTF-8. `:id` e `:idEventoPar` são inteiros positivos; `:codigo` é o código público do evento. Campos com `?` são opcionais. Os diagramas anteriores omitiram `/api` em algumas mensagens; este contrato o adota de maneira uniforme.

## Autenticação e autorização

- ADM: Authorization: Bearer <token administrativo>, emitido em login; proprietário é extraído da credencial. Sessão local encerra descartando a credencial (UC03, sem endpoint; revogação imediata futura).
- Participante: Authorization: Bearer <token individual>, emitido na inscrição; verificar hash e vínculo com o código do evento. Não usar a senha coletiva como credencial de consulta do resultado.
- Público: não exige token, mas validação e inscrição exigem senha coletiva. A validação preliminar não cria autorização permanente; o servidor valida novamente na inscrição.
- Nenhuma resposta ADM contém a associação entre nome do participante e frase. UC26 (copiar) é ação local, sem endpoint. DTOs não incluem senha_hash nem token_acesso_hash.

## Endpoints

| Método | Caminho | Acesso | Entrada | Sucesso | Caso |
|---|---|---|---|---|---|
| POST | `/api/auth/register` | Público | nome, email, senha | 201 perfil | UC01 |
| POST | `/api/auth/login` | Público | email, senha | 200 token, expiresIn, perfil | UC02 |
| GET | `/api/perfil` | ADM | — | 200 perfil | UC04 |
| PATCH | `/api/perfil` | ADM | nome?, email?, senhaAtual?, novaSenha? | 200 perfil | UC05 |
| DELETE | `/api/perfil` | ADM | senhaAtual | 204 | UC06 |
| POST | `/api/eventos` | ADM | nome, descricao?, dataEvento, qtdParticipantes, senha | 201 evento, link | UC07, UC11 |
| GET | `/api/eventos` | ADM | — | 200 eventos próprios | UC08 |
| GET | `/api/eventos/:id` | ADM | — | 200 evento e pares incorporados (sem atribuições) | UC08, UC11 |
| PATCH | `/api/eventos/:id` | ADM | campos editáveis em rascunho | 200 evento | UC09 |
| DELETE | `/api/eventos/:id` | ADM | — | 204 | UC10 |
| POST | `/api/eventos/:id/pares` | ADM | idPar | 201 vínculo e duas cópias | UC12 |
| DELETE | `/api/eventos/:id/pares/:idEventoPar` | ADM | — | 204 | UC13 |
| POST | `/api/eventos/:id/abrir` | ADM | — | 200 evento | UC14 |
| POST | `/api/eventos/:id/encerrar` | ADM | — | 200 evento | UC15 |
| GET | `/api/eventos/:id/progresso` | ADM | — | 200 contagens e estado | UC16 |
| GET | `/api/pares` | ADM | visibilidade? (query PUBLICO ou PRIVADO) | 200 pares públicos e/ou próprios | UC17, UC19 |
| GET | `/api/pares/:id` | ADM | — | 200 par permitido | UC17, UC19 |
| POST | `/api/pares` | ADM | descricao, frases [texto1, texto2] | 201 par PRIVADO | UC18 |
| PATCH | `/api/pares/:id` | ADM | descricao?, frases? (duas) | 200 par privado | UC20 |
| DELETE | `/api/pares/:id` | ADM | — | 204 se não referenciado | UC21 |
| GET | `/api/participacao/:codigo` | Público | — | 200 nome e status (sem contagens ou frases) | UC22 |
| POST | `/api/participacao/:codigo/validar` | Público | senha | 200 acesso permitido, sem criar inscrição | UC22 |
| POST | `/api/eventos/:codigo/entrar` | Público | nome, senha | 201 token individual | UC23 |
| POST | `/api/eventos/:codigo/sortear` | Participante | — | 200 frase própria (nova ou existente) | UC24 |
| GET | `/api/participacao/:codigo/frase` | Participante | — | 200 frase própria | UC25 |
| GET | `/api/participacao/:codigo/status` | Participante | — | 200 contagens e estado | UC27 |

## Exemplos de contratos

### Criar evento

`POST /api/eventos`

```json
{"nome":"Natal em família","descricao":"Pares secretos","dataEvento":"2026-12-25T20:00:00-03:00","qtdParticipantes":4,"senha":"exemplo-senha-evento"}
```

Resposta 201:

```json
{"idEvento":12,"nome":"Natal em família","qtdParticipantes":4,"status":"RASCUNHO","codigoEvento":"exemplo-codigo","link":"https://exemplo.invalid/eventos/exemplo-codigo"}
```

### Criar par

`POST /api/pares`

```json
{"descricao":"Queijo e goiabada","frases":["Eu sou o queijo sem goiabada.","Eu sou a goiabada sem queijo."]}
```

Resposta 201: `{"idPar":5,"visibilidade":"PRIVADO","descricao":"Queijo e goiabada","frases":[{"ordem":1,"descricao":"Eu sou o queijo sem goiabada."},{"ordem":2,"descricao":"Eu sou a goiabada sem queijo."}]}`. A API define o proprietário, nunca aceita visibilidade pública ou idAdm do cliente.

### Inscrição

`POST /api/eventos/exemplo-codigo/entrar`

```json
{"nome":"Maria","senha":"exemplo-senha-evento"}
```

Resposta 201: `{"token":"TOKEN_FICTICIO_NAO_UTILIZAVEL"}`. Entregar token somente nessa resposta, após commit, e orientar a guardá-lo. Não incluir em URL. Não repetir automaticamente o POST de inscrição em falha de rede: pode ter criado a inscrição.

### Sorteio e reconsulta

`POST /api/eventos/exemplo-codigo/sortear` com bearer individual; sem corpo. Resposta 200: `{"frase":"Eu sou o queijo sem goiabada."}`. Mesma resposta se já sorteou, mesmo após encerramento. GET `/api/participacao/exemplo-codigo/frase` lê o resultado sem atribuir nova frase.

### Progresso

Resposta 200: `{"status":"ABERTO","qtdParticipantes":4,"inscritos":3,"sorteadas":2,"disponiveis":2}`. Dados agregados apenas.

## Validações e erros

Campos obrigatórios não vazios após trim; nome até 100 caracteres, e-mail até 255; descrição de par até 255; frases distintas e não vazias; limite de texto proposto 2000 caracteres por frase e descrição de evento; senha administrativa de no mínimo 12 e máximo 128 caracteres, coletiva de no mínimo 8 e máximo 128 (propostas); data ISO 8601 válida com fuso; qtdParticipantes inteiro positivo par. Normalizar e-mail; não alterar a senha por trim. Definir limite operacional de participantes antes da publicação. Rejeitar campos de privilégio e estados arbitrários no PATCH. Paginação e filtros adicionais são evolução futura.

| HTTP | Código de exemplo | Uso |
|---|---|---|
| 400 | VALIDACAO | Entrada inválida |
| 401 | NAO_AUTENTICADO | Credencial ausente/inválida ou senha incorreta |
| 403 | ACESSO_NEGADO | Token individual válido de outro evento |
| 404 | NAO_ENCONTRADO | Recurso inexistente ou privado de outro ADM |
| 409 | CONFLITO | Estado incompatível, duplicidade, falta de vaga, sem resultado ou dependências |
| 429 | LIMITE_TENTATIVAS | Excesso de solicitações |
| 500 | ERRO_INTERNO | Falha inesperada, sem detalhes SQL |
| 503 | INDISPONIVEL | Falha transitória após retentativas limitadas |

Formato: `{"erro":{"codigo":"CONFLITO","mensagem":"Não foi possível realizar a operação no estado atual."}}`. Usar Cache-Control: no-store para dados privados. Resposta 204 sem corpo. HTTPS em produção. Limitar tamanho do corpo JSON; registrar IDs de correlação, não conteúdo sensível.

## Observações

DELETE de perfil com dependências, de par referenciado ou de evento fora de rascunho retorna 409. Arquivamento não implementado nesta proposta. Link construído com APP_BASE_URL e código, sem senha. A recuperação individual exige o token; não permite busca pelo nome. As rotas são contrato planejado, não endpoints testados.
