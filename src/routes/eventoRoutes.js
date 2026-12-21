const express = require('express');

const eventoController = require('../controllers/eventoController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

// Proteger rotas administrativas
router.use(authMiddleware.autenticar);

// CRUD de eventos
router.post('/', eventoController.criarEvento);

router.get('/', eventoController.listarEventos);

router.get('/:id', eventoController.visualizarEvento);

router.patch('/:id', eventoController.editarEvento);

router.delete('/:id', eventoController.excluirEvento);

// Gerenciamento dos pares vinculados
router.post('/:id/pares', eventoController.vincularPar);

router.delete(
    '/:id/pares/:idEventoPar',
    eventoController.removerPar
);

module.exports = router;