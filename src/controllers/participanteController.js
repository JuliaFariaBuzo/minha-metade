const participanteService = require('../services/participanteService');

// Consultar informações públicas do evento
async function consultarEvento(req, res) {
    try {
        const evento = await participanteService.consultarEvento(
            req.params.codigo
        );

        return res.status(200).json({ evento });

    } catch (erro) {
        return res.status(erro.status || 500).json({
            mensagem: erro.status
                ? erro.message
                : 'Erro interno do servidor.'
        });
    }
}

// Validar senha do evento
async function validarSenha(req, res) {
    try {
        await participanteService.validarSenha(
            req.params.codigo,
            req.body?.senha
        );

        return res.status(200).json({
            mensagem: 'Senha validada com sucesso!'
        });

    } catch (erro) {
        return res.status(erro.status || 500).json({
            mensagem: erro.status
                ? erro.message
                : 'Erro interno do servidor.'
        });
    }
}

// Registrar entrada no evento
async function entrarEvento(req, res) {
    try {
        res.setHeader('Cache-Control', 'no-store');

        const participante = await participanteService.entrarEvento(
            req.params.codigo,
            req.body
        );

        return res.status(201).json({
            mensagem: 'Participante cadastrado com sucesso!',
            ...participante
        });

    } catch (erro) {
        return res.status(erro.status || 500).json({
            mensagem: erro.status
                ? erro.message
                : 'Erro interno do servidor.'
        });
    }
}

module.exports = {
    consultarEvento,
    validarSenha,
    entrarEvento
};