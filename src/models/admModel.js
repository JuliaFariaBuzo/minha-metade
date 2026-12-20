const pool = require('../config/database');

// Buscar administrador pelo e-mail
async function buscarPorEmail(email) {
    const [rows] = await pool.execute(
        `SELECT id_adm, nome, email, senha_hash
         FROM adm
         WHERE email = ?`,
        [email]
    );

    return rows[0];
}

// Cadastrar administrador
async function criar(nome, email, senhaHash) {
    const [resultado] = await pool.execute(
        `INSERT INTO adm (nome, email, senha_hash)
         VALUES (?, ?, ?)`,
        [nome, email, senhaHash]
    );

    return resultado.insertId;
}
async function buscarPorId(id) {
    const [rows] = await pool.execute(
        `SELECT id_adm, nome, email
         FROM adm
         WHERE id_adm = ?`,
        [id]
    );

    return rows[0];
}

module.exports = {
    buscarPorEmail,
    criar,
    buscarPorId
};