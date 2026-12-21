// Minha Metade — Gerenciamento de eventos
(() => {
    'use strict';

    const form = document.getElementById('form-evento');
    const painelFormulario = document.querySelector('[data-painel="criar"]');
    const painelDetalhes = document.querySelector('[data-painel="detalhes"]');
    const container = document.getElementById('detalhes-evento');
    const tituloFormulario = painelFormulario.querySelector('h1');
    const salvar = form.querySelector('button[type="submit"]');

    const campo = nome => document.getElementById('evento-' + nome);

    let idEdicao = null;
    let idAtual = null;
    let consultaAtual = 0;
    let alterandoEvento = false;

    campo('data').step = '1';

    // Preparar formulário de criação
    function limparFormularioEvento() {

        idEdicao = null;

        form.reset();

        tituloFormulario.textContent = 'Criar evento';

        salvar.textContent = 'Criar evento';

        campo('senha').required = true;

        campo('senha').placeholder = 'Mínimo de 8 caracteres';
    }

    // Preparar formulário ao clicar em criar evento
    document.querySelectorAll('[data-abrir-painel="criar"]')
        .forEach(botao => {

            botao.addEventListener(
                'click',
                limparFormularioEvento
            );
        });

    // Converter data UTC para horário local
    function dataParaCampoLocal(valor) {

        const data = new Date(valor);

        if (Number.isNaN(data.getTime())) {
            return '';
        }

        const local = new Date(
            data.getTime() - data.getTimezoneOffset() * 60000
        );

        return local.toISOString().slice(0, 19);
    }

    // Preparar formulário de edição
    function prepararEdicao(evento) {

        limparFormularioEvento();

        idEdicao = evento.idEvento;

        tituloFormulario.textContent = 'Editar evento';

        salvar.textContent = 'Salvar alterações';

        campo('nome').value = evento.nome;

        campo('descricao').value = evento.descricao || '';

        campo('data').value = dataParaCampoLocal(
            evento.dataEvento
        );

        campo('quantidade').value = evento.qtdParticipantes;

        campo('senha').required = false;

        campo('senha').placeholder =
            'Em branco: manter a senha atual';

        mostrarPainel('criar');
    }

    // Criar ou editar evento
    form.addEventListener('submit', async event => {

        event.preventDefault();

        if (!token || salvar.disabled) return;

        const sessao = token;

        const id = idEdicao;

        salvar.disabled = true;

        exibirMensagem('');

        try {

            const data = new Date(campo('data').value);

            if (Number.isNaN(data.getTime())) {
                throw new Error('Data do evento inválida.');
            }

            const dados = {
                nome: campo('nome').value,
                descricao: campo('descricao').value,
                dataEvento: data.toISOString(),
                qtdParticipantes: Number(
                    campo('quantidade').value
                )
            };

            // Manter a senha atual caso não seja alterada
            if (
                id === null ||
                campo('senha').value !== ''
            ) {
                dados.senha = campo('senha').value;
            }

            const resposta = await requisicao(
                id === null
                    ? '/eventos'
                    : '/eventos/' + id,

                id === null
                    ? 'POST'
                    : 'PATCH',

                dados
            );

            if (token !== sessao) return;

            const idSalvo = id === null
                ? resposta.idEvento
                : id;

            limparFormularioEvento();

            await listarEventos();

            if (token !== sessao) return;

            await abrirDetalhesEvento(idSalvo);

            if (token === sessao) {

                exibirMensagem(
                    id === null
                        ? 'Evento criado com sucesso!'
                        : 'Evento atualizado com sucesso!',
                    'success'
                );
            }

        } catch (erro) {

            exibirMensagem(erro.message, 'error');

        } finally {

            salvar.disabled = false;
        }
    });

    // Criar botão reutilizável
    function botao(texto, classe, acao) {

        const elemento = criarElemento(
            'button',
            texto,
            'btn ' + classe
        );

        elemento.type = 'button';

        elemento.addEventListener('click', acao);

        return elemento;
    }

    // Verificar se os detalhes ainda estão visíveis
    function detalheVisivel(id, sessao, consulta) {

        return token === sessao &&
            idAtual === id &&
            consultaAtual === consulta &&
            !painelDetalhes.hidden;
    }

    // Executar alterações no evento
    async function executarAcao(
        evento,
        metodo,
        rota,
        dados,
        mensagem,
        excluiu = false
    ) {

        if (!token || alterandoEvento) return;

        alterandoEvento = true;

        const sessao = token;

        const controles = [
            ...container.querySelectorAll('button, select')
        ].map(elemento => [
            elemento,
            elemento.disabled
        ]);

        controles.forEach(([elemento]) => {
            elemento.disabled = true;
        });

        exibirMensagem('');

        try {

            await requisicao(rota, metodo, dados);

            if (token !== sessao) return;

            await listarEventos();

            if (token !== sessao) return;

            if (
                idAtual === evento.idEvento &&
                !painelDetalhes.hidden
            ) {

                if (excluiu) {

                    container.replaceChildren();

                    mostrarPainel('eventos');

                } else {

                    await abrirDetalhesEvento(
                        evento.idEvento
                    );
                }
            }

            if (token === sessao) {
                exibirMensagem(mensagem, 'success');
            }

        } catch (erro) {

            exibirMensagem(erro.message, 'error');

        } finally {

            alterandoEvento = false;

            controles.forEach(([elemento, desabilitado]) => {

                if (elemento.isConnected) {
                    elemento.disabled = desabilitado;
                }
            });
        }
    }

    // Renderizar ações disponíveis para cada status
    function renderizarAcoes(evento) {

        const acoes = document.createElement('div');

        acoes.className = 'form-actions';

        const rota = '/eventos/' + evento.idEvento;

        // Eventos em rascunho
        if (evento.status === 'RASCUNHO') {

            // Editar evento
            acoes.appendChild(
                botao('Editar evento', 'secondary', () => {

                    prepararEdicao(evento);
                })
            );

            // Abrir evento
            const abrir = botao(
                'Liberar sorteio',
                'primary',
                () => {

                    if (
                        confirm(
                            'Liberar o evento? Após a abertura, não será possível editar os dados ou os pares.'
                        )
                    ) {

                        executarAcao(
                            evento,
                            'POST',
                            rota + '/abrir',
                            undefined,
                            'Evento aberto com sucesso!'
                        );
                    }
                }
            );

            // Impedir abertura de evento incompleto
            abrir.disabled =
                evento.progresso.qtdFrases !==
                evento.qtdParticipantes;

            acoes.appendChild(abrir);

            // Excluir evento
            acoes.appendChild(

                botao('Excluir evento', 'danger', () => {

                    if (
                        confirm(
                            'Excluir este evento definitivamente? Os pares originais continuarão na biblioteca.'
                        )
                    ) {

                        executarAcao(
                            evento,
                            'DELETE',
                            rota,
                            undefined,
                            'Evento excluído com sucesso!',
                            true
                        );
                    }
                })
            );
        }

        // Eventos abertos ou concluídos
        if (
            ['ABERTO', 'CONCLUIDO'].includes(evento.status)
        ) {

            acoes.appendChild(

                botao('Encerrar evento', 'danger', () => {

                    if (
                        confirm(
                            'Encerrar este evento? Novas inscrições e sorteios serão bloqueados.'
                        )
                    ) {

                        executarAcao(
                            evento,
                            'POST',
                            rota + '/encerrar',
                            undefined,
                            'Evento encerrado com sucesso!'
                        );
                    }
                })
            );
        }

        // Atualizar progresso
        acoes.appendChild(

            botao(
                'Atualizar progresso',
                'secondary',
                () => {

                    abrirDetalhesEvento(evento.idEvento);
                }
            )
        );

        container.appendChild(acoes);
    }

    // Renderizar pares já vinculados
    function renderizarParesVinculados(evento) {

        const bloco = document.createElement('section');

        bloco.className = 'pares-gerenciamento';

        bloco.appendChild(
            criarElemento('h3', 'Pares selecionados')
        );

        const pares = evento.pares || [];

        const lista = document.createElement('ul');

        lista.className = 'event-list';

        if (pares.length === 0) {

            lista.appendChild(
                criarElemento(
                    'li',
                    'Nenhum par selecionado.'
                )
            );
        }

        pares.forEach(par => {

            const item = document.createElement('li');

            item.appendChild(
                criarElemento('strong', par.descricao)
            );

            par.frases.forEach(frase => {

                item.appendChild(
                    criarElemento('p', frase.textoFrase)
                );
            });

            // Remover pares somente em rascunhos
            if (evento.status === 'RASCUNHO') {

                item.appendChild(

                    botao(
                        'Remover par',
                        'secondary',
                        () => {

                            if (
                                confirm(
                                    'Remover as duas frases deste evento?'
                                )
                            ) {

                                executarAcao(
                                    evento,
                                    'DELETE',
                                    '/eventos/' +
                                        evento.idEvento +
                                        '/pares/' +
                                        par.idEventoPar,
                                    undefined,
                                    'Par removido do evento!'
                                );
                            }
                        }
                    )
                );
            }

            lista.appendChild(item);
        });

        bloco.appendChild(lista);

        container.appendChild(bloco);
    }

    // Selecionar pares da biblioteca
    async function renderizarSelecao(
        evento,
        sessao,
        consulta
    ) {

        if (evento.status !== 'RASCUNHO') return;

        const faltam =
            evento.qtdParticipantes -
            evento.progresso.qtdFrases;

        const bloco = document.createElement('section');

        bloco.className = 'pares-gerenciamento';

        bloco.appendChild(
            criarElemento('h3', 'Adicionar pares')
        );

        // Verificar se todas as frases foram selecionadas
        if (faltam === 0) {

            bloco.appendChild(

                criarElemento(
                    'p',
                    'Todas as frases necessárias foram selecionadas.'
                )
            );

            container.appendChild(bloco);

            return;
        }

        bloco.appendChild(

            criarElemento(
                'p',
                'Faltam ' +
                    faltam +
                    ' frases (' +
                    (faltam / 2) +
                    ' pares).'
            )
        );

        // Buscar biblioteca pública e privada
        const resultado = await requisicao('/pares');

        if (
            !detalheVisivel(
                evento.idEvento,
                sessao,
                consulta
            )
        ) return;

        // Identificar pares já vinculados
        const vinculados = new Set(
            (evento.pares || []).map(
                p => Number(p.idPar)
            )
        );

        // Filtrar apenas os pares disponíveis
        const disponiveis = resultado.pares.filter(p =>

            !vinculados.has(Number(p.id_par)) &&

            p.frases.length === 2
        );

        if (disponiveis.length === 0) {

            bloco.appendChild(

                criarElemento(
                    'p',
                    'Nenhum outro par disponível na biblioteca.'
                )
            );

            container.appendChild(bloco);

            return;
        }

        // Criar campo de seleção
        const label = criarElemento(
            'label',
            'Escolha um par'
        );

        label.htmlFor = 'selecionar-par-evento';

        const select = document.createElement('select');

        select.id = 'selecionar-par-evento';

        select.className = 'selecao-par';

        const inicial = new Option(
            'Selecione um par',
            ''
        );

        inicial.disabled = true;
        inicial.selected = true;

        select.add(inicial);

        disponiveis.forEach(par => {

            const origem = par.visibilidade === 'PUBLICO'
                ? 'Público'
                : 'Privado';

            select.add(

                new Option(
                    par.descricao + ' — ' + origem,
                    String(par.id_par)
                )
            );
        });

        // Prévia das duas frases
        const previa = document.createElement('div');

        previa.className = 'previa-par';

        previa.setAttribute('aria-live', 'polite');

        // Botão para adicionar par
        const adicionar = botao(

            'Adicionar par',

            'primary',

            () => {

                const idPar = Number(select.value);

                if (
                    !disponiveis.some(
                        p => Number(p.id_par) === idPar
                    )
                ) return;

                executarAcao(
                    evento,
                    'POST',
                    '/eventos/' +
                        evento.idEvento +
                        '/pares',
                    { idPar },
                    'Par vinculado com sucesso!'
                );
            }
        );

        adicionar.disabled = true;

        // Exibir prévia ao selecionar um par
        select.addEventListener('change', () => {

            const selecionado = disponiveis.find(

                p => Number(p.id_par) ===
                    Number(select.value)
            );

            previa.replaceChildren();

            adicionar.disabled = !selecionado;

            if (selecionado) {

                selecionado.frases.forEach(frase => {

                    previa.appendChild(

                        criarElemento(
                            'p',
                            frase.descricao
                        )
                    );
                });
            }
        });

        bloco.append(
            label,
            select,
            previa,
            adicionar
        );

        container.appendChild(bloco);
    }

    // Visualizar detalhes e gerenciamento do evento
    async function abrirDetalhesEvento(id) {

        if (!token) return;

        const sessao = token;

        const consulta = ++consultaAtual;

        idAtual = id;

        mostrarPainel('detalhes');

        container.textContent = 'Carregando evento...';

        try {

            const { evento } = await requisicao(
                '/eventos/' + id
            );

            if (
                !detalheVisivel(
                    id,
                    sessao,
                    consulta
                )
            ) return;

            container.replaceChildren();

            // Status
            const status = criarElemento(
                'span',
                evento.status,
                'status status-' +
                    evento.status.toLowerCase()
            );

            // Barra de progresso
            const progresso = document.createElement(
                'progress'
            );

            progresso.max = evento.qtdParticipantes;

            progresso.value = evento.progresso.sorteadas;

            progresso.setAttribute(
                'aria-label',
                'Progresso do sorteio'
            );

            // Link do evento
            const link = document.createElement('input');

            link.type = 'text';

            link.readOnly = true;

            link.value = evento.link;

            link.setAttribute(
                'aria-label',
                'Link de participação'
            );

            // Copiar link
            const copiar = botao(
                'Copiar link',
                'secondary',
                async () => {

                    try {

                        await navigator.clipboard.writeText(
                            link.value
                        );

                        exibirMensagem(
                            'Link copiado!',
                            'success'
                        );

                    } catch (erro) {

                        link.select();

                        exibirMensagem(
                            'Pressione Ctrl+C para copiar o link.'
                        );
                    }
                }
            );

            // Exibir informações do evento
            container.append(

                criarElemento('h2', evento.nome),

                status,

                criarElemento(
                    'p',
                    evento.descricao || 'Sem descrição.'
                ),

                criarElemento(
                    'p',
                    'Data: ' +
                        new Date(
                            evento.dataEvento
                        ).toLocaleString('pt-BR')
                ),

                criarElemento(
                    'p',
                    'Inscritos: ' +
                        evento.progresso.inscritos +
                        ' de ' +
                        evento.qtdParticipantes
                ),

                criarElemento(
                    'p',
                    'Frases selecionadas: ' +
                        evento.progresso.qtdFrases +
                        ' de ' +
                        evento.qtdParticipantes
                ),

                criarElemento(
                    'strong',
                    'Sorteadas: ' +
                        evento.progresso.sorteadas +
                        ' de ' +
                        evento.qtdParticipantes
                ),

                progresso,

                criarElemento(
                    'h3',
                    'Link de participação'
                ),

                link,

                copiar
            );

            // Renderizar ações
            renderizarAcoes(evento);

            // Renderizar pares vinculados
            renderizarParesVinculados(evento);

            // Renderizar seleção de novos pares
            await renderizarSelecao(
                evento,
                sessao,
                consulta
            );

        } catch (erro) {

            if (
                detalheVisivel(
                    id,
                    sessao,
                    consulta
                )
            ) {

                if (
                    container.textContent ===
                    'Carregando evento...'
                ) {

                    container.replaceChildren();
                }

                exibirMensagem(erro.message, 'error');
            }
        }
    }

    // Disponibilizar função para o admin.js
    window.abrirDetalhesEvento = abrirDetalhesEvento;

})();