const eventoService = require('../services/eventoService');

// Criar evento
async function criarEvento(req, res) {
    try {

        const idAdm = req.adm.id_adm;

        const evento = await eventoService.criarEvento(
            idAdm,
            req.body
        );

        return res.status(201).json({
            mensagem: 'Evento criado com sucesso!',
            ...evento
        });

    } catch (erro) {

        if (erro.status) {
            return res.status(erro.status).json({
                mensagem: erro.message
            });
        }

        return res.status(500).json({
            mensagem: 'Erro interno do servidor.'
        });
    }
}

// Listar eventos
async function listarEventos(req, res) {
    try {

        const idAdm = req.adm.id_adm;

        const eventos = await eventoService.listarEventos(idAdm);

        return res.status(200).json({
            total: eventos.length,
            eventos
        });

    } catch (erro) {

        if (erro.status) {
            return res.status(erro.status).json({
                mensagem: erro.message
            });
        }

        return res.status(500).json({
            mensagem: 'Erro interno do servidor.'
        });
    }
}

// Visualizar evento específico
async function visualizarEvento(req, res) {
    try {

        const idAdm = req.adm.id_adm;
        const { id } = req.params;

        const evento = await eventoService.visualizarEvento(
            id,
            idAdm
        );

        return res.status(200).json({
            evento
        });

    } catch (erro) {

        if (erro.status) {
            return res.status(erro.status).json({
                mensagem: erro.message
            });
        }

        return res.status(500).json({
            mensagem: 'Erro interno do servidor.'
        });
    }
}

// Editar evento
async function editarEvento(req, res) {
    try {
        const evento = await eventoService.editarEvento(
            req.params.id,
            req.adm.id_adm,
            req.body
        );

        return res.status(200).json({
            mensagem: 'Evento atualizado com sucesso!',
            evento
        });

    } catch (erro) {
        return res.status(erro.status || 500).json({
            mensagem: erro.status
                ? erro.message
                : 'Erro interno do servidor.'
        });
    }
}

// Excluir evento
async function excluirEvento(req, res) {
    try {
        await eventoService.excluirEvento(
            req.params.id,
            req.adm.id_adm
        );

        return res.status(200).json({
            mensagem: 'Evento excluído com sucesso!'
        });

    } catch (erro) {
        return res.status(erro.status || 500).json({
            mensagem: erro.status
                ? erro.message
                : 'Erro interno do servidor.'
        });
    }
}

// Vincular par ao evento
async function vincularPar(req, res) {
    try {
        const evento = await eventoService.vincularPar(
            req.params.id,
            req.adm.id_adm,
            req.body
        );

        return res.status(201).json({
            mensagem: 'Par vinculado com sucesso!',
            evento
        });

    } catch (erro) {
        return res.status(erro.status || 500).json({
            mensagem: erro.status
                ? erro.message
                : 'Erro interno do servidor.'
        });
    }
}

// Remover par do evento
async function removerPar(req, res) {
    try {
        const evento = await eventoService.removerPar(
            req.params.id,
            req.adm.id_adm,
            req.params.idEventoPar
        );

        return res.status(200).json({
            mensagem: 'Par removido com sucesso!',
            evento
        });

    } catch (erro) {
        return res.status(erro.status || 500).json({
            mensagem: erro.status
                ? erro.message
                : 'Erro interno do servidor.'
        });
    }
}
// Abrir evento
async function abrirEvento(req, res) {
    try {
        const evento = await eventoService.abrirEvento(
            req.params.id,
            req.adm.id_adm
        );

        return res.status(200).json({
            mensagem: 'Evento aberto com sucesso!',
            evento
        });

    } catch (erro) {
        return res.status(erro.status || 500).json({
            mensagem: erro.status
                ? erro.message
                : 'Erro interno do servidor.'
        });
    }
}

// Encerrar evento
async function encerrarEvento(req, res) {
    try {
        const evento = await eventoService.encerrarEvento(
            req.params.id,
            req.adm.id_adm
        );

        return res.status(200).json({
            mensagem: 'Evento encerrado com sucesso!',
            evento
        });

    } catch (erro) {
        return res.status(erro.status || 500).json({
            mensagem: erro.status
                ? erro.message
                : 'Erro interno do servidor.'
        });
    }
}

// Consultar progresso
async function consultarProgresso(req, res) {
    try {
        const progresso = await eventoService.consultarProgresso(
            req.params.id,
            req.adm.id_adm
        );

        return res.status(200).json(progresso);

    } catch (erro) {

        console.error('Erro ao criar evento:', {
            nome: erro.name,
            codigo: erro.code,
            errno: erro.errno,
            sqlState: erro.sqlState,
            stack: erro.stack?.split('\n').slice(1, 6).join('\n')
        });
        
        return res.status(erro.status || 500).json({
            mensagem: erro.status
                ? erro.message
                : 'Erro interno do servidor.'
        });
    }
}

module.exports = {
    criarEvento,
    listarEventos,
    visualizarEvento,
    editarEvento,
    excluirEvento,
    vincularPar,
    removerPar,
    abrirEvento,
    encerrarEvento,
    consultarProgresso
};