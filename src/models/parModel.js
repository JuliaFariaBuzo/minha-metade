const pool = require('../config/database');

// Listar pares disponíveis para o administrador
async function listarDisponiveis(idAdm, visibilidade = null) {

    const [rows] = await pool.execute(
        `SELECT
            p.id_par,
            p.descricao AS par_descricao,
            p.visibilidade,
            f.id_frase,
            f.descricao AS frase_descricao,
            f.ordem
        FROM par p
        INNER JOIN frase f
            ON f.id_par = p.id_par
        WHERE (
            p.visibilidade = 'PUBLICO'
            OR (
                p.visibilidade = 'PRIVADO'
                AND p.id_adm = ?
            )
        )
        AND (
            ? IS NULL
            OR p.visibilidade = ?
        )
        ORDER BY p.id_par, f.ordem`,
        [idAdm, visibilidade, visibilidade]
    );

    return rows;
}

// Cadastrar par personalizado e suas frases
async function criar(idAdm, descricao, frases) {

    const conexao = await pool.getConnection();

    try {

        // Iniciar transação
        await conexao.beginTransaction();

        // Cadastrar par privado
        const [resultado] = await conexao.execute(
            `INSERT INTO par (
                id_adm,
                descricao,
                visibilidade
            )
            VALUES (?, ?, 'PRIVADO')`,
            [idAdm, descricao]
        );

        const idPar = resultado.insertId;

        // Cadastrar as duas frases complementares
        await conexao.execute(
            `INSERT INTO frase (
                id_par,
                descricao,
                ordem
            )
            VALUES
                (?, ?, 1),
                (?, ?, 2)`,
            [
                idPar,
                frases[0],
                idPar,
                frases[1]
            ]
        );

        // Consultar as frases cadastradas
        const [frasesCadastradas] = await conexao.execute(
            `SELECT id_frase, descricao, ordem
             FROM frase
             WHERE id_par = ?
             ORDER BY ordem`,
            [idPar]
        );

        // Confirmar transação
        await conexao.commit();

        return {
            id_par: idPar,
            descricao,
            visibilidade: 'PRIVADO',
            frases: frasesCadastradas
        };

    } catch (erro) {

        // Desfazer operações em caso de erro
        await conexao.rollback();

        throw erro;

    } finally {

        // Devolver conexão ao pool
        conexao.release();
    }
}
// Buscar um par pelo ID
async function buscarPorId(idPar, idAdm) {

    const [rows] = await pool.execute(
        `SELECT
            p.id_par,
            p.descricao AS par_descricao,
            p.visibilidade,
            f.id_frase,
            f.descricao AS frase_descricao,
            f.ordem
        FROM par p
        INNER JOIN frase f
            ON f.id_par = p.id_par
        WHERE p.id_par = ?
        AND (
            p.visibilidade = 'PUBLICO'
            OR (
                p.visibilidade = 'PRIVADO'
                AND p.id_adm = ?
            )
        )
        ORDER BY f.ordem`,
        [idPar, idAdm]
    );

    return rows;
}

// Atualizar par personalizado
async function atualizar(idPar, idAdm, descricao, frases) {

    const conexao = await pool.getConnection();

    try {

        await conexao.beginTransaction();

        // Verificar propriedade e bloquear o par
        const [pares] = await conexao.execute(
            `SELECT id_par, descricao, visibilidade
             FROM par
             WHERE id_par = ?
             AND id_adm = ?
             AND visibilidade = 'PRIVADO'
             FOR UPDATE`,
            [idPar, idAdm]
        );

        if (pares.length === 0) {
            await conexao.rollback();
            return null;
        }

        // Verificar se o par está completo
        const [frasesAtuais] = await conexao.execute(
            `SELECT id_frase, descricao, ordem
             FROM frase
             WHERE id_par = ?
             ORDER BY ordem
             FOR UPDATE`,
            [idPar]
        );

        if (frasesAtuais.length !== 2) {
            await conexao.rollback();
            return null;
        }

        // Atualizar descrição, caso informada
        if (descricao !== undefined) {

            await conexao.execute(
                `UPDATE par
                 SET descricao = ?
                 WHERE id_par = ?`,
                [descricao, idPar]
            );
        }

        // Atualizar as frases, caso informadas
        if (frases !== undefined) {

            await conexao.execute(
                `UPDATE frase
                 SET descricao = ?
                 WHERE id_par = ?
                 AND ordem = 1`,
                [frases[0], idPar]
            );

            await conexao.execute(
                `UPDATE frase
                 SET descricao = ?
                 WHERE id_par = ?
                 AND ordem = 2`,
                [frases[1], idPar]
            );
        }

        // Consultar informações atualizadas
        const [frasesAtualizadas] = await conexao.execute(
            `SELECT id_frase, descricao, ordem
             FROM frase
             WHERE id_par = ?
             ORDER BY ordem`,
            [idPar]
        );

        await conexao.commit();

        return {
            id_par: idPar,
            descricao: descricao ?? pares[0].descricao,
            visibilidade: 'PRIVADO',
            frases: frasesAtualizadas
        };

    } catch (erro) {

        await conexao.rollback();
        throw erro;

    } finally {

        conexao.release();
    }
}


// Excluir par personalizado
async function excluir(idPar, idAdm) {

    const conexao = await pool.getConnection();

    try {

        await conexao.beginTransaction();

        // Verificar se o par pertence ao administrador
        const [pares] = await conexao.execute(
            `SELECT id_par
             FROM par
             WHERE id_par = ?
             AND id_adm = ?
             AND visibilidade = 'PRIVADO'
             FOR UPDATE`,
            [idPar, idAdm]
        );

        if (pares.length === 0) {
            await conexao.rollback();
            return false;
        }

        // Excluir as frases do par
        await conexao.execute(
            `DELETE FROM frase
             WHERE id_par = ?`,
            [idPar]
        );

        // Excluir o par
        await conexao.execute(
            `DELETE FROM par
             WHERE id_par = ?`,
            [idPar]
        );

        await conexao.commit();

        return true;

    } catch (erro) {

        await conexao.rollback();
        throw erro;

    } finally {

        conexao.release();
    }
}

module.exports = {
    listarDisponiveis,
    criar,
    buscarPorId,
    atualizar,
    excluir
};