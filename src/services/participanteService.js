const participanteModel = require('../models/participanteModel');
const argon2 = require('argon2');
const crypto = require('crypto');

// Criar erros personalizados
function criarErro(mensagem, status) {
    const erro = new Error(mensagem);
    erro.status = status;

    return erro;
}

// Validar código do evento
function validarCodigo(codigo) {

    if (
        typeof codigo !== 'string' ||
        !/^[a-f0-9]{32}$/.test(codigo)
    ) {
        throw criarErro('Código do evento inválido.', 400);
    }
}

// Consultar evento pelo código
async function consultarEvento(codigo) {

    validarCodigo(codigo);

    const evento = await participanteModel.buscarEventoPublico(
        codigo
    );

    if (!evento) {
        throw criarErro('Evento não encontrado.', 404);
    }

    return {
        nome: evento.nome,
        dataEvento: evento.data_evento,
        qtdParticipantes: evento.qtd_participantes,
        status: evento.status
    };
}

// Verificar senha e disponibilidade do evento
async function verificarAcesso(codigo, senha) {

    validarCodigo(codigo);

    if (
        typeof senha !== 'string' ||
        senha.length < 8 ||
        senha.length > 128
    ) {
        throw criarErro('Senha do evento inválida.', 400);
    }

    const evento = await participanteModel.buscarEventoParaEntrada(
        codigo
    );

    if (!evento) {
        throw criarErro('Evento não encontrado.', 404);
    }

    if (evento.status !== 'ABERTO') {
        throw criarErro(
            'Este evento não está disponível para novas participações.',
            409
        );
    }

    // Comparar senha informada com o hash
    const senhaValida = await argon2.verify(
        evento.senha_hash,
        senha
    );

    if (!senhaValida) {
        throw criarErro('Senha incorreta.', 401);
    }

    return evento;
}

// Validar senha do evento
async function validarSenha(codigo, senha) {

    await verificarAcesso(codigo, senha);

    return true;
}

// Cadastrar participante no evento
async function entrarEvento(codigo, dados) {

    if (
        !dados ||
        typeof dados !== 'object' ||
        Array.isArray(dados)
    ) {
        throw criarErro('Dados inválidos.', 400);
    }

    let { nome, senha } = dados;

    // Validar nome
    if (
        typeof nome !== 'string' ||
        !nome.trim() ||
        nome.trim().length > 100
    ) {
        throw criarErro('Nome inválido.', 400);
    }

    nome = nome.trim();

    // Validar novamente o acesso ao evento
    const evento = await verificarAcesso(
        codigo,
        senha
    );

    // Gerar token individual do participante
    const token = crypto.randomBytes(32)
        .toString('base64url');

    // Gerar hash do token
    const tokenHash = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');

    // Registrar participante
    const resultado = await participanteModel.registrarEntrada(
        codigo,
        evento.senha_hash,
        nome,
        tokenHash
    );

    if (resultado === 'EVENTO_NAO_ENCONTRADO') {
        throw criarErro('Evento não encontrado.', 404);
    }

    if (resultado === 'EVENTO_INDISPONIVEL') {
        throw criarErro(
            'Este evento não está disponível.',
            409
        );
    }

    if (resultado === 'SENHA_INVALIDA') {
        throw criarErro('Senha incorreta.', 401);
    }

    if (resultado === 'EVENTO_LOTADO') {
        throw criarErro(
            'Todas as vagas deste evento foram preenchidas.',
            409
        );
    }

    if (resultado !== 'OK') {
        throw new Error('Resultado inesperado da operação.');
    }

    return {
        nome,
        codigoEvento: codigo,
        token
    };
}
// Consultar própria frase
async function consultarFrase(participacao) {

    const dados = await participanteModel.buscarMinhaParticipacao(
        participacao.id_evento,
        participacao.id_evento_participante
    );

    if (!dados) {
        throw criarErro('Participação não encontrada.', 404);
    }

    if (dados.id_evento_frase === null) {
        throw criarErro(
            'Você ainda não sorteou uma frase.',
            404
        );
    }

    return {
        textoFrase: dados.texto_frase,
        dataSorteio: dados.data_sorteio
    };
}

// Realizar sorteio
async function sortearFrase(participacao) {

    const resultado = await participanteModel.sortearFrase(
        participacao.id_evento,
        participacao.id_evento_participante
    );

    if (resultado === 'PARTICIPACAO_NAO_ENCONTRADA') {
        throw criarErro('Participação não encontrada.', 404);
    }

    if (resultado === 'EVENTO_INDISPONIVEL') {
        throw criarErro(
            'Este evento não está disponível para novos sorteios.',
            409
        );
    }

    if (resultado === 'SEM_FRASES') {
        throw criarErro(
            'Não existem frases disponíveis.',
            409
        );
    }

    if (
        resultado !== 'OK' &&
        resultado !== 'JA_SORTEADA'
    ) {
        throw new Error('Resultado inesperado da operação.');
    }

    const frase = await consultarFrase(participacao);

    return {
        jaSorteada: resultado === 'JA_SORTEADA',
        frase
    };
}

// Consultar status da participação
async function consultarStatus(participacao) {

    const dados = await participanteModel.buscarMinhaParticipacao(
        participacao.id_evento,
        participacao.id_evento_participante
    );

    if (!dados) {
        throw criarErro('Participação não encontrada.', 404);
    }

    const sorteadas = Number(dados.sorteadas);
    const qtdFrases = Number(dados.qtd_frases);

    return {
        nome: dados.nome,
        status: dados.status,
        jaSorteou: dados.id_evento_frase !== null,
        qtdParticipantes: dados.qtd_participantes,

        progresso: {
            inscritos: Number(dados.inscritos),
            sorteadas,
            disponiveis: qtdFrases - sorteadas
        }
    };
}

module.exports = {
    consultarEvento,
    validarSenha,
    entrarEvento,
    sortearFrase,
    consultarFrase,
    consultarStatus
};