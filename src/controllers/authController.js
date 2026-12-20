const authService = require('../services/authService');

// Cadastro
async function cadastrar(req, res) {
    try {
        const { nome, email, senha } = req.body || {};

        const administrador = await authService.cadastrar(
            nome,
            email,
            senha
        );

        return res.status(201).json({
            mensagem: 'Administrador cadastrado com sucesso!',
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

// Login
async function login(req, res) {
    try {
        const { email, senha } = req.body || {};

        const resultado = await authService.login(
            email,
            senha
        );

        return res.status(200).json({
            mensagem: 'Login realizado com sucesso!',
            ...resultado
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
    cadastrar,
    login
};