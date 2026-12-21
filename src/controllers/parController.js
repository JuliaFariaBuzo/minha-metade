const parService = require('../services/parService');

// Listar pares
async function listarPares(req, res) {
    try {

        const idAdm = req.adm.id_adm;
        const { visibilidade } = req.query;

        const pares = await parService.listarPares(
            idAdm,
            visibilidade
        );

        return res.status(200).json({
            total: pares.length,
            pares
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

// Cadastrar par personalizado
async function cadastrarPar(req, res) {
    try {

        const idAdm = req.adm.id_adm;

        const par = await parService.cadastrarPar(
            idAdm,
            req.body
        );

        return res.status(201).json({
            mensagem: 'Par personalizado cadastrado com sucesso!',
            par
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

// Visualizar um par específico
async function visualizarPar(req, res) {
    try {

        const idAdm = req.adm.id_adm;
        const { id } = req.params;

        const par = await parService.visualizarPar(
            id,
            idAdm
        );

        return res.status(200).json({
            par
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

// Editar par personalizado
async function editarPar(req, res) {
    try {

        const idAdm = req.adm.id_adm;
        const { id } = req.params;

        const par = await parService.editarPar(
            id,
            idAdm,
            req.body
        );

        return res.status(200).json({
            mensagem: 'Par atualizado com sucesso!',
            par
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

// Excluir par personalizado
async function excluirPar(req, res) {
    try {

        const idAdm = req.adm.id_adm;
        const { id } = req.params;

        await parService.excluirPar(
            id,
            idAdm
        );

        return res.status(204).send();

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

module.exports = {
    listarPares,
    cadastrarPar,
    visualizarPar,
    editarPar,
    excluirPar
};