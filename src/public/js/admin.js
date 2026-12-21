// Token administrativo mantido em memória
let token = null;

const telaLogin = document.getElementById('tela-login');
const telaCadastro = document.getElementById('tela-cadastro');
const telaDashboard = document.getElementById('tela-dashboard');

const formLogin = document.getElementById('form-login');
const formCadastro = document.getElementById('form-cadastro');

const mensagem = document.getElementById('mensagem');

// Exibir mensagens
function exibirMensagem(texto, tipo = '') {
    mensagem.textContent = texto;
    mensagem.className = `message ${tipo}`;
}

// Alternar entre as telas
function atualizarTela() {

    const cadastro = window.location.hash === '#cadastro';

    telaDashboard.hidden = !token;
    telaLogin.hidden = Boolean(token) || cadastro;
    telaCadastro.hidden = Boolean(token) || !cadastro;
}

window.addEventListener('hashchange', atualizarTela);

// Função auxiliar para consumir a API
async function requisicao(rota, metodo = 'GET', dados) {

    const headers = {
        'Content-Type': 'application/json'
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const resposta = await fetch(`/api${rota}`, {
        method: metodo,
        headers,
        body: dados === undefined
            ? undefined
            : JSON.stringify(dados)
    });

    const resultado = await resposta.json();

    if (!resposta.ok) {

        if (resposta.status === 401 && token) {
            token = null;
            window.location.hash = 'login';
            atualizarTela();

            throw new Error(
                'Sua sessão expirou. Realize o login novamente.'
            );
        }

        throw new Error(
            resultado.mensagem || 'Erro na requisição.'
        );
    }

    return resultado;
}

// Realizar cadastro
formCadastro.addEventListener('submit', async (event) => {

    event.preventDefault();

    const botao = formCadastro.querySelector('button');

    botao.disabled = true;

    exibirMensagem('');

    try {

        await requisicao('/auth/register', 'POST', {
            nome: document.getElementById('cadastro-nome').value,
            email: document.getElementById('cadastro-email').value,
            senha: document.getElementById('cadastro-senha').value
        });

        formCadastro.reset();

        window.location.hash = 'login';

        exibirMensagem(
            'Conta criada com sucesso! Realize seu login.',
            'success'
        );

    } catch (erro) {
        exibirMensagem(erro.message, 'error');

    } finally {
        botao.disabled = false;
    }
});

// Realizar login
formLogin.addEventListener('submit', async (event) => {

    event.preventDefault();

    const botao = formLogin.querySelector('button');

    botao.disabled = true;

    exibirMensagem('');

    try {

        const resultado = await requisicao('/auth/login', 'POST', {
            email: document.getElementById('login-email').value,
            senha: document.getElementById('login-senha').value
        });

        if (!resultado.token) {
            throw new Error('Token não recebido.');
        }

        token = resultado.token;

        formLogin.reset();

        atualizarTela();

        await listarEventos();

    } catch (erro) {
        exibirMensagem(erro.message, 'error');

    } finally {
        botao.disabled = false;
    }
});

// Listar eventos cadastrados
async function listarEventos() {

    try {

        const resultado = await requisicao('/eventos');

        const lista = document.getElementById('lista-eventos');

        lista.replaceChildren();

        if (resultado.eventos.length === 0) {

            const item = document.createElement('li');

            item.textContent = 'Você ainda não possui eventos.';

            lista.appendChild(item);
        }

        resultado.eventos.forEach(evento => {

            const item = document.createElement('li');
            const nome = document.createElement('strong');
            const detalhes = document.createElement('small');

            nome.textContent = evento.nome;

            detalhes.textContent =
                `${evento.qtdParticipantes} participantes — ${evento.status}`;

            item.append(nome, detalhes);

            lista.appendChild(item);
        });

    } catch (erro) {
        exibirMensagem(erro.message, 'error');
    }
}

// Atualizar listagem
document.getElementById('atualizar-eventos')
    .addEventListener('click', listarEventos);

// Realizar logout
document.getElementById('btn-sair')
    .addEventListener('click', () => {

        token = null;

        document.getElementById('lista-eventos').replaceChildren();

        window.location.hash = 'login';

        atualizarTela();

        exibirMensagem('Você saiu da sua conta.', 'success');
    });

// Carregar tela inicial
atualizarTela();