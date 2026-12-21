(() => {

    const formulario = document.getElementById('form-par');
    const editor = document.getElementById('editor-par');
    const titulo = document.getElementById('titulo-form-par');

    const descricao = document.getElementById('par-descricao');
    const frase1 = document.getElementById('par-frase-1');
    const frase2 = document.getElementById('par-frase-2');

    const botaoSalvar = formulario.querySelector(
        'button[type="submit"]'
    );

    let idParEdicao = null;

    // Abrir formulário para criar um novo par
    function abrirNovoPar() {

        idParEdicao = null;

        formulario.reset();

        titulo.textContent = 'Novo par';

        editor.hidden = false;

        exibirMensagem('');

        descricao.focus();
    }

    // Fechar formulário
    function fecharFormularioPar() {

        idParEdicao = null;

        formulario.reset();

        editor.hidden = true;
    }

    // Abrir formulário para editar um par
    function editarPar(par) {

        idParEdicao = par.id_par;

        titulo.textContent = 'Editar par';

        descricao.value = par.descricao;

        const frases = [...par.frases].sort(
            (a, b) => a.ordem - b.ordem
        );

        frase1.value = frases[0]?.descricao || '';
        frase2.value = frases[1]?.descricao || '';

        editor.hidden = false;

        exibirMensagem('');

        descricao.focus();

        editor.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }

    // Salvar novo par ou atualizar um existente
    formulario.addEventListener('submit', async (event) => {

        event.preventDefault();

        const dados = {
            descricao: descricao.value.trim(),
            frases: [
                frase1.value.trim(),
                frase2.value.trim()
            ]
        };

        if (
            !dados.descricao ||
            !dados.frases[0] ||
            !dados.frases[1]
        ) {
            exibirMensagem(
                'Preencha todos os campos.',
                'error'
            );

            return;
        }

        if (
            dados.frases[0].toLowerCase() ===
            dados.frases[1].toLowerCase()
        ) {
            exibirMensagem(
                'As duas frases devem ser diferentes.',
                'error'
            );

            return;
        }

        botaoSalvar.disabled = true;

        exibirMensagem('');

        const editando = idParEdicao !== null;
        const sessaoAtual = token;

        try {

            if (editando) {

                await requisicao(
                    `/pares/${idParEdicao}`,
                    'PATCH',
                    dados
                );

            } else {

                await requisicao(
                    '/pares',
                    'POST',
                    dados
                );
            }

            if (token !== sessaoAtual) return;

            fecharFormularioPar();

            await listarParesFrontend('PRIVADO');

            exibirMensagem(
                editando
                    ? 'Par atualizado com sucesso!'
                    : 'Par criado com sucesso!',
                'success'
            );

        } catch (erro) {

            exibirMensagem(erro.message, 'error');

        } finally {

            botaoSalvar.disabled = false;
        }
    });

    // Excluir par personalizado
    async function excluirPar(par, botao) {

        const confirmar = window.confirm(
            `Deseja realmente excluir o par "${par.descricao}"?`
        );

        if (!confirmar) return;

        botao.disabled = true;

        const sessaoAtual = token;

        try {

            await requisicao(
                `/pares/${par.id_par}`,
                'DELETE'
            );

            if (token !== sessaoAtual) return;

            if (idParEdicao === par.id_par) {
                fecharFormularioPar();
            }

            await listarParesFrontend('PRIVADO');

            exibirMensagem(
                'Par excluído com sucesso!',
                'success'
            );

        } catch (erro) {

            exibirMensagem(erro.message, 'error');

        } finally {

            botao.disabled = false;
        }
    }

    // Criar os botões de edição e exclusão
    function adicionarAcoesPar(item, par) {

        const acoes = document.createElement('div');

        acoes.className = 'par-acoes';

        const botaoEditar = document.createElement('button');

        botaoEditar.type = 'button';
        botaoEditar.className = 'btn secondary';
        botaoEditar.textContent = 'Editar';

        botaoEditar.addEventListener('click', () => {
            editarPar(par);
        });

        const botaoExcluir = document.createElement('button');

        botaoExcluir.type = 'button';
        botaoExcluir.className = 'btn danger';
        botaoExcluir.textContent = 'Excluir';

        botaoExcluir.addEventListener('click', () => {
            excluirPar(par, botaoExcluir);
        });

        acoes.append(botaoEditar, botaoExcluir);

        item.appendChild(acoes);
    }

    // Eventos dos botões
    document.getElementById('novo-par')
        .addEventListener('click', abrirNovoPar);

    document.getElementById('cancelar-par')
        .addEventListener('click', fecharFormularioPar);

    // Disponibilizar funções para admin.js
    window.adicionarAcoesPar = adicionarAcoesPar;
    window.fecharFormularioPar = fecharFormularioPar;

})();