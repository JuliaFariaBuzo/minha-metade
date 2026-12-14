# Arquitetura do sistema — Minha Metade

**Versão:** 0.2 — proposta, não implementada.

## Visão geral

Aplicação web responsiva, HTML/CSS/JS, Node.js + Express, MySQL (InnoDB), MVC com camada de serviços e API REST. GitHub contém código e documentação; Railway hospeda a aplicação e o banco. Ver [diagrama](diagrama-arquitetura.svg).

## Responsabilidades

| Camada | Responsabilidade |
|---|---|
| views / public | Formulários e telas; apresentar resultados próprios; chamadas HTTP; sem credenciais de banco. |
| routes | Associar métodos e URLs aos controllers. |
| middlewares | Autenticação, validação, rate limit, tratamento de erros. |
| controllers | Interpretar requisições, chamar serviços e devolver DTOs/status HTTP. |
| services | Autorização por proprietário, regras de negócio, transações e sorteio. |
| models | Consultas parametrizadas e mapeamento de dados, recebendo a mesma conexão da transação. |
| config | Pool mysql2, variáveis de ambiente, configuração de segurança. |
| MySQL | Persistência, restrições, índices, locks e atomicidade. |

## Organização sugerida

```text
src/
  app.js             # Express, middlewares, rotas
  server.js          # iniciar servidor na porta PORT
  config/database.js
  routes/            # auth, perfil, eventos, pares, participacao
  controllers/
  services/          # auth, evento, biblioteca, participacao, sorteio
  models/
  middlewares/
  views/
  public/            # css, js, images
 database/           # na raiz: schema.sql e seed.sql, a criar pela autora
 tests/              # na raiz: testes executáveis
```

## Fluxos críticos e concorrência

- Criar par: transação insere par e exatamente duas frases; alteração preserva IDs e ordem. Exclusão respeita vínculos.
- Selecionar par: bloquear evento por PK (`SELECT ... FOR UPDATE`), validar proprietário e RASCUNHO; bloquear par e ler as duas frases; checar unicidade e capacidade; gravar EVENTO_PAR e duas EVENTO_FRASE com o texto copiado e id_par; commit.
- Abrir evento: bloquear evento; validar total de frases, dois itens por par, capacidade positiva e par; atualizar estado.
- Inscrever: validar senha coletiva com Argon2id; na transação bloquear evento, revalidar senha se houve alteração, checar estado/capacidade; gerar token com `crypto.randomBytes(32)` e codificar base64url, gravar SHA-256 hexadecimal; criar PARTICIPANTE e EVENTO_PARTICIPANTE; commit antes de entregar token.
- Sortear: localizar inscrição pelo hash e código; iniciar transação (READ COMMITTED sugerido), bloquear evento e depois inscrição; revalidar vínculo. Se já atribuída, devolver resultado existente sem exigir ABERTO. Se não, exigir ABERTO, selecionar aleatoriamente uma frase não atribuída daquele evento (`ORDER BY RAND()` adequado para eventos pequenos), atualizar inscrição e data; concluir evento quando não houver frase livre. Commit antes de responder. Rollback em erro, liberar conexão no finally. Unicidade e FKs compostas funcionam como segunda barreira. Repetição após falha de resposta retorna resultado já confirmado. Todas as alterações de estado/inscrição/atribuição devem obter o mesmo lock do evento antes de consultar contagens. Evitar chamadas externas enquanto a transação está aberta. Em deadlock/timeout, rollback e retentativa limitada; não retentar indefinidamente.

## Segurança

- Senhas administrativas e coletivas com Argon2id e salt gerado pela biblioteca; nunca SHA-1/SHA-256 simples para senhas humanas. Token aleatório de 256 bits pode usar SHA-256 por sua alta entropia.
- Administrador: proposta inicial de JWT assinado de curta duração (15 min) enviado em Authorization: Bearer, mantido em memória na interface; exigir nova autenticação ao expirar. Validar assinatura, algoritmo, expiração, emissor, audiência e existência da conta. Logout local descarta token; revogação imediata de tokens já emitidos, inclusive após troca de senha, exige mecanismo adicional. Para produção pública, implementar revogação ou sessão de servidor antes de uso amplo.
- Participante: token opaco individual, enviado em Authorization: Bearer, nunca na URL. Exibir uma vez para guardar/copiar; permitir reentrada com código e token, sem depender do navegador. Sem recuperação por nome; perder token ou resposta de inscrição pode exigir intervenção futura. Não reenviar inscrição automaticamente após resposta incerta.
- Separar middlewares administrativos e de participação; não devolver hashes, tokens de terceiros, nem associação nome/frase em rotas ADM. Não registrar segredos nem corpos sensíveis; Cache-Control: no-store nas respostas privadas. HTTPS, validação de entradas e consultas parametrizadas; escapar texto na interface contra XSS; limitar tentativas de senha, cadastro e sorteio.
- Sigilo é da aplicação, não do proprietário da infraestrutura: consulta direta ao banco pode revelar resultados. Nome e senha coletiva não verificam identidade.

## Implantação e configuração

Railway: um serviço Node e um serviço MySQL, preferencialmente rede privada. Variáveis propostas: PORT, NODE_ENV, DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET, APP_BASE_URL. Guardar valores reais fora do Git; usar `.env.example` fictício; conta MySQL da aplicação com privilégios mínimos; migrações com usuário separado. Usar UTC nas conexões; datas exibidas no fuso do usuário. Servir front-end e API na mesma origem. Configurar backups e avaliar consumo da hospedagem antes do evento; não assumir gratuidade ou disponibilidade contínua.

## Decisões e limites do MVP

CRUD de eventos somente em RASCUNHO; encerramento preserva histórico. Exclusão de ADM sem dependências e pares não referenciados; exclusão de rascunho sem inscrições, em transação. Arquivamento/retenção e recuperação de token ainda requerem decisão. Para o MVP, uma pessoa pode criar mais de uma inscrição; o limite é por inscrição, não identidade. O modelo físico terá uma coluna adicional id_par em EVENTO_FRASE para reforçar a integridade, sem aumentar o número de tabelas.
