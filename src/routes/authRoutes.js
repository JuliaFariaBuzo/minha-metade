const express = require('express');
const { rateLimit } = require('express-rate-limit');
const authController = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

// Limitar tentativas de cadastro
const cadastroLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: {
        mensagem: 'Muitas tentativas. Tente novamente mais tarde.'
    }
});

// Rota de teste
router.get('/teste', (req, res) => {
    res.json({
        mensagem: 'Rota de autenticação funcionando!'
    });
});

// Rota de cadastro
router.post(
    '/register',
    cadastroLimiter,
    authController.cadastrar
);

// Limitar tentativas de login
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: {
        mensagem: 'Muitas tentativas de login. Tente mais tarde.'
    }
});

// Rota de login
router.post(
    '/login',
    loginLimiter,
    authController.login
);

router.get(
    '/teste-protegido',
    authMiddleware.autenticar,
    (req, res) => {
        res.json({
            mensagem: 'Acesso autorizado!',
            administrador: req.adm
        });
    }
);

module.exports = router;