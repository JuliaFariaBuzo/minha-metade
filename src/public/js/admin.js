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

    document.body.classList.toggle(
        'admin-autenticado',
        Boolean(token)
    );

    if (!token) {

        limparDashboard();

        mostrarPainel('visao');
    }
}

window.addEventListener('hashchange', atualizarTela);

// Consumir API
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

    // Resposta de sucesso sem conteúdo
    if (resposta.status === 204) {
        return null;
    }

    const resultado = await resposta.json()
        .catch(() => null);

    if (!resposta.ok) {

        // Diferenciar senha atual incorreta de sessão expirada
        if (
            resposta.status === 401 &&
            token &&
            rota === '/perfil' &&
            ['PATCH', 'DELETE'].includes(metodo)
        ) {

            // Verificar se o token administrativo ainda é válido
            await requisicao('/perfil');

            throw new Error(
                resultado?.mensagem || 'Senha atual incorreta.'
            );
        }
        
        // Sessão administrativa expirada
        if (resposta.status === 401 && token) {

            token = null;

            window.location.hash = 'login';

            atualizarTela();

            throw new Error(
                'Sua sessão expirou. Realize o login novamente.'
            );
        }

        // Limite de requisições
        if (resposta.status === 429) {

            throw new Error(
                resultado?.mensagem ||
                'Muitas tentativas. Tente novamente mais tarde.'
            );
        }

        throw new Error(
            resultado?.mensagem || 'Erro na requisição.'
        );
    }

    if (resultado === null) {
        throw new Error('Resposta inválida do servidor.');
    }

    return resultado;
}

// Realizar cadastro
formCadastro.addEventListener('submit', async (event) => {

    event.preventDefault();

    const botao = formCadastro.querySelector(
        'button[type="submit"]'
    );

    botao.disabled = true;

    exibirMensagem('');

    try {

        await requisicao('/auth/register', 'POST', {

            nome: document.getElementById(
                'cadastro-nome'
            ).value,

            email: document.getElementById(
                'cadastro-email'
            ).value,

            senha: document.getElementById(
                'cadastro-senha'
            ).value
        });

        formCadastro.reset();

        window.location.hash = 'login';

        atualizarTela();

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

    const botao = formLogin.querySelector(
        'button[type="submit"]'
    );

    botao.disabled = true;

    exibirMensagem('');

    try {

        const resultado = await requisicao(
            '/auth/login',
            'POST',
            {
                email: document.getElementById(
                    'login-email'
                ).value,

                senha: document.getElementById(
                    'login-senha'
                ).value
            }
        );

        if (!resultado.token) {

            throw new Error('Token não recebido.');
        }

        token = resultado.token;

        formLogin.reset();

        atualizarTela();

        mostrarPainel('visao');

        await listarEventos();

    } catch (erro) {

        exibirMensagem(erro.message, 'error');

    } finally {

        botao.disabled = false;
    }
});

// Criar elementos HTML
function criarElemento(tag, texto, classe) {

    const elemento = document.createElement(tag);

    elemento.textContent = texto;

    if (classe) {

        elemento.className = classe;
    }

    return elemento;
}

// Alternar páginas do dashboard
function mostrarPainel(nome) {

    document.querySelectorAll('[data-painel]')
        .forEach(painel => {

            painel.hidden =
                painel.dataset.painel !== nome;
        });

    document.querySelectorAll('.dashboard-nav button')
        .forEach(botao => {

            const ativo =
                botao.dataset.abrirPainel === nome ||

                (
                    botao.dataset.abrirPainel === 'eventos' &&
                    ['criar', 'detalhes'].includes(nome)
                );

            botao.classList.toggle('active', ativo);

            if (ativo) {

                botao.setAttribute(
                    'aria-current',
                    'page'
                );

            } else {

                botao.removeAttribute('aria-current');
            }
        });
}

// Limpar dashboard ao sair
function limparDashboard() {

    [
        'lista-eventos',
        'lista-recentes',
        'lista-biblioteca',
        'lista-pares',
        'detalhes-evento'
    ].forEach(id => {

        document.getElementById(id).replaceChildren();
    });

    [
        'total-ativos',
        'total-pares',
        'total-concluidos'
    ].forEach(id => {

        document.getElementById(id).textContent = '—';
    });


    document.getElementById('form-evento').reset();

    if (typeof window.limparPerfil === 'function') {
        window.limparPerfil();
    }
    if (typeof window.fecharFormularioPar === 'function') {
        window.fecharFormularioPar();
    }
}

// Navegação do dashboard
document.querySelectorAll('[data-abrir-painel]')
    .forEach(botao => {

        botao.addEventListener('click', async () => {

            if (!token) return;

            const painel = botao.dataset.abrirPainel;

            mostrarPainel(painel);

            exibirMensagem('');

            try {

                if (
                    painel === 'visao' ||
                    painel === 'eventos'
                ) {

                    await listarEventos();
                }

                if (painel === 'biblioteca') {

                    await listarParesFrontend('PUBLICO');
                }

                if (painel === 'pares') {

                    await listarParesFrontend('PRIVADO');
                }

                if (painel === 'perfil') {

                    await carregarPerfil();
                }

            } catch (erro) {

                exibirMensagem(erro.message, 'error');
            }
        });
    });

// Listar eventos e atualizar indicadores
async function listarEventos() {

    const sessaoAtual = token;

    try {

        const [resultado, biblioteca] = await Promise.all([

            requisicao('/eventos'),

            requisicao('/pares?visibilidade=PRIVADO')
        ]);

        if (token !== sessaoAtual) return;

        const eventos = resultado.eventos;

        // Eventos ativos
        document.getElementById('total-ativos').textContent =
            eventos.filter(
                e => e.status === 'ABERTO'
            ).length;

        // Pares personalizados
        document.getElementById('total-pares').textContent =
            biblioteca.total;

        // Sorteios concluídos
        document.getElementById('total-concluidos').textContent =
            eventos.filter(
                e => e.progresso?.sorteadas ===
                    e.qtdParticipantes
            ).length;

        // Todos os eventos
        renderizarEventos(
            eventos,
            document.getElementById('lista-eventos')
        );

        // Eventos recentes
        const recentes = [...eventos].sort(
            (a, b) => b.idEvento - a.idEvento
        );

        renderizarEventos(
            recentes.slice(0, 3),
            document.getElementById('lista-recentes')
        );

    } catch (erro) {

        exibirMensagem(erro.message, 'error');
    }
}

// Renderizar eventos
function renderizarEventos(eventos, lista) {

    lista.replaceChildren();

    if (eventos.length === 0) {

        lista.appendChild(

            criarElemento(
                'li',
                'Nenhum evento cadastrado.'
            )
        );

        return;
    }

    eventos.forEach(evento => {

        const item = criarElemento(
            'li',
            '',
            'event-item'
        );

        const informacoes = document.createElement('div');

        const nome = criarElemento(
            'strong',
            evento.nome
        );

        const quantidade = criarElemento(
            'small',
            `${evento.qtdParticipantes} participantes`
        );

        const status = criarElemento(
            'span',
            evento.status,
            `status status-${evento.status.toLowerCase()}`
        );

        const botao = criarElemento(
            'button',
            'Ver detalhes',
            'btn secondary'
        );

        botao.type = 'button';

        botao.addEventListener('click', () => {

            if (
                typeof window.abrirDetalhesEvento !== 'function'
            ) {

                exibirMensagem(
                    'Não foi possível carregar o gerenciamento de eventos.',
                    'error'
                );

                return;
            }

            window.abrirDetalhesEvento(evento.idEvento);
        });

        informacoes.append(
            nome,
            quantidade,
            status
        );

        item.append(informacoes, botao);

        lista.appendChild(item);
    });
}

// Listar pares públicos e privados
async function listarParesFrontend(visibilidade) {

    const sessaoAtual = token;

    const lista = document.getElementById(
        visibilidade === 'PUBLICO'
            ? 'lista-biblioteca'
            : 'lista-pares'
    );

    try {

        const resultado = await requisicao(
            `/pares?visibilidade=${visibilidade}`
        );

        if (token !== sessaoAtual) return;

        lista.replaceChildren();

        if (resultado.pares.length === 0) {

            const item = document.createElement('li');

            item.textContent = visibilidade === 'PUBLICO'
                ? 'Nenhum par disponível na biblioteca.'
                : 'Você ainda não criou pares personalizados.';

            lista.appendChild(item);

            return;
        }

        resultado.pares.forEach(par => {

            const item = document.createElement('li');

            item.className = 'par-card';

            const titulo = document.createElement('h3');

            titulo.textContent = par.descricao;

            const selo = document.createElement('span');

            selo.className = 'par-visibilidade';

            selo.textContent = par.visibilidade === 'PUBLICO'
                ? 'Público'
                : 'Privado';

            const frases = document.createElement('div');

            frases.className = 'par-frases';

            [...par.frases]
                .sort((a, b) => a.ordem - b.ordem)
                .forEach(frase => {

                    const texto = document.createElement('p');

                    texto.textContent = frase.descricao;

                    frases.appendChild(texto);
                });

            item.append(titulo, selo, frases);

            if (
                visibilidade === 'PRIVADO' &&
                typeof window.adicionarAcoesPar === 'function'
            ) {
                window.adicionarAcoesPar(item, par);
            }

            lista.appendChild(item);
        });

    } catch (erro) {

        exibirMensagem(erro.message, 'error');
    }
}

// Visualizar perfil
async function carregarPerfil() {

    const sessaoAtual = token;

    if (typeof window.preencherPerfil !== 'function') {

        throw new Error(
            'Não foi possível carregar o gerenciamento do perfil.'
        );
    }

    window.limparPerfil();

    const resultado = await requisicao('/perfil');

    if (token !== sessaoAtual) return;

    const perfil =
        resultado.perfil ||
        resultado.administrador ||
        resultado.adm ||
        resultado;

    if (!perfil.nome || !perfil.email) {

        throw new Error(
            'Não foi possível carregar os dados do perfil.'
        );
    }

    window.preencherPerfil(perfil);
}

// Atualizar listagem
document.getElementById('atualizar-eventos')
    .addEventListener('click', listarEventos);

// Realizar logout
document.getElementById('btn-sair')
    .addEventListener('click', () => {

        token = null;

        window.location.hash = 'login';

        atualizarTela();

        exibirMensagem(
            'Você saiu da sua conta.',
            'success'
        );
    });

// Mostrar e ocultar senhas
function configurarVisibilidadeSenha() {

    const campos = document.querySelectorAll(
        'input[type="password"]'
    );

    campos.forEach(campo => {

        const container = document.createElement('div');

        container.className = 'campo-senha';

        campo.parentNode.insertBefore(
            container,
            campo
        );

        container.appendChild(campo);

        const botao = document.createElement('button');

        botao.type = 'button';

        botao.className = 'alternar-senha';

        botao.textContent = 'Mostrar';

        botao.setAttribute(
            'aria-controls',
            campo.id
        );

        container.appendChild(botao);

        botao.addEventListener('click', () => {

            const senhaVisivel = campo.type === 'text';

            campo.type = senhaVisivel
                ? 'password'
                : 'text';

            botao.textContent = senhaVisivel
                ? 'Mostrar'
                : 'Ocultar';
        });

        campo.form?.addEventListener('reset', () => {

            campo.type = 'password';

            botao.textContent = 'Mostrar';
        });
    });
}

// Inicializar interface
configurarVisibilidadeSenha();

atualizarTela();