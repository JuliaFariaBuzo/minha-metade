const express = require('express');
const admController = require('../controllers/admController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

// Todas as rotas deste arquivo exigem autenticacao
router.use(authMiddleware.autenticar);

// Visualizar perfil
router.get('/', admController.visualizarPerfil);

module.exports = router;