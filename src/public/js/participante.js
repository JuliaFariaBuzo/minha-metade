(() => {

    const codigo = window.location.pathname
        .split('/')
        .filter(Boolean)
        .pop();

    let token = null;
    let ocupado = false;

    const campo = id => document.getElementById(id);

    const formParticipante = campo('form-participante');
    const formRecuperar = campo('form-recuperar');

    const statusDescricao = {
        RASCUNHO: 'Em preparação',
        ABERTO: 'Evento aberto',
        CONCLUIDO: 'Sorteio concluído',
        ENCERRADO: 'Evento encerrado'
    };

    // Exibir mensagens
    function exibirMensagem(texto, tipo = '') {

        const mensagem = campo('mensagem');

        mensagem.textContent = texto;
        mensagem.className = `message ${tipo}`;
    }

    // Consumir API
    async function requisicao(
        rota,
        metodo = 'GET',
        dados,
        credencial = null
    ) {

        const headers = {
            'Content-Type': 'application/json'
        };

        if (credencial) {

            headers.Authorization = `Bearer ${credencial}`;
        }

        const resposta = await fetch(`/api${rota}`, {

            method: metodo,
            headers,
            cache: 'no-store',

            body: dados === undefined
                ? undefined
                : JSON.stringify(dados)
        });

        const resultado = await resposta.json()
            .catch(() => null);

        if (!resposta.ok) {

            throw new Error(
                resultado?.mensagem ||
                'Não foi possível realizar a operação.'
            );
        }

        if (resultado === null) {

            throw new Error(
                'Resposta inválida do servidor.'
            );
        }

        return resultado;
    }

    // Evitar operações simultâneas
    async function executar(acao, botao) {

        if (ocupado) return;

        ocupado = true;

        if (botao) botao.disabled = true;

        exibirMensagem('');

        try {

            await acao();

        } catch (erro) {

            exibirMensagem(erro.message, 'error');

        } finally {

            ocupado = false;

            if (botao) botao.disabled = false;
        }
    }

    // Consultar informações públicas do evento
    async function carregarEvento() {

        if (!/^[a-f0-9]{32}$/.test(codigo)) {

            throw new Error('Link do evento inválido.');
        }

        const resultado = await requisicao(
            `/participacao/${codigo}`
        );

        const evento = resultado.evento;

        campo('nome-evento').textContent = evento.nome;

        campo('status-evento').textContent =
            statusDescricao[evento.status] ||
            evento.status;

        const data = new Date(evento.dataEvento);

        campo('data-evento').textContent =
            Number.isNaN(data.getTime())
                ? ''
                : data.toLocaleString('pt-BR', {
                    dateStyle: 'long',
                    timeStyle: 'short'
                });

        campo('descricao-evento').textContent =
            evento.descricao || '';

        campo('informacoes-evento').hidden = false;

        formParticipante.hidden =
            evento.status !== 'ABERTO';

        formRecuperar.hidden =
            evento.status === 'RASCUNHO';

        if (evento.status !== 'ABERTO') {

            exibirMensagem(
                'Este evento não está aceitando novas inscrições.'
            );

        } else {

            exibirMensagem('');
        }
    }

    // Exibir painel individual
    function mostrarParticipacao(credencial, nome) {

        token = credencial;

        campo('saudacao').textContent = `Olá, ${nome}!`;

        campo('codigo-acesso').value = token;

        formParticipante.reset();
        formRecuperar.reset();

        formParticipante.hidden = true;
        formRecuperar.hidden = true;

        campo('painel-participante').hidden = false;
    }

    // Realizar inscrição
    formParticipante.addEventListener(
        'submit',
        async event => {

            event.preventDefault();

            await executar(async () => {

                const resultado = await requisicao(
                    `/eventos/${codigo}/entrar`,
                    'POST',
                    {
                        nome: campo(
                            'participante-nome'
                        ).value.trim(),

                        senha: campo(
                            'participante-senha'
                        ).value
                    }
                );

                if (!resultado.token) {

                    throw new Error(
                        'O código de acesso não foi recebido.'
                    );
                }

                mostrarParticipacao(
                    resultado.token,
                    resultado.nome
                );

                await atualizarStatus();

                exibirMensagem(
                    'Inscrição realizada com sucesso!',
                    'success'
                );

            }, event.submitter);
        }
    );

    // Recuperar participação existente
    formRecuperar.addEventListener(
        'submit',
        async event => {

            event.preventDefault();

            await executar(async () => {

                const credencial =
                    campo('recuperar-codigo').value.trim();

                if (!/^[A-Za-z0-9_-]{43}$/.test(credencial)) {

                    throw new Error(
                        'Código de acesso inválido.'
                    );
                }

                const status = await requisicao(
                    `/participacao/${codigo}/status`,
                    'GET',
                    undefined,
                    credencial
                );

                mostrarParticipacao(
                    credencial,
                    status.nome
                );

                await renderizarStatus(status);

                exibirMensagem(
                    'Participação recuperada!',
                    'success'
                );

            }, event.submitter);
        }
    );

    // Apresentar frase sorteada
    function mostrarFrase(frase) {

        campo('frase-sorteada').textContent =
            frase.textoFrase;

        campo('resultado-sorteio').hidden = false;

        campo('sortear-frase').hidden = true;
    }

    // Renderizar status individual
    async function renderizarStatus(status) {

        campo('status-evento').textContent =
            statusDescricao[status.status] ||
            status.status;

        campo('sortear-frase').hidden =
            status.status !== 'ABERTO' ||
            status.jaSorteou;

        campo('status-participante').textContent =
            `${status.progresso.sorteadas} de ` +
            `${status.qtdParticipantes} participantes ` +
            'já sortearam suas frases.';

        if (status.jaSorteou) {

            const resultado = await requisicao(
                `/participacao/${codigo}/frase`,
                'GET',
                undefined,
                token
            );

            mostrarFrase(resultado.frase);

        } else if (status.status !== 'ABERTO') {

            campo('status-participante').textContent =
                'O evento não está aceitando novos sorteios.';
        }
    }

    // Consultar status do participante
    async function atualizarStatus() {

        campo('sortear-frase').hidden = true;

        const status = await requisicao(
            `/participacao/${codigo}/status`,
            'GET',
            undefined,
            token
        );

        await renderizarStatus(status);
    }

    // Realizar sorteio
    campo('sortear-frase').addEventListener(
        'click',
        async event => {

            if (!token) return;

            await executar(async () => {

                const resultado = await requisicao(
                    `/eventos/${codigo}/sortear`,
                    'POST',
                    undefined,
                    token
                );

                mostrarFrase(resultado.frase);

                await atualizarStatus();

                exibirMensagem(
                    'Sua frase foi sorteada!',
                    'success'
                );

            }, event.currentTarget);
        }
    );

    // Atualizar progresso
    campo('atualizar-status').addEventListener(
        'click',
        event => {

            executar(
                atualizarStatus,
                event.currentTarget
            );
        }
    );

    // Mostrar ou ocultar a senha
    campo('mostrar-senha').addEventListener('click', () => {

        const senha = campo('participante-senha');

        const visivel = senha.type === 'text';

        senha.type = visivel ? 'password' : 'text';

        campo('mostrar-senha').textContent =
            visivel ? 'Mostrar' : 'Ocultar';
    });

    // Copiar código de acesso
    campo('copiar-codigo').addEventListener(
        'click',
        async () => {

            try {

                await navigator.clipboard.writeText(token);

                exibirMensagem(
                    'Código copiado! Guarde-o em segurança.',
                    'success'
                );

            } catch {

                campo('codigo-acesso').select();

                exibirMensagem(
                    'Selecione e copie o código manualmente.'
                );
            }
        }
    );

    // Inicializar página
    executar(carregarEvento);

})();