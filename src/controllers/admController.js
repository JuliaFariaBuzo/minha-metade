const admService = require('../services/admService');

// Visualizar perfil
async function visualizarPerfil(req, res) {
    try {
        const id = req.adm.id_adm;

        const administrador = await admService.visualizarPerfil(id);

        return res.status(200).json({
            administrador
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

module.exports = {
    visualizarPerfil
};