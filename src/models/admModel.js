const pool = require('../config/database');
const eventoModel = require('./eventoModel');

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

// Excluir administrador e todos os seus dados
async function excluir(id, senhaHash) {

    const conexao = await pool.getConnection();

    try {

        await conexao.beginTransaction();

        // Verificar e bloquear o administrador
        const [administradores] = await conexao.execute(`
            SELECT id_adm
            FROM adm
            WHERE id_adm = ?
            AND CAST(senha_hash AS BINARY) = CAST(? AS BINARY)
            FOR UPDATE
        `, [id, senhaHash]);

        if (administradores.length === 0) {

            await conexao.rollback();

            return 0;
        }

        // Buscar e bloquear todos os eventos do administrador
        const [eventos] = await conexao.execute(`
            SELECT id_evento, status
            FROM evento
            WHERE id_adm = ?
            ORDER BY id_evento
            FOR UPDATE
        `, [id]);

        // Impedir exclusão se existir algum evento aberto
        const possuiEventoAberto = eventos.some(
            evento => evento.status === 'ABERTO'
        );

        if (possuiEventoAberto) {

            await conexao.rollback();

            return 'EVENTO_ABERTO';
        }

        // Excluir todos os eventos e suas dependências
        for (const evento of eventos) {

            await eventoModel.excluirEventoComDependencias(
                conexao,
                evento.id_evento,
                id
            );
        }

        // Excluir frases dos pares privados do administrador
        await conexao.execute(`
            DELETE f
            FROM frase f
            INNER JOIN par p
                ON p.id_par = f.id_par
            WHERE p.id_adm = ?
            AND p.visibilidade = 'PRIVADO'
        `, [id]);

        // Excluir pares personalizados
        await conexao.execute(`
            DELETE FROM par
            WHERE id_adm = ?
            AND visibilidade = 'PRIVADO'
        `, [id]);

        // Excluir administrador
        const [resultado] = await conexao.execute(`
            DELETE FROM adm
            WHERE id_adm = ?
            AND CAST(senha_hash AS BINARY) = CAST(? AS BINARY)
        `, [id, senhaHash]);

        if (resultado.affectedRows !== 1) {

            await conexao.rollback();

            return 0;
        }

        // Confirmar todas as exclusões
        await conexao.commit();

        return resultado.affectedRows;

    } catch (erro) {

        // Desfazer todas as alterações em caso de erro
        await conexao.rollback();

        throw erro;

    } finally {

        conexao.release();
    }
}

module.exports = {
    buscarPorEmail,
    buscarPorId,
    criar,
    buscarCredenciaisPorId,
    atualizarPerfil,
    excluir
};