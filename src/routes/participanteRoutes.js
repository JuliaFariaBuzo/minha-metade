const express = require('express');
const { rateLimit } = require('express-rate-limit');
const participanteController = require('../controllers/participanteController');
const participanteAuthMiddleware = require('../middlewares/participanteAuthMiddleware');

const router = express.Router();

// Limitar tentativas de acesso
const limitarAcesso = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        mensagem: 'Muitas tentativas de acesso. Tente novamente mais tarde.'
    }
});

// Consultar evento
router.get(
    '/participacao/:codigo',
    participanteController.consultarEvento
);

// Validar senha
router.post(
    '/participacao/:codigo/validar',
    limitarAcesso,
    participanteController.validarSenha
);

// Entrar no evento
router.post(
    '/eventos/:codigo/entrar',
    limitarAcesso,
    participanteController.entrarEvento
);

// Sortear frase
router.post(
    '/eventos/:codigo/sortear',
    participanteAuthMiddleware.autenticarParticipante,
    participanteController.sortearFrase
);

// Consultar própria frase
router.get(
    '/participacao/:codigo/frase',
    participanteAuthMiddleware.autenticarParticipante,
    participanteController.consultarFrase
);

// Consultar status da participação
router.get(
    '/participacao/:codigo/status',
    participanteAuthMiddleware.autenticarParticipante,
    participanteController.consultarStatus
);

module.exports = router;