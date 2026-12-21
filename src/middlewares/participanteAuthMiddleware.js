const crypto = require('crypto');
const participanteModel = require('../models/participanteModel');

async function autenticarParticipante(req, res, next) {

    try {
        res.setHeader('Cache-Control', 'no-store');

        const codigoEvento = req.params.codigo;

        // Validar código do evento
        if (
            typeof codigoEvento !== 'string' ||
            !/^[a-f0-9]{32}$/.test(codigoEvento)
        ) {
            return res.status(400).json({
                mensagem: 'Código do evento inválido.'
            });
        }

        // Buscar token no cabeçalho
        const authorization = req.headers.authorization;

        const correspondencia = authorization?.match(
            /^Bearer ([A-Za-z0-9_-]{43})$/i
        );

        if (!correspondencia) {
            return res.status(401).json({
                mensagem: 'Token do participante inválido ou ausente.'
            });
        }

        const token = correspondencia[1];

        // Gerar hash do token recebido
        const tokenHash = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        // Verificar se a participação existe
        const participacao =
            await participanteModel.buscarParticipacaoPorToken(
                codigoEvento,
                tokenHash
            );

        if (!participacao) {
            return res.status(401).json({
                mensagem: 'Participação não autenticada.'
            });
        }

        // Disponibilizar participação autenticada
        req.participacao = participacao;

        return next();

    } catch (erro) {
        return res.status(500).json({
            mensagem: 'Erro interno do servidor.'
        });
    }
}

module.exports = { autenticarParticipante };