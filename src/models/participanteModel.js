const pool = require('../config/database');
const { randomInt } = require('crypto');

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

// Identificar participação pelo token e código do evento
async function buscarParticipacaoPorToken(codigoEvento, tokenHash) {

    const [rows] = await pool.execute(`
        SELECT
            ep.id_evento_participante,
            ep.id_evento
        FROM evento_participante ep
        INNER JOIN evento e
            ON e.id_evento = ep.id_evento
        WHERE e.codigo_evento = ?
        AND ep.token_acesso_hash = ?
    `, [codigoEvento, tokenHash]);

    return rows[0];
}

// Consultar dados da própria participação
async function buscarMinhaParticipacao(
    idEvento,
    idEventoParticipante
) {

    const [rows] = await pool.execute(`
        SELECT
            p.nome,
            e.status,
            e.qtd_participantes,
            ep.id_evento_frase,
            ef.texto_frase,

            DATE_FORMAT(
                ep.data_sorteio,
                '%Y-%m-%dT%H:%i:%sZ'
            ) AS data_sorteio,

            (
                SELECT COUNT(*)
                FROM evento_participante
                WHERE id_evento = e.id_evento
            ) AS inscritos,

            (
                SELECT COUNT(*)
                FROM evento_participante
                WHERE id_evento = e.id_evento
                AND id_evento_frase IS NOT NULL
            ) AS sorteadas,

            (
                SELECT COUNT(*)
                FROM evento_frase
                WHERE id_evento = e.id_evento
            ) AS qtd_frases

        FROM evento_participante ep

        INNER JOIN participante p
            ON p.id_participante = ep.id_participante

        INNER JOIN evento e
            ON e.id_evento = ep.id_evento

        LEFT JOIN evento_frase ef
            ON ef.id_evento_frase = ep.id_evento_frase
            AND ef.id_evento = ep.id_evento

        WHERE ep.id_evento = ?
        AND ep.id_evento_participante = ?
    `, [idEvento, idEventoParticipante]);

    return rows[0];
}

// Executar transação de sorteio
async function executarTransacaoSorteio(operacao) {

    const conexao = await pool.getConnection();

    try {
        await conexao.beginTransaction();

        const resultado = await operacao(conexao);

        await conexao.commit();

        return resultado;

    } catch (erro) {
        await conexao.rollback();
        throw erro;

    } finally {
        conexao.release();
    }
}

// Sortear frase
async function sortearFrase(idEvento, idEventoParticipante) {

    return executarTransacaoSorteio(async (conexao) => {

        // Bloquear evento durante o sorteio
        const [eventos] = await conexao.execute(`
            SELECT
                id_evento,
                status,
                qtd_participantes
            FROM evento
            WHERE id_evento = ?
            FOR UPDATE
        `, [idEvento]);

        const evento = eventos[0];

        if (!evento) {
            return 'PARTICIPACAO_NAO_ENCONTRADA';
        }

        // Bloquear registro da participação
        const [participacoes] = await conexao.execute(`
            SELECT id_evento_frase
            FROM evento_participante
            WHERE id_evento_participante = ?
            AND id_evento = ?
            FOR UPDATE
        `, [idEventoParticipante, idEvento]);

        const participacao = participacoes[0];

        if (!participacao) {
            return 'PARTICIPACAO_NAO_ENCONTRADA';
        }

        // Verificar se já possui uma frase sorteada
        if (participacao.id_evento_frase !== null) {
            return 'JA_SORTEADA';
        }

        // Verificar disponibilidade do evento
        if (evento.status !== 'ABERTO') {
            return 'EVENTO_INDISPONIVEL';
        }

        // Buscar somente frases que ainda não foram sorteadas
        const [frasesDisponiveis] = await conexao.execute(`
            SELECT ef.id_evento_frase
            FROM evento_frase ef
            WHERE ef.id_evento = ?
            AND NOT EXISTS (
                SELECT 1
                FROM evento_participante ep
                WHERE ep.id_evento = ef.id_evento
                AND ep.id_evento_frase = ef.id_evento_frase
            )
            ORDER BY ef.id_evento_frase
        `, [idEvento]);

        if (frasesDisponiveis.length === 0) {
            return 'SEM_FRASES';
        }

        // Selecionar uma frase aleatória
        const indice = randomInt(frasesDisponiveis.length);

        const fraseSorteada = frasesDisponiveis[indice];

        // Atribuir frase ao participante
        const [resultado] = await conexao.execute(`
            UPDATE evento_participante
            SET
                id_evento_frase = ?,
                data_sorteio = UTC_TIMESTAMP()
            WHERE id_evento_participante = ?
            AND id_evento = ?
            AND id_evento_frase IS NULL
        `, [
            fraseSorteada.id_evento_frase,
            idEventoParticipante,
            idEvento
        ]);

        if (resultado.affectedRows !== 1) {
            throw new Error('Não foi possível atribuir a frase.');
        }

        // Verificar quantidade de frases sorteadas
        const [quantidade] = await conexao.execute(`
            SELECT COUNT(*) AS total
            FROM evento_participante
            WHERE id_evento = ?
            AND id_evento_frase IS NOT NULL
        `, [idEvento]);

        const totalSorteadas = Number(quantidade[0].total);

        // Concluir evento automaticamente
        if (totalSorteadas === evento.qtd_participantes) {

            await conexao.execute(`
                UPDATE evento
                SET status = 'CONCLUIDO'
                WHERE id_evento = ?
                AND status = 'ABERTO'
            `, [idEvento]);
        }

        return 'OK';
    });
}

module.exports = {
    buscarEventoPublico,
    buscarEventoParaEntrada,
    registrarEntrada,
    buscarParticipacaoPorToken,
    buscarMinhaParticipacao,
    sortearFrase
};