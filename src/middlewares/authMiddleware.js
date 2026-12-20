const jwt = require('jsonwebtoken');
const admModel = require('../models/admModel');

async function autenticar(req, res, next) {

    const authorization = req.headers.authorization;

    // Verificar se o token foi enviado
    if (!authorization) {
        return res.status(401).json({
            mensagem: 'Token não informado.'
        });
    }

    const partes = authorization.split(' ');

    // Verificar o formato do token
    if (
        partes.length !== 2 ||
        partes[0].toLowerCase() !== 'bearer' ||
        !partes[1]
    ) {
        return res.status(401).json({
            mensagem: 'Formato de token inválido.'
        });
    }

    const token = partes[1];

    if (!process.env.JWT_SECRET) {
        return res.status(500).json({
            mensagem: 'Erro interno do servidor.'
        });
    }

    let dados;

    // Validar assinatura e validade do token
    try {
        dados = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ['HS256'],
                issuer: 'minha-metade',
                audience: 'minha-metade-adm'
            }
        );

    } catch (erro) {
        return res.status(401).json({
            mensagem: 'Token inválido ou expirado.'
        });
    }

    // Verificar se é um token administrativo
    if (
        !dados ||
        dados.tipo !== 'ADM' ||
        typeof dados.sub !== 'string' ||
        !/^[1-9]\d*$/.test(dados.sub)
    ) {
        return res.status(401).json({
            mensagem: 'Token não autorizado.'
        });
    }

    try {
        // Verificar se o administrador ainda existe
        const administrador = await admModel.buscarPorId(
            dados.sub
        );

        if (!administrador) {
            return res.status(401).json({
                mensagem: 'Administrador não encontrado.'
            });
        }

        // Disponibilizar o administrador autenticado
        req.adm = administrador;

        // Permitir a continuidade da requisição
        return next();

    } catch (erro) {
        return res.status(500).json({
            mensagem: 'Erro interno do servidor.'
        });
    }
}

module.exports = { autenticar };