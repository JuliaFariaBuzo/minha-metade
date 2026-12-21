const parModel = require('../models/parModel');

// Criar erros personalizados
function criarErro(mensagem, status) {
    const erro = new Error(mensagem);
    erro.status = status;

    return erro;
}

// Listar pares disponíveis
async function listarPares(idAdm, visibilidade) {

    const visibilidadesPermitidas = [
        'PUBLICO',
        'PRIVADO'
    ];

    if (
        visibilidade !== undefined &&
        !visibilidadesPermitidas.includes(visibilidade)
    ) {
        throw criarErro('Visibilidade inválida.', 400);
    }

    const registros = await parModel.listarDisponiveis(
        idAdm,
        visibilidade ?? null
    );

    // Agrupar as frases por par
    const pares = new Map();

    for (const registro of registros) {

        if (!pares.has(registro.id_par)) {

            pares.set(registro.id_par, {
                id_par: registro.id_par,
                descricao: registro.par_descricao,
                visibilidade: registro.visibilidade,
                frases: []
            });
        }

        pares.get(registro.id_par).frases.push({
            id_frase: registro.id_frase,
            descricao: registro.frase_descricao,
            ordem: registro.ordem
        });
    }

    // Disponibilizar somente pares completos
    return Array.from(pares.values()).filter(
        par => par.frases.length === 2
    );
}

// Cadastrar par personalizado
async function cadastrarPar(idAdm, dados) {

    if (
        !dados ||
        typeof dados !== 'object' ||
        Array.isArray(dados)
    ) {
        throw criarErro('Dados inválidos.', 400);
    }

    // Impedir que o usuário defina proprietário ou visibilidade
    const camposPermitidos = ['descricao', 'frases'];

    const camposInvalidos = Object.keys(dados).some(
        campo => !camposPermitidos.includes(campo)
    );

    if (camposInvalidos) {
        throw criarErro('Existem campos não permitidos.', 400);
    }

    let { descricao, frases } = dados;

    // Validar descrição do par
    if (
        typeof descricao !== 'string' ||
        !descricao.trim() ||
        descricao.trim().length > 255
    ) {
        throw criarErro('Descrição do par inválida.', 400);
    }

    descricao = descricao.trim();

    // Verificar quantidade de frases
    if (!Array.isArray(frases) || frases.length !== 2) {
        throw criarErro(
            'O par deve possuir exatamente duas frases.',
            400
        );
    }

    // Validar conteúdo das frases
    for (const frase of frases) {

        if (
            typeof frase !== 'string' ||
            !frase.trim() ||
            frase.trim().length > 2000
        ) {
            throw criarErro(
                'As frases devem ser válidas e possuir até 2000 caracteres.',
                400
            );
        }
    }

    frases = frases.map(frase => frase.trim());

    // Impedir frases iguais
    if (
        frases[0].localeCompare(
            frases[1],
            'pt-BR',
            { sensitivity: 'base' }
        ) === 0
    ) {
        throw criarErro(
            'As duas frases devem ser diferentes.',
            400
        );
    }

    // Cadastrar par e frases
    return await parModel.criar(
        idAdm,
        descricao,
        frases
    );
}

// Visualizar um par específico
async function visualizarPar(idPar, idAdm) {

    // Validar ID
    if (
        typeof idPar !== 'string' ||
        !/^[1-9]\d*$/.test(idPar) ||
        !Number.isSafeInteger(Number(idPar)) ||
        Number(idPar) > 2147483647
    ) {
        throw criarErro('ID do par inválido.', 400);
    }

    // Buscar par disponível para o administrador
    const registros = await parModel.buscarPorId(
        Number(idPar),
        idAdm
    );

    // Verificar existência e disponibilidade
    if (registros.length !== 2) {
        throw criarErro('Par não encontrado.', 404);
    }

    const par = registros[0];

    // Organizar as informações retornadas
    return {
        id_par: par.id_par,
        descricao: par.par_descricao,
        visibilidade: par.visibilidade,
        frases: registros.map(registro => ({
            id_frase: registro.id_frase,
            descricao: registro.frase_descricao,
            ordem: registro.ordem
        }))
    };
}

// Editar par personalizado
async function editarPar(idPar, idAdm, dados) {

    // Validar ID
    if (
        typeof idPar !== 'string' ||
        !/^[1-9]\d*$/.test(idPar) ||
        !Number.isSafeInteger(Number(idPar)) ||
        Number(idPar) > 2147483647
    ) {
        throw criarErro('ID do par inválido.', 400);
    }

    // Validar dados
    if (
        !dados ||
        typeof dados !== 'object' ||
        Array.isArray(dados)
    ) {
        throw criarErro('Dados inválidos.', 400);
    }

    const camposPermitidos = ['descricao', 'frases'];

    const camposInvalidos = Object.keys(dados).some(
        campo => !camposPermitidos.includes(campo)
    );

    if (camposInvalidos) {
        throw criarErro('Existem campos não permitidos.', 400);
    }

    let { descricao, frases } = dados;

    if (descricao === undefined && frases === undefined) {
        throw criarErro(
            'Informe pelo menos um campo para atualizar.',
            400
        );
    }

    // Validar descrição
    if (descricao !== undefined) {

        if (
            typeof descricao !== 'string' ||
            !descricao.trim() ||
            descricao.trim().length > 255
        ) {
            throw criarErro(
                'Descrição do par inválida.', 400
            );
        }

        descricao = descricao.trim();
    }

    // Validar frases
    if (frases !== undefined) {

        if (!Array.isArray(frases) || frases.length !== 2) {
            throw criarErro(
                'O par deve possuir exatamente duas frases.',
                400
            );
        }

        for (const frase of frases) {

            if (
                typeof frase !== 'string' ||
                !frase.trim() ||
                frase.trim().length > 2000
            ) {
                throw criarErro('Frase inválida.', 400);
            }
        }

        frases = frases.map(frase => frase.trim());

        if (
            frases[0].localeCompare(
                frases[1],
                'pt-BR',
                { sensitivity: 'base' }
            ) === 0
        ) {
            throw criarErro(
                'As duas frases devem ser diferentes.',
                400
            );
        }
    }

    // Solicitar atualização
    const par = await parModel.atualizar(
        Number(idPar),
        idAdm,
        descricao,
        frases
    );

    if (!par) {
        throw criarErro(
            'Par não encontrado ou indisponível para edição.',
            404
        );
    }

    return par;
}

// Excluir par personalizado
async function excluirPar(idPar, idAdm) {

    // Validar ID
    if (
        typeof idPar !== 'string' ||
        !/^[1-9]\d*$/.test(idPar) ||
        !Number.isSafeInteger(Number(idPar)) ||
        Number(idPar) > 2147483647
    ) {
        throw criarErro('ID do par inválido.', 400);
    }

    try {

        const excluido = await parModel.excluir(
            Number(idPar),
            idAdm
        );

        if (!excluido) {
            throw criarErro(
                'Par não encontrado ou indisponível para exclusão.',
                404
            );
        }

    } catch (erro) {

        // Verificar dependências no banco
        if (
            erro.code === 'ER_ROW_IS_REFERENCED_2' ||
            erro.code === 'ER_ROW_IS_REFERENCED'
        ) {
            throw criarErro(
                'Não é possível excluir um par vinculado a eventos.',
                409
            );
        }

        throw erro;
    }
}

module.exports = {
    listarPares,
    cadastrarPar,
    visualizarPar,
    editarPar,
    excluirPar
};