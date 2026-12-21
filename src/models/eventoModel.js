const pool = require('../config/database');

// Criar evento
async function criar(
    idAdm,
    nome,
    descricao,
    dataEvento,
    qtdParticipantes,
    senhaHash,
    codigoEvento
) {

    const [resultado] = await pool.execute(
        `INSERT INTO evento (
            id_adm,
            nome,
            descricao,
            data_evento,
            qtd_participantes,
            senha_hash,
            codigo_evento,
            status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, 'RASCUNHO')`,
        [
            idAdm,
            nome,
            descricao,
            dataEvento,
            qtdParticipantes,
            senhaHash,
            codigoEvento
        ]
    );

    return resultado.insertId;
}

// Campos utilizados nas consultas de eventos
const camposEvento = `
    e.id_evento,
    e.nome,
    e.descricao,
    DATE_FORMAT(
        e.data_evento,
        '%Y-%m-%dT%H:%i:%sZ'
    ) AS data_evento,
    e.qtd_participantes,
    e.codigo_evento,
    e.status,

    (
        SELECT COUNT(*)
        FROM evento_frase ef
        WHERE ef.id_evento = e.id_evento
    ) AS qtd_frases,

    (
        SELECT COUNT(*)
        FROM evento_participante ep
        WHERE ep.id_evento = e.id_evento
    ) AS inscritos,

    (
        SELECT COUNT(*)
        FROM evento_participante ep
        WHERE ep.id_evento = e.id_evento
        AND ep.id_evento_frase IS NOT NULL
    ) AS sorteadas
`;

// Listar eventos do administrador
async function listarPorAdm(idAdm) {

    const [rows] = await pool.execute(
        `SELECT ${camposEvento}
         FROM evento e
         WHERE e.id_adm = ?
         ORDER BY e.data_evento DESC`,
        [idAdm]
    );

    return rows;
}

// Buscar evento específico
async function buscarPorId(idEvento, idAdm) {

    const [rows] = await pool.execute(
        `SELECT ${camposEvento}
         FROM evento e
         WHERE e.id_evento = ?
         AND e.id_adm = ?`,
        [idEvento, idAdm]
    );

    return rows[0];
}

// Listar pares incorporados ao evento
async function listarParesDoEvento(idEvento, idAdm) {

    const [rows] = await pool.execute(
        `SELECT
            ep.id_evento_par,
            ep.id_par,
            p.descricao AS par_descricao,
            p.visibilidade,
            ef.id_evento_frase,
            ef.id_frase,
            ef.texto_frase,
            f.ordem
         FROM evento_par ep
         INNER JOIN evento e
            ON e.id_evento = ep.id_evento
         INNER JOIN par p
            ON p.id_par = ep.id_par
         LEFT JOIN evento_frase ef
            ON ef.id_evento_par = ep.id_evento_par
         LEFT JOIN frase f
            ON f.id_frase = ef.id_frase
         WHERE ep.id_evento = ?
         AND e.id_adm = ?
         ORDER BY ep.id_evento_par, f.ordem`,
        [idEvento, idAdm]
    );

    return rows;
}

// Executar operações dentro de uma transação
async function executarTransacaoEvento(operacao) {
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

// Buscar e bloquear evento durante uma operação
async function bloquearEvento(conexao, idEvento, idAdm) {
    const [rows] = await conexao.execute(`
        SELECT id_evento, status, qtd_participantes
        FROM evento
        WHERE id_evento = ?
        AND id_adm = ?
        FOR UPDATE
    `, [idEvento, idAdm]);

    return rows[0];
}

// Atualizar evento
async function atualizar(idEvento, idAdm, dados) {
    return executarTransacaoEvento(async (conexao) => {

        const evento = await bloquearEvento(
            conexao, idEvento, idAdm
        );

        if (!evento) {
            return 'NAO_ENCONTRADO';
        }

        if (evento.status !== 'RASCUNHO') {
            return 'STATUS_INVALIDO';
        }

        // Verificar quantidade de frases vinculadas
        if (dados.qtd_participantes !== undefined) {

            const [rows] = await conexao.execute(`
                SELECT COUNT(*) AS total
                FROM evento_frase
                WHERE id_evento = ?
            `, [idEvento]);

            if (dados.qtd_participantes < Number(rows[0].total)) {
                return 'QUANTIDADE_INVALIDA';
            }
        }

        // Campos permitidos para atualização
        const camposPermitidos = [
            'nome',
            'descricao',
            'data_evento',
            'qtd_participantes',
            'senha_hash'
        ];

        const campos = camposPermitidos.filter(
            campo => dados[campo] !== undefined
        );

        if (campos.length === 0) {
            return 'SEM_ALTERACOES';
        }

        const atualizacoes = campos.map(
            campo => `${campo} = ?`
        ).join(', ');

        const valores = campos.map(
            campo => dados[campo]
        );

        await conexao.execute(`
            UPDATE evento
            SET ${atualizacoes}
            WHERE id_evento = ?
            AND id_adm = ?
        `, [...valores, idEvento, idAdm]);

        return 'OK';
    });
}

// Excluir evento e seus registros dependentes
// Deve ser chamada dentro de uma transação,
// após verificar a propriedade e bloquear o evento.
async function excluirEventoComDependencias(
    conexao,
    idEvento,
    idAdm
) {

    // Identificar os participantes vinculados
    const [participantes] = await conexao.execute(`
        SELECT id_participante
        FROM evento_participante
        WHERE id_evento = ?
        FOR UPDATE
    `, [idEvento]);

    // Excluir inscrições e resultados dos sorteios
    await conexao.execute(`
        DELETE FROM evento_participante
        WHERE id_evento = ?
    `, [idEvento]);

    // Excluir frases incorporadas ao evento
    await conexao.execute(`
        DELETE FROM evento_frase
        WHERE id_evento = ?
    `, [idEvento]);

    // Excluir vínculos com os pares
    await conexao.execute(`
        DELETE FROM evento_par
        WHERE id_evento = ?
    `, [idEvento]);

    // Excluir participantes que ficaram sem nenhum evento
    for (const participante of participantes) {

        await conexao.execute(`
            DELETE FROM participante
            WHERE id_participante = ?
            AND NOT EXISTS (
                SELECT 1
                FROM evento_participante
                WHERE id_participante = ?
            )
        `, [
            participante.id_participante,
            participante.id_participante
        ]);
    }

    // Excluir o evento
    const [resultado] = await conexao.execute(`
        DELETE FROM evento
        WHERE id_evento = ?
        AND id_adm = ?
    `, [idEvento, idAdm]);

    if (resultado.affectedRows !== 1) {
        throw new Error(
            'Não foi possível concluir a exclusão do evento.'
        );
    }
}
// Excluir evento
async function excluir(idEvento, idAdm) {

    return executarTransacaoEvento(async (conexao) => {

        const evento = await bloquearEvento(
            conexao,
            idEvento,
            idAdm
        );

        if (!evento) {
            return 'NAO_ENCONTRADO';
        }

        const statusPermitidos = [
            'RASCUNHO',
            'CONCLUIDO',
            'ENCERRADO'
        ];

        if (!statusPermitidos.includes(evento.status)) {
            return 'STATUS_INVALIDO';
        }

        await excluirEventoComDependencias(
            conexao,
            idEvento,
            idAdm
        );

        return 'OK';
    });
}


// Vincular par ao evento
async function vincularPar(idEvento, idAdm, idPar) {

    return executarTransacaoEvento(async (conexao) => {

        // Verificar se o evento pertence ao administrador
        const evento = await bloquearEvento(
            conexao, idEvento, idAdm
        );

        if (!evento) {
            return 'EVENTO_NAO_ENCONTRADO';
        }

        if (evento.status !== 'RASCUNHO') {
            return 'STATUS_INVALIDO';
        }

        // Verificar se o administrador pode utilizar o par
        const [pares] = await conexao.execute(`
            SELECT id_par
            FROM par
            WHERE id_par = ?
            AND (
                visibilidade = 'PUBLICO'
                OR (
                    visibilidade = 'PRIVADO'
                    AND id_adm = ?
                )
            )
            FOR UPDATE
        `, [idPar, idAdm]);

        if (pares.length === 0) {
            return 'PAR_NAO_ENCONTRADO';
        }

        // Verificar se o par já está vinculado
        const [vinculos] = await conexao.execute(`
            SELECT id_evento_par
            FROM evento_par
            WHERE id_evento = ?
            AND id_par = ?
        `, [idEvento, idPar]);

        if (vinculos.length > 0) {
            return 'PAR_DUPLICADO';
        }

        // Buscar as frases do par
        const [frases] = await conexao.execute(`
            SELECT id_frase, descricao, ordem
            FROM frase
            WHERE id_par = ?
            ORDER BY ordem
            FOR UPDATE
        `, [idPar]);

        if (
            frases.length !== 2 ||
            frases[0].ordem !== 1 ||
            frases[1].ordem !== 2
        ) {
            return 'PAR_INCOMPLETO';
        }

        // Verificar quantidade de frases no evento
        const [quantidade] = await conexao.execute(`
            SELECT COUNT(*) AS total
            FROM evento_frase
            WHERE id_evento = ?
        `, [idEvento]);

        const totalFrases = Number(quantidade[0].total);

        if (totalFrases + 2 > evento.qtd_participantes) {
            return 'LIMITE_ATINGIDO';
        }

        // Criar vínculo entre evento e par
        const [resultado] = await conexao.execute(`
            INSERT INTO evento_par (
                id_evento,
                id_par
            )
            VALUES (?, ?)
        `, [idEvento, idPar]);

        const idEventoPar = resultado.insertId;

        // Copiar as duas frases para o evento
        for (const frase of frases) {

            await conexao.execute(`
                INSERT INTO evento_frase (
                    id_evento,
                    id_evento_par,
                    id_par,
                    id_frase,
                    texto_frase
                )
                VALUES (?, ?, ?, ?, ?)
            `, [
                idEvento,
                idEventoPar,
                idPar,
                frase.id_frase,
                frase.descricao
            ]);
        }

        return 'OK';
    });
}

// Remover par do evento
async function removerPar(idEvento, idAdm, idEventoPar) {

    return executarTransacaoEvento(async (conexao) => {

        const evento = await bloquearEvento(
            conexao, idEvento, idAdm
        );

        if (!evento) {
            return 'EVENTO_NAO_ENCONTRADO';
        }

        if (evento.status !== 'RASCUNHO') {
            return 'STATUS_INVALIDO';
        }

        // Verificar se o vínculo pertence ao evento
        const [vinculos] = await conexao.execute(`
            SELECT id_evento_par
            FROM evento_par
            WHERE id_evento_par = ?
            AND id_evento = ?
        `, [idEventoPar, idEvento]);

        if (vinculos.length === 0) {
            return 'VINCULO_NAO_ENCONTRADO';
        }

        // Remover frases vinculadas
        await conexao.execute(`
            DELETE FROM evento_frase
            WHERE id_evento_par = ?
            AND id_evento = ?
        `, [idEventoPar, idEvento]);

        // Remover vínculo do par
        await conexao.execute(`
            DELETE FROM evento_par
            WHERE id_evento_par = ?
            AND id_evento = ?
        `, [idEventoPar, idEvento]);

        return 'OK';
    });
}

// Abrir evento
async function abrir(idEvento, idAdm) {

    return executarTransacaoEvento(async (conexao) => {

        const evento = await bloquearEvento(
            conexao, idEvento, idAdm
        );

        if (!evento) {
            return 'EVENTO_NAO_ENCONTRADO';
        }

        if (evento.status !== 'RASCUNHO') {
            return 'STATUS_INVALIDO';
        }

        // Verificar quantidade total de frases
        const [frases] = await conexao.execute(`
            SELECT COUNT(*) AS total
            FROM evento_frase
            WHERE id_evento = ?
        `, [idEvento]);

        const totalFrases = Number(frases[0].total);

        if (totalFrases !== evento.qtd_participantes) {
            return 'QUANTIDADE_INCORRETA';
        }

        // Verificar se todos os pares estão completos
        const [paresIncompletos] = await conexao.execute(`
            SELECT ep.id_evento_par
            FROM evento_par ep
            LEFT JOIN evento_frase ef
                ON ef.id_evento_par = ep.id_evento_par
                AND ef.id_evento = ep.id_evento
            WHERE ep.id_evento = ?
            GROUP BY ep.id_evento_par
            HAVING COUNT(ef.id_evento_frase) <> 2
        `, [idEvento]);

        if (paresIncompletos.length > 0) {
            return 'PARES_INCOMPLETOS';
        }

        // Alterar status para ABERTO
        await conexao.execute(`
            UPDATE evento
            SET status = 'ABERTO'
            WHERE id_evento = ?
            AND id_adm = ?
        `, [idEvento, idAdm]);

        return 'OK';
    });
}

// Encerrar evento
async function encerrar(idEvento, idAdm) {

    return executarTransacaoEvento(async (conexao) => {

        const evento = await bloquearEvento(
            conexao, idEvento, idAdm
        );

        if (!evento) {
            return 'EVENTO_NAO_ENCONTRADO';
        }

        // Verificar se o evento pode ser encerrado
        if (
            evento.status !== 'ABERTO' &&
            evento.status !== 'CONCLUIDO'
        ) {
            return 'STATUS_INVALIDO';
        }

        // Alterar status para ENCERRADO
        await conexao.execute(`
            UPDATE evento
            SET status = 'ENCERRADO'
            WHERE id_evento = ?
            AND id_adm = ?
        `, [idEvento, idAdm]);

        return 'OK';
    });
}

module.exports = {
    criar,
    listarParesDoEvento,
    listarPorAdm,
    buscarPorId,
    atualizar,
    excluirEventoComDependencias,
    excluir,
    vincularPar,
    removerPar,
    abrir,
    encerrar
};