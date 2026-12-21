const express = require('express');
const parController = require('../controllers/parController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

// Proteger rotas
router.use(authMiddleware.autenticar);

// Listar pares
router.get('/', parController.listarPares);

// Visualizar par específico
router.get('/:id', parController.visualizarPar);

// Cadastrar par personalizado
router.post('/', parController.cadastrarPar);

// Editar par personalizado
router.patch('/:id', parController.editarPar);

// Excluir par personalizado
router.delete('/:id', parController.excluirPar);

module.exports = router;