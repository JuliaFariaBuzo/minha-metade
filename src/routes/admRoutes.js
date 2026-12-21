const express = require('express');
const admController = require('../controllers/admController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

// Proteger todas as rotas
router.use(authMiddleware.autenticar);

// Visualizar perfil
router.get('/', admController.visualizarPerfil);

// Editar perfil
router.patch('/', admController.editarPerfil);

// Excluir perfil
router.delete('/', admController.excluirPerfil);

module.exports = router;