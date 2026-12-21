(() => {

    const container = document.getElementById('dados-perfil');

    const formPerfil = document.getElementById('form-perfil');

    const formExcluir = document.getElementById(
        'form-excluir-perfil'
    );

    const nome = document.getElementById('perfil-nome');
    const email = document.getElementById('perfil-email');

    const senhaAtual = document.getElementById(
        'perfil-senha-atual'
    );

    const novaSenha = document.getElementById(
        'perfil-nova-senha'
    );

    const confirmarSenha = document.getElementById(
        'perfil-confirmar-senha'
    );

    let perfilOriginal = null;

    // Limpar informações do perfil
    function limparPerfil() {

        perfilOriginal = null;

        formPerfil.reset();
        formExcluir.reset();

        container.hidden = true;
    }

    // Preencher formulário
    function preencherPerfil(perfil) {

        limparPerfil();

        perfilOriginal = {
            nome: perfil.nome,
            email: perfil.email
        };

        nome.value = perfil.nome;
        email.value = perfil.email;

        container.hidden = false;
    }

    // Encerrar sessão administrativa
    function encerrarSessao(texto) {

        token = null;

        window.location.hash = 'login';

        atualizarTela();

        exibirMensagem(texto, 'success');
    }

    // Atualizar perfil
    formPerfil.addEventListener('submit', async (event) => {

        event.preventDefault();

        if (!perfilOriginal || !token) return;

        const dados = {};

        const novoNome = nome.value.trim();
        const novoEmail = email.value.trim().toLowerCase();

        if (!novoNome) {

            exibirMensagem('Informe um nome válido.', 'error');

            return;
        }

        if (novoNome !== perfilOriginal.nome) {
            dados.nome = novoNome;
        }

        if (novoEmail !== perfilOriginal.email) {
            dados.email = novoEmail;
        }

        // Validar nova senha
        if (novaSenha.value || confirmarSenha.value) {

            if (novaSenha.value.length < 12) {

                exibirMensagem(
                    'A nova senha deve possuir pelo menos 12 caracteres.',
                    'error'
                );

                return;
            }

            if (novaSenha.value !== confirmarSenha.value) {

                exibirMensagem(
                    'As senhas não coincidem.',
                    'error'
                );

                return;
            }

            dados.novaSenha = novaSenha.value;
        }

        // Verificar se houve alterações
        if (Object.keys(dados).length === 0) {

            exibirMensagem(
                'Nenhuma alteração foi realizada.',
                'error'
            );

            return;
        }

        // Exigir senha atual para alterações sensíveis
        if (dados.email || dados.novaSenha) {

            if (!senhaAtual.value) {

                exibirMensagem(
                    'Informe sua senha atual.',
                    'error'
                );

                return;
            }

            dados.senhaAtual = senhaAtual.value;
        }

        const botao = formPerfil.querySelector(
            'button[type="submit"]'
        );

        botao.disabled = true;

        const sessaoAtual = token;

        exibirMensagem('');

        try {

            await requisicao('/perfil', 'PATCH', dados);

            if (token !== sessaoAtual) return;

            // Solicitar novo login após alterações sensíveis
            if (dados.email || dados.novaSenha) {

                encerrarSessao(
                    'Perfil atualizado! Realize o login novamente.'
                );

                return;
            }

            await carregarPerfil();

            if (token !== sessaoAtual) return;

            exibirMensagem(
                'Perfil atualizado com sucesso!',
                'success'
            );

        } catch (erro) {

            exibirMensagem(erro.message, 'error');

        } finally {

            botao.disabled = false;
        }
    });

    // Excluir conta
    formExcluir.addEventListener('submit', async (event) => {

        event.preventDefault();

        if (!token || !perfilOriginal) return;

        const confirmar = window.confirm(
            'Deseja realmente excluir sua conta? ' +
            'Todos os seus eventos, inscrições, resultados ' +
            'e pares personalizados serão excluídos permanentemente. ' +
            'Essa ação não poderá ser desfeita.'
        );

        if (!confirmar) return;

        const senha = document.getElementById(
            'excluir-perfil-senha'
        ).value;

        const botao = formExcluir.querySelector(
            'button[type="submit"]'
        );

        botao.disabled = true;

        const sessaoAtual = token;

        exibirMensagem('');

        try {

            await requisicao('/perfil', 'DELETE', {
                senhaAtual: senha
            });

            if (token !== sessaoAtual) return;

            encerrarSessao(
                'Sua conta foi excluída com sucesso.'
            );

        } catch (erro) {

            exibirMensagem(erro.message, 'error');

        } finally {

            formExcluir.reset();

            botao.disabled = false;
        }
    });

    // Disponibilizar funções para admin.js
    window.preencherPerfil = preencherPerfil;
    window.limparPerfil = limparPerfil;

})();