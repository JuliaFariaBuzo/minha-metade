const pool = require('../config/database');

// Consultar informações públicas de um evento
async function buscarEventoPublico(codigoEvento) {

    const [rows] = await pool.execute(`
        SELECT
            nome,
            status,
            qtd_participantes,
            DATE_FORMAT(
                data_evento,
                '%Y-%m-%dT%H:%i:%sZ'
            ) AS data_evento
        FROM evento
        WHERE codigo_evento = ?
        AND status <> 'RASCUNHO'
    `, [codigoEvento]);

    return rows[0];
}

// Buscar credenciais do evento para validar a senha
async function buscarEventoParaEntrada(codigoEvento) {

    const [rows] = await pool.execute(`
        SELECT
            id_evento,
            senha_hash,
            status
        FROM evento
        WHERE codigo_evento = ?
        AND status <> 'RASCUNHO'
    `, [codigoEvento]);

    return rows[0];
}

// Registrar entrada de um participante
async function registrarEntrada(
    codigoEvento,
    senhaHashConfirmada,
    nome,
    tokenHash
) {

    const conexao = await pool.getConnection();

    try {
        await conexao.beginTransaction();

        // Bloquear evento durante o cadastro
        const [eventos] = await conexao.execute(`
            SELECT
                id_evento,
                status,
                qtd_participantes,
                senha_hash
            FROM evento
            WHERE codigo_evento = ?
            FOR UPDATE
        `, [codigoEvento]);

        const evento = eventos[0];

        if (!evento) {
            await conexao.rollback();
            return 'EVENTO_NAO_ENCONTRADO';
        }

        if (evento.status !== 'ABERTO') {
            await conexao.rollback();
            return 'EVENTO_INDISPONIVEL';
        }

        // Confirmar que a senha validada não mudou
        if (evento.senha_hash !== senhaHashConfirmada) {
            await conexao.rollback();
            return 'SENHA_INVALIDA';
        }

        // Verificar quantidade de participantes inscritos
        const [quantidade] = await conexao.execute(`
            SELECT COUNT(*) AS total
            FROM evento_participante
            WHERE id_evento = ?
        `, [evento.id_evento]);

        if (
            Number(quantidade[0].total) >=
            evento.qtd_participantes
        ) {
            await conexao.rollback();
            return 'EVENTO_LOTADO';
        }

        // Cadastrar participante
        const [resultado] = await conexao.execute(`
            INSERT INTO participante (nome)
            VALUES (?)
        `, [nome]);

        const idParticipante = resultado.insertId;

        // Vincular participante ao evento
        await conexao.execute(`
            INSERT INTO evento_participante (
                id_evento,
                id_participante,
                token_acesso_hash
            )
            VALUES (?, ?, ?)
        `, [
            evento.id_evento,
            idParticipante,
            tokenHash
        ]);

        await conexao.commit();

        return 'OK';

    } catch (erro) {
        await conexao.rollback();
        throw erro;

    } finally {
        conexao.release();
    }
}

module.exports = {
    buscarEventoPublico,
    buscarEventoParaEntrada,
    registrarEntrada
};