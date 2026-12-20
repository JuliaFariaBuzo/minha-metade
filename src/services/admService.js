const admModel = require('../models/admModel');

// Visualizar perfil do administrador
async function visualizarPerfil(id) {

    const administrador = await admModel.buscarPorId(id);

    if (!administrador) {
        const erro = new Error('Administrador não encontrado.');
        erro.status = 404;

        throw erro;
    }

    return administrador;
}

module.exports = {
    visualizarPerfil
};