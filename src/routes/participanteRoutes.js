const express = require('express');
const { rateLimit } = require('express-rate-limit');

const participanteController = require('../controllers/participanteController');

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

module.exports = router;