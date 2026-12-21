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

// Buscar administrador incluindo as credenciais
async function buscarCredenciaisPorId(id) {
    const [rows] = await pool.execute(
        `SELECT id_adm, nome, email, senha_hash
         FROM adm
         WHERE id_adm = ?`,
        [id]
    );

    return rows[0];
}

// Atualizar perfil
async function atualizarPerfil(
    id,
    nome,
    email,
    senhaHash = null,
    hashAnterior = null
) {
    const [resultado] = await pool.execute(
        `UPDATE adm
         SET nome = COALESCE(?, nome),
             email = COALESCE(?, email),
             senha_hash = COALESCE(?, senha_hash)
         WHERE id_adm = ?
         AND (
             ? IS NULL
             OR CAST(senha_hash AS BINARY) = CAST(? AS BINARY)
         )`,
        [
            nome,
            email,
            senhaHash,
            id,
            hashAnterior,
            hashAnterior
        ]
    );

    return resultado.affectedRows;
}

// Excluir administrador
async function excluir(id, senhaHash) {
    const [resultado] = await pool.execute(
        `DELETE FROM adm
         WHERE id_adm = ?
         AND CAST(senha_hash AS BINARY) = CAST(? AS BINARY)`,
        [id, senhaHash]
    );

    return resultado.affectedRows;
}

module.exports = {
    buscarPorEmail,
    buscarPorId,
    criar,
    buscarCredenciaisPorId,
    atualizarPerfil,
    excluir
};