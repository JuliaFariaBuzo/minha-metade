require('dotenv').config();

const app = require('./app');
const pool = require('./config/database');

const PORT = process.env.PORT || 3000;

async function iniciarServidor() {
    try {
        await pool.query('SELECT 1');

        console.log('MySQL conectado com sucesso!');

        app.listen(PORT, () => {
            console.log(
                `Servidor rodando em http://localhost:${PORT}`
            );
        });

    } catch (error) {
        console.error('Erro ao conectar ao MySQL:', error.message);
        await pool.end();
        process.exit(1);
    }
}

iniciarServidor();