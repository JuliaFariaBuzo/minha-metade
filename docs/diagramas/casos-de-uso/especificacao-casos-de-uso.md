# Especificação dos casos de uso — Minha Metade

**Versão:** 0.2 — proposta de implementação.

Referências: [requisitos funcionais](../../requisitos/requisitos-funcionais.md), [regras de negócio](../../regras-de-negocio/regras-de-negocio.md) e [diagrama](diagrama-casos-de-uso.svg). Os identificadores UC são novos; RF e RN preservam a numeração existente. As ações administrativas usam a identidade da sessão, nunca um id informado pelo cliente.

## UC01 — Criar perfil

**Ator:** Administrador. **Referências:** RF01; —.

**Pré-condições:** Sem sessão administrativa.

**Fluxo principal:**
1. Informar nome, e-mail e senha.
2. validar dados e unicidade.
3. calcular hash.
4. criar ADM.

**Fluxos alternativos:** E-mail existente: 409; dados inválidos: 400.

**Pós-condição:** Conta cadastrada, sem expor hash.

## UC02 — Autenticar-se

**Ator:** Administrador. **Referências:** RF02; —.

**Pré-condições:** Conta existente.

**Fluxo principal:**
1. Informar e-mail e senha.
2. verificar hash.
3. emitir credencial administrativa.

**Fluxos alternativos:** Credenciais incorretas: 401; limite de tentativas: 429.

**Pós-condição:** Sessão iniciada.

## UC03 — Encerrar sessão

**Ator:** Administrador. **Referências:** RF02; —.

**Pré-condições:** Sessão administrativa.

**Fluxo principal:**
1. Solicitar saída.
2. descartar a credencial na interface.

**Fluxos alternativos:** Sessão expirada: retornar à tela de acesso.

**Pós-condição:** Sessão local encerrada; token emitido expira pelo TTL.

## UC04 — Visualizar perfil

**Ator:** Administrador. **Referências:** RF03; —.

**Pré-condições:** ADM autenticado.

**Fluxo principal:**
1. Consultar ADM da sessão.
2. devolver nome e e-mail.

**Fluxos alternativos:** Sessão inválida: 401.

**Pós-condição:** Perfil exibido sem hash.

## UC05 — Editar perfil

**Ator:** Administrador. **Referências:** RF04; —.

**Pré-condições:** ADM autenticado.

**Fluxo principal:**
1. Informar campos.
2. validar e-mail.
3. exigir senha atual para troca de e-mail ou senha.
4. salvar.

**Fluxos alternativos:** E-mail duplicado: 409; senha atual incorreta: 401.

**Pós-condição:** Perfil atualizado.

## UC06 — Solicitar exclusão do perfil

**Ator:** Administrador. **Referências:** RF05; RN31.

**Pré-condições:** ADM autenticado.

**Fluxo principal:**
1. Confirmar senha.
2. verificar vínculos.
3. excluir se não houver eventos nem pares próprios.

**Fluxos alternativos:** Dependências: 409; não apagar históricos em cascata.

**Pós-condição:** Conta excluída quando permitido.

## UC07 — Criar evento

**Ator:** Administrador. **Referências:** RF06, RF10; RN01–RN03, RN24.

**Pré-condições:** ADM autenticado.

**Fluxo principal:**
1. Informar nome, descrição, data, quantidade e senha.
2. validar.
3. gerar código único e hash.
4. gravar RASCUNHO.

**Fluxos alternativos:** Quantidade ímpar ou inválida: 400; colisão de código: gerar outro.

**Pós-condição:** Evento criado e link disponível.

## UC08 — Listar / visualizar eventos

**Ator:** Administrador. **Referências:** RF07; RN01, RN10.

**Pré-condições:** ADM autenticado.

**Fluxo principal:**
1. Buscar eventos do proprietário.
2. apresentar dados e totais agregados.

**Fluxos alternativos:** Evento inexistente ou alheio: 404.

**Pós-condição:** Eventos próprios exibidos.

## UC09 — Editar evento

**Ator:** Administrador. **Referências:** RF08; RN03, RN12.

**Pré-condições:** Evento próprio em RASCUNHO.

**Fluxo principal:**
1. Validar alterações.
2. impedir quantidade inferior às frases já incluídas.
3. atualizar.

**Fluxos alternativos:** Estado incompatível: 409; dados inválidos: 400.

**Pós-condição:** Configuração atualizada.

## UC10 — Excluir evento

**Ator:** Administrador. **Referências:** RF09; RN31.

**Pré-condições:** Evento próprio em RASCUNHO, sem inscrições.

**Fluxo principal:**
1. Confirmar.
2. bloquear evento.
3. excluir frases incorporadas e vínculos.
4. excluir evento em transação.

**Fluxos alternativos:** Evento aberto, concluído ou encerrado: 409.

**Pós-condição:** Rascunho excluído sem registros órfãos.

## UC11 — Compartilhar link

**Ator:** Administrador. **Referências:** RF10; RN24.

**Pré-condições:** Evento próprio existente.

**Fluxo principal:**
1. Obter código e montar URL.
2. copiar link.
3. organizador compartilha senha separadamente.

**Fluxos alternativos:** Evento inexistente: 404.

**Pós-condição:** Link copiado; senha não está na URL.

## UC12 — Adicionar pares ao evento

**Ator:** Administrador. **Referências:** RF11, RF21; RN04, RN13, RN18–RN22.

**Pré-condições:** Evento próprio em RASCUNHO.

**Fluxo principal:**
1. Escolher par público ou próprio.
2. bloquear evento e par.
3. verificar duas frases, capacidade e unicidade.
4. inserir vínculo e duas cópias em transação.

**Fluxos alternativos:** Par alheio: 404; incompleto, duplicado ou excesso: 409; rollback.

**Pós-condição:** Par e duas frases incluídos.

## UC13 — Remover pares do evento

**Ator:** Administrador. **Referências:** RF12; RN12–RN13.

**Pré-condições:** Evento próprio em RASCUNHO.

**Fluxo principal:**
1. Selecionar vínculo.
2. bloquear evento.
3. excluir as duas cópias e o vínculo em transação.

**Fluxos alternativos:** Evento não editável: 409; vínculo inexistente: 404.

**Pós-condição:** Par removido apenas do evento.

## UC14 — Liberar sorteio

**Ator:** Administrador. **Referências:** RF13; RN03–RN05, RN09, RN13.

**Pré-condições:** Evento próprio em RASCUNHO.

**Fluxo principal:**
1. Bloquear evento.
2. contar frases e validar dois itens por par.
3. verificar quantidade prevista.
4. mudar para ABERTO.

**Fluxos alternativos:** Configuração incompleta: 409.

**Pós-condição:** Inscrições e sorteios liberados.

## UC15 — Encerrar evento

**Ator:** Administrador. **Referências:** RF14; RN32–RN33.

**Pré-condições:** Evento próprio ABERTO ou CONCLUIDO.

**Fluxo principal:**
1. Confirmar ação.
2. bloquear evento.
3. mudar para ENCERRADO.

**Fluxos alternativos:** RASCUNHO ou já encerrado: 409.

**Pós-condição:** Novas inscrições e atribuições bloqueadas.

## UC16 — Acompanhar progresso agregado

**Ator:** Administrador. **Referências:** RF15; RN10, RN27.

**Pré-condições:** ADM autenticado, evento próprio.

**Fluxo principal:**
1. Contar inscrições, frases atribuídas e disponíveis.
2. apresentar status.

**Fluxos alternativos:** Evento alheio: 404.

**Pós-condição:** Somente contagens e estado, sem associação nome/frase.

## UC17 — Consultar pares públicos

**Ator:** Administrador. **Referências:** RF16; RN15, RN23.

**Pré-condições:** ADM autenticado.

**Fluxo principal:**
1. Consultar biblioteca com visibilidade PUBLICO.
2. listar as duas frases de cada par.

**Fluxos alternativos:** Sem registros: lista vazia.

**Pós-condição:** Pares públicos disponíveis.

## UC18 — Criar par personalizado

**Ator:** Administrador. **Referências:** RF17; RN04, RN16–RN17.

**Pré-condições:** ADM autenticado.

**Fluxo principal:**
1. Informar descrição e duas frases diferentes.
2. validar.
3. inserir PAR PRIVADO e FRASE ordem 1 e 2 em transação.

**Fluxos alternativos:** Texto vazio, repetido ou ausente: 400.

**Pós-condição:** Par privado criado.

## UC19 — Visualizar pares privados

**Ator:** Administrador. **Referências:** RF18; RN18.

**Pré-condições:** ADM autenticado.

**Fluxo principal:**
1. Filtrar pares pelo id da sessão e visibilidade PRIVADO.

**Fluxos alternativos:** Sem registros: lista vazia; consulta alheia: 404.

**Pós-condição:** Somente pares próprios exibidos.

## UC20 — Editar par personalizado

**Ator:** Administrador. **Referências:** RF19; RN18, RN22.

**Pré-condições:** Par privado próprio.

**Fluxo principal:**
1. Validar duas frases e descrição.
2. atualizar textos da biblioteca em transação, mantendo IDs e ordem.

**Fluxos alternativos:** Par público ou alheio: 404; dados inválidos: 400.

**Pós-condição:** Biblioteca atualizada; cópias dos eventos intactas.

## UC21 — Excluir / arquivar par privado

**Ator:** Administrador. **Referências:** RF20; RN18, RN22, RN31.

**Pré-condições:** Par privado próprio.

**Fluxo principal:**
1. Bloquear par.
2. verificar EVENTO_PAR e referências.
3. se não utilizado, excluir duas frases e par em transação.

**Fluxos alternativos:** Referenciado: 409; arquivamento fica para evolução futura.

**Pós-condição:** Par não utilizado removido sem afetar históricos.

## UC22 — Entrar no evento

**Ator:** Participante. **Referências:** RF22–RF23; RN02, RN24, RN28.

**Pré-condições:** Link ou código disponível.

**Fluxo principal:**
1. Consultar código.
2. apresentar informações mínimas.
3. informar senha coletiva e validar. A inscrição repete a verificação no servidor.

**Fluxos alternativos:** Código inexistente: 404; senha incorreta: 401; evento não aberto: 409.

**Pós-condição:** Pode prosseguir para inscrição, sem consumir vaga.

## UC23 — Informar nome / inscrever-se

**Ator:** Participante. **Referências:** RF24–RF25; RN25–RN26, RN28.

**Pré-condições:** Evento ABERTO, senha válida.

**Fluxo principal:**
1. Informar nome.
2. validar senha.
3. bloquear evento.
4. conferir estado e capacidade.
5. gerar token aleatório.
6. inserir PARTICIPANTE e inscrição com hash.
7. confirmar transação.
8. entregar token uma vez.

**Fluxos alternativos:** Sem vaga ou evento fechado: 409; senha inválida: 401; falha: rollback.

**Pós-condição:** Inscrição criada, frase ainda nula.

## UC24 — Sortear frase

**Ator:** Participante. **Referências:** RF26–RF27; RN06–RN07, RN09, RN14, RN27, RN29–RN30.

**Pré-condições:** Token válido da inscrição.

**Fluxo principal:**
1. Bloquear evento e inscrição.
2. se já possui frase, retornar resultado.
3. senão validar estado ABERTO, escolher frase livre aleatória.
4. atribuir, gravar data, concluir se última.
5. commit.

**Fluxos alternativos:** Token inválido: 401; evento fechado ou sem frase: 409; falha: rollback.

**Pós-condição:** Uma única frase atribuída ou resultado anterior devolvido.

## UC25 — Consultar própria frase

**Ator:** Participante. **Referências:** RF28; RN10–RN11, RN32.

**Pré-condições:** Token válido da inscrição.

**Fluxo principal:**
1. Localizar inscrição pelo hash e evento.
2. consultar somente sua atribuição.

**Fluxos alternativos:** Sem atribuição: 409; token inválido: 401; evento alheio: 403.

**Pós-condição:** Resultado próprio disponível inclusive após encerramento.

## UC26 — Copiar própria frase

**Ator:** Participante. **Referências:** RF30; RN11.

**Pré-condições:** Resultado próprio exibido.

**Fluxo principal:**
1. Acionar copiar.
2. usar área de transferência.
3. confirmar na interface.

**Fluxos alternativos:** Clipboard indisponível: permitir seleção manual.

**Pós-condição:** Texto guardado pelo participante; nenhuma gravação adicional.

## UC27 — Ver status do evento

**Ator:** Participante. **Referências:** RF29; RN09, RN27, RN33.

**Pré-condições:** Token válido da inscrição.

**Fluxo principal:**
1. Consultar estado e contagens agregadas do evento da inscrição.

**Fluxos alternativos:** Token inválido: 401; evento alheio: 403.

**Pós-condição:** Status exibido sem dados de terceiros.

## Decisões propostas

Exclusão de eventos limitada a rascunhos sem inscrições; conta ou par referenciado não pode ser excluído; arquivamento e retenção serão definidos posteriormente. Nome não comprova identidade. Token de participação deve ser guardado pelo participante; não há recuperação por nome.
