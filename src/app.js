const express = require('express');
const helmet = require('helmet');
const authRoutes = require('./routes/authRoutes');
const admRoutes = require('./routes/admRoutes');
const parRoutes = require('./routes/parRoutes');

const app = express();

app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/perfil', admRoutes);
app.use('/api/pares', parRoutes);

// Rotas de autenticacao
app.use('/api/auth', authRoutes);

// Rota inicial
app.get('/', (req, res) => {
    res.json({
        mensagem: 'API Minha Metade funcionando!'
    });
});

module.exports = app;