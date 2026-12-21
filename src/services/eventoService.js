const eventoModel = require('../models/eventoModel');
const argon2 = require('argon2');
const crypto = require('crypto');

// Criar erros personalizados
function criarErro(mensagem, status) {
    const erro = new Error(mensagem);
    erro.status = status;

    return erro;
}

// Criar evento
async function criarEvento(idAdm, dados) {

    // Validar dados recebidos
    if (
        !dados ||
        typeof dados !== 'object' ||
        Array.isArray(dados)
    ) {
        throw criarErro('Dados inválidos.', 400);
    }

    const camposPermitidos = [
        'nome',
        'descricao',
        'dataEvento',
        'qtdParticipantes',
        'senha'
    ];

    if (
        Object.keys(dados).some(
            campo => !camposPermitidos.includes(campo)
        )
    ) {
        throw criarErro(
            'Existem campos não permitidos.', 400
        );
    }

    let {
        nome,
        descricao,
        dataEvento,
        qtdParticipantes,
        senha
    } = dados;

    // Validar nome
    if (
        typeof nome !== 'string' ||
        !nome.trim() ||
        nome.trim().length > 100
    ) {
        throw criarErro(
            'Nome do evento inválido.', 400
        );
    }

    nome = nome.trim();

    // Validar descrição opcional
    if (descricao !== undefined && descricao !== null) {

        if (
            typeof descricao !== 'string' ||
            descricao.trim().length > 2000
        ) {
            throw criarErro(
                'Descrição inválida.', 400
            );
        }

        descricao = descricao.trim() || null;

    } else {
        descricao = null;
    }

    // Validar formato da data
    const formatoData =
        /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/;

    if (
        typeof dataEvento !== 'string' ||
        !formatoData.test(dataEvento)
    ) {
        throw criarErro(
            'Informe uma data válida com fuso horário.',
            400
        );
    }

    const data = new Date(dataEvento);
    const diaCalendario = new Date(
        dataEvento.slice(0, 10) + 'T00:00:00Z'
    );

    if (
        Number.isNaN(data.getTime()) ||
        Number.isNaN(diaCalendario.getTime()) ||
        diaCalendario.toISOString().slice(0, 10) !==
            dataEvento.slice(0, 10) ||
        data.getUTCFullYear() < 1000 ||
        data.getUTCFullYear() > 9999
    ) {
        throw criarErro('Data do evento inválida.', 400);
    }

    // Converter data para o formato MySQL em UTC
    const dataFormatada = data
        .toISOString()
        .slice(0, 19)
        .replace('T', ' ');

    // Validar quantidade de participantes
    if (
        !Number.isInteger(qtdParticipantes) ||
        qtdParticipantes <= 0 ||
        qtdParticipantes > 2147483647 ||
        qtdParticipantes % 2 !== 0
    ) {
        throw criarErro(
            'A quantidade de participantes deve ser positiva e par.',
            400
        );
    }

    // Validar senha coletiva
    if (
        typeof senha !== 'string' ||
        senha.length < 8 ||
        senha.length > 128
    ) {
        throw criarErro(
            'A senha do evento deve possuir entre 8 e 128 caracteres.',
            400
        );
    }

    // Gerar hash da senha
    const senhaHash = await argon2.hash(senha, {
        type: argon2.argon2id
    });

    // Gerar código único e cadastrar evento
    for (let tentativa = 0; tentativa < 3; tentativa++) {

        const codigoEvento = crypto
            .randomBytes(16)
            .toString('hex');

        const link = new URL(
            `/eventos/${codigoEvento}`,
            process.env.APP_BASE_URL || 'http://localhost:3000'
        ).href;

        try {

            const idEvento = await eventoModel.criar(
                idAdm,
                nome,
                descricao,
                dataFormatada,
                qtdParticipantes,
                senhaHash,
                codigoEvento
            );

            return {
                idEvento,
                nome,
                descricao,
                dataEvento:
                    dataFormatada.replace(' ', 'T') + 'Z',
                qtdParticipantes,
                codigoEvento,
                status: 'RASCUNHO',
                link
            };

        } catch (erro) {

            // Gerar outro código caso exista uma colisão
            if (erro.code !== 'ER_DUP_ENTRY') {
                throw erro;
            }
        }
    }

    throw new Error(
        'Não foi possível gerar um código único para o evento.'
    );
}

// Formatar informações do evento
function formatarEvento(evento) {

    const qtdFrases = Number(evento.qtd_frases);
    const sorteadas = Number(evento.sorteadas);

    const link = new URL(
        `/eventos/${evento.codigo_evento}`,
        process.env.APP_BASE_URL || 'http://localhost:3000'
    ).href;

    return {
        idEvento: evento.id_evento,
        nome: evento.nome,
        descricao: evento.descricao,
        dataEvento: evento.data_evento,
        qtdParticipantes: evento.qtd_participantes,
        codigoEvento: evento.codigo_evento,
        status: evento.status,
        link,

        progresso: {
            qtdFrases,
            inscritos: Number(evento.inscritos),
            sorteadas,
            disponiveis: qtdFrases - sorteadas
        }
    };
}

// Listar eventos do administrador
async function listarEventos(idAdm) {

    const eventos = await eventoModel.listarPorAdm(idAdm);

    return eventos.map(formatarEvento);
}

// Visualizar evento específico
async function visualizarEvento(idEvento, idAdm) {

    // Validar ID
    if (
        typeof idEvento !== 'string' ||
        !/^[1-9]\d*$/.test(idEvento) ||
        !Number.isSafeInteger(Number(idEvento)) ||
        Number(idEvento) > 2147483647
    ) {
        throw criarErro(
            'ID do evento inválido.', 400
        );
    }

    // Buscar evento
    const evento = await eventoModel.buscarPorId(
        Number(idEvento),
        idAdm
    );

    if (!evento) {
        throw criarErro(
            'Evento não encontrado.', 404
        );
    }

    // Buscar pares incorporados ao evento
    const registros = await eventoModel.listarParesDoEvento(
        Number(idEvento),
        idAdm
    );

    const pares = new Map();

    // Agrupar frases por par
    for (const registro of registros) {

        if (!pares.has(registro.id_evento_par)) {

            pares.set(registro.id_evento_par, {
                idEventoPar: registro.id_evento_par,
                idPar: registro.id_par,
                descricao: registro.par_descricao,
                visibilidade: registro.visibilidade,
                frases: []
            });
        }

        if (registro.id_evento_frase !== null) {

            pares.get(registro.id_evento_par).frases.push({
                idEventoFrase: registro.id_evento_frase,
                idFrase: registro.id_frase,
                textoFrase: registro.texto_frase,
                ordem: registro.ordem
            });
        }
    }

    return {
        ...formatarEvento(evento),
        pares: Array.from(pares.values())
    };
}

// Validar identificador do evento
function validarIdEventoCrud(idEvento) {
    if (
        !/^[1-9]\d*$/.test(String(idEvento)) ||
        Number(idEvento) > 2147483647
    ) {
        throw criarErro('ID do evento inválido.', 400);
    }

    return Number(idEvento);
}

// Editar evento
async function editarEvento(idEvento, idAdm, dados) {

    idEvento = validarIdEventoCrud(idEvento);

    if (
        !dados ||
        typeof dados !== 'object' ||
        Array.isArray(dados)
    ) {
        throw criarErro('Dados inválidos.', 400);
    }

    const camposPermitidos = [
        'nome',
        'descricao',
        'dataEvento',
        'qtdParticipantes',
        'senha'
    ];

    const camposRecebidos = Object.keys(dados);

    if (
        camposRecebidos.length === 0 ||
        camposRecebidos.some(
            campo => !camposPermitidos.includes(campo)
        )
    ) {
        throw criarErro(
            'Nenhum campo válido ou campo não permitido.', 400
        );
    }

    const alteracoes = {};

    // Validar nome
    if (dados.nome !== undefined) {
        if (
            typeof dados.nome !== 'string' ||
            !dados.nome.trim() ||
            dados.nome.trim().length > 100
        ) {
            throw criarErro('Nome do evento inválido.', 400);
        }

        alteracoes.nome = dados.nome.trim();
    }

    // Validar descrição
    if (dados.descricao !== undefined) {

        if (dados.descricao === null) {
            alteracoes.descricao = null;

        } else {
            if (
                typeof dados.descricao !== 'string' ||
                dados.descricao.trim().length > 2000
            ) {
                throw criarErro('Descrição inválida.', 400);
            }

            alteracoes.descricao =
                dados.descricao.trim() || null;
        }
    }

    // Validar data
    if (dados.dataEvento !== undefined) {

        const formatoData =
            /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/;

        if (
            typeof dados.dataEvento !== 'string' ||
            !formatoData.test(dados.dataEvento)
        ) {
            throw criarErro('Data do evento inválida.', 400);
        }

        const data = new Date(dados.dataEvento);

        const diaCalendario = new Date(
            dados.dataEvento.slice(0, 10) + 'T00:00:00Z'
        );

        if (
            Number.isNaN(data.getTime()) ||
            Number.isNaN(diaCalendario.getTime()) ||
            diaCalendario.toISOString().slice(0, 10) !==
                dados.dataEvento.slice(0, 10) ||
            data.getUTCFullYear() < 1000 ||
            data.getUTCFullYear() > 9999
        ) {
            throw criarErro('Data do evento inválida.', 400);
        }

        alteracoes.data_evento = data.toISOString()
            .slice(0, 19)
            .replace('T', ' ');
    }

    // Validar quantidade de participantes
    if (dados.qtdParticipantes !== undefined) {

        if (
            !Number.isInteger(dados.qtdParticipantes) ||
            dados.qtdParticipantes <= 0 ||
            dados.qtdParticipantes % 2 !== 0 ||
            dados.qtdParticipantes > 2147483647
        ) {
            throw criarErro(
                'A quantidade de participantes deve ser positiva e par.',
                400
            );
        }

        alteracoes.qtd_participantes =
            dados.qtdParticipantes;
    }

    // Validar e gerar hash da nova senha
    if (dados.senha !== undefined) {

        if (
            typeof dados.senha !== 'string' ||
            dados.senha.length < 8 ||
            dados.senha.length > 128
        ) {
            throw criarErro(
                'A senha deve possuir entre 8 e 128 caracteres.',
                400
            );
        }

        alteracoes.senha_hash = await argon2.hash(
            dados.senha,
            { type: argon2.argon2id }
        );
    }

    // Atualizar o evento
    const resultado = await eventoModel.atualizar(
        idEvento,
        idAdm,
        alteracoes
    );

    if (resultado === 'NAO_ENCONTRADO') {
        throw criarErro('Evento não encontrado.', 404);
    }

    if (resultado === 'STATUS_INVALIDO') {
        throw criarErro(
            'Somente eventos em rascunho podem ser editados.',
            409
        );
    }

    if (resultado === 'QUANTIDADE_INVALIDA') {
        throw criarErro(
            'A quantidade de participantes não pode ser inferior à quantidade de frases vinculadas.',
            409
        );
    }

    if (resultado === 'SEM_ALTERACOES') {
        throw criarErro('Nenhuma alteração informada.', 400);
    }

    return visualizarEvento(String(idEvento), idAdm);
}

// Excluir evento
async function excluirEvento(idEvento, idAdm) {

    idEvento = validarIdEventoCrud(idEvento);

    const resultado = await eventoModel.excluir(
        idEvento,
        idAdm
    );

    if (resultado === 'NAO_ENCONTRADO') {
        throw criarErro('Evento não encontrado.', 404);
    }

    if (resultado === 'STATUS_INVALIDO') {
        throw criarErro(
            'Somente eventos em rascunho podem ser excluídos.',
            409
        );
    }

    if (resultado === 'POSSUI_PARTICIPANTES') {
        throw criarErro(
            'Não é possível excluir um evento com participantes inscritos.',
            409
        );
    }
}

// Tratar os resultados das operações de vínculo
function verificarResultadoVinculo(resultado) {

    const erros = {
        EVENTO_NAO_ENCONTRADO: [
            'Evento não encontrado.', 404
        ],
        STATUS_INVALIDO: [
            'Somente eventos em rascunho podem ser modificados.',
            409
        ],
        PAR_NAO_ENCONTRADO: [
            'Par não encontrado.', 404
        ],
        PAR_DUPLICADO: [
            'Este par já está vinculado ao evento.', 409
        ],
        PAR_INCOMPLETO: [
            'O par deve possuir duas frases.', 409
        ],
        LIMITE_ATINGIDO: [
            'A quantidade máxima de frases seria ultrapassada.',
            409
        ],
        VINCULO_NAO_ENCONTRADO: [
            'Par vinculado não encontrado neste evento.', 404
        ]
    };

    if (erros[resultado]) {
        const [mensagem, status] = erros[resultado];

        throw criarErro(mensagem, status);
    }

    if (resultado !== 'OK') {
        throw new Error('Resultado inesperado da operação.');
    }
}

// Vincular par ao evento
async function vincularPar(idEvento, idAdm, dados) {

    idEvento = validarIdEventoCrud(idEvento);

    if (
        !dados ||
        typeof dados !== 'object' ||
        Array.isArray(dados) ||
        Object.keys(dados).some(campo => campo !== 'idPar')
    ) {
        throw criarErro('Dados inválidos.', 400);
    }

    const { idPar } = dados;

    // Validar ID do par
    if (
        !Number.isInteger(idPar) ||
        idPar <= 0 ||
        idPar > 2147483647
    ) {
        throw criarErro('ID do par inválido.', 400);
    }

    const resultado = await eventoModel.vincularPar(
        idEvento,
        idAdm,
        idPar
    );

    verificarResultadoVinculo(resultado);

    return visualizarEvento(String(idEvento), idAdm);
}

// Remover par do evento
async function removerPar(idEvento, idAdm, idEventoPar) {

    idEvento = validarIdEventoCrud(idEvento);

    // Validar ID do vínculo
    if (
        !/^[1-9]\d*$/.test(String(idEventoPar)) ||
        Number(idEventoPar) > 2147483647
    ) {
        throw criarErro('ID do vínculo inválido.', 400);
    }

    const resultado = await eventoModel.removerPar(
        idEvento,
        idAdm,
        Number(idEventoPar)
    );

    verificarResultadoVinculo(resultado);

    return visualizarEvento(String(idEvento), idAdm);
}

// Abrir evento
async function abrirEvento(idEvento, idAdm) {

    idEvento = validarIdEventoCrud(idEvento);

    const resultado = await eventoModel.abrir(
        idEvento,
        idAdm
    );

    if (resultado === 'EVENTO_NAO_ENCONTRADO') {
        throw criarErro('Evento não encontrado.', 404);
    }

    if (resultado === 'STATUS_INVALIDO') {
        throw criarErro(
            'Somente eventos em rascunho podem ser abertos.',
            409
        );
    }

    if (resultado === 'QUANTIDADE_INCORRETA') {
        throw criarErro(
            'A quantidade de frases deve ser igual à quantidade de participantes.',
            409
        );
    }

    if (resultado === 'PARES_INCOMPLETOS') {
        throw criarErro(
            'Existem pares de frases incompletos.',
            409
        );
    }

    if (resultado !== 'OK') {
        throw new Error('Resultado inesperado da operação.');
    }

    return visualizarEvento(String(idEvento), idAdm);
}

// Encerrar evento
async function encerrarEvento(idEvento, idAdm) {

    idEvento = validarIdEventoCrud(idEvento);

    const resultado = await eventoModel.encerrar(
        idEvento,
        idAdm
    );

    if (resultado === 'EVENTO_NAO_ENCONTRADO') {
        throw criarErro('Evento não encontrado.', 404);
    }

    if (resultado === 'STATUS_INVALIDO') {
        throw criarErro(
            'Somente eventos abertos ou concluídos podem ser encerrados.',
            409
        );
    }

    if (resultado !== 'OK') {
        throw new Error('Resultado inesperado da operação.');
    }

    return visualizarEvento(String(idEvento), idAdm);
}

// Consultar progresso do evento
async function consultarProgresso(idEvento, idAdm) {

    idEvento = validarIdEventoCrud(idEvento);

    const evento = await eventoModel.buscarPorId(
        idEvento,
        idAdm
    );

    if (!evento) {
        throw criarErro('Evento não encontrado.', 404);
    }

    const dados = formatarEvento(evento);

    return {
        idEvento: dados.idEvento,
        nome: dados.nome,
        status: dados.status,
        qtdParticipantes: dados.qtdParticipantes,
        progresso: dados.progresso
    };
}

module.exports = {
    criarEvento,
    listarEventos,
    visualizarEvento,
    editarEvento,
    excluirEvento,
    vincularPar,
    removerPar,
    consultarProgresso,
    abrirEvento,
    encerrarEvento
};