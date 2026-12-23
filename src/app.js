const express = require('express');
const helmet = require('helmet');
const authRoutes = require('./routes/authRoutes');
const admRoutes = require('./routes/admRoutes');
const parRoutes = require('./routes/parRoutes');
const eventoRoutes = require('./routes/eventoRoutes');
const participanteRoutes = require('./routes/participanteRoutes');

const path = require('path');

const app = express();

app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/perfil', admRoutes);
app.use('/api/pares', parRoutes);
app.use('/api', participanteRoutes);
app.use('/api/eventos', eventoRoutes);


// Rotas de autenticacao
app.use('/api/auth', authRoutes);

// Página inicial
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Área administrativa
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'admin.html'));
});

// Página do participante
app.get('/eventos/:codigo', (req, res) => {

    res.sendFile(
        path.join(
            __dirname,
            'views',
            'participante.html'
        )
    );
});

module.exports = app;