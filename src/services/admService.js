const admModel = require('../models/admModel');
const argon2 = require('argon2');

// Criar erros personalizados
function criarErro(mensagem, status) {
    const erro = new Error(mensagem);
    erro.status = status;

    return erro;
}

// Visualizar perfil
async function visualizarPerfil(id) {

    const administrador = await admModel.buscarPorId(id);

    if (!administrador) {
        throw criarErro(
            'Administrador não encontrado.', 404
        );
    }

    return administrador;
}

// Editar perfil e alterar senha
async function editarPerfil(id, dados) {

    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw criarErro('Dados inválidos.', 400);
    }

    const camposPermitidos = [
        'nome',
        'email',
        'senhaAtual',
        'novaSenha'
    ];

    const camposInvalidos = Object.keys(dados).some(
        campo => !camposPermitidos.includes(campo)
    );

    if (camposInvalidos) {
        throw criarErro('Existem campos não permitidos.', 400);
    }

    let { nome, email, senhaAtual, novaSenha } = dados;

    if (
        nome === undefined &&
        email === undefined &&
        novaSenha === undefined
    ) {
        throw criarErro(
            'Informe pelo menos um campo para atualizar.',
            400
        );
    }

    // Buscar administrador atual
    const administrador =
        await admModel.buscarCredenciaisPorId(id);

    if (!administrador) {
        throw criarErro(
            'Administrador não encontrado.', 404
        );
    }

    // Validar nome
    if (nome !== undefined) {

        if (
            typeof nome !== 'string' ||
            !nome.trim() ||
            nome.trim().length > 100
        ) {
            throw criarErro('Nome inválido.', 400);
        }

        nome = nome.trim();
    }

    // Validar e-mail
    if (email !== undefined) {

        if (typeof email !== 'string') {
            throw criarErro('E-mail inválido.', 400);
        }

        email = email.trim().toLowerCase();

        const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formatoEmail.test(email) || email.length > 255) {
            throw criarErro('E-mail inválido.', 400);
        }
    }

    // Identificar quais dados serão alterados
    const alterarEmail =
        email !== undefined && email !== administrador.email;

    const alterarSenha =
        novaSenha !== undefined;

    // Validar senha atual para alterações sensíveis
    if (alterarEmail || alterarSenha) {

        if (
            typeof senhaAtual !== 'string' ||
            !senhaAtual ||
            senhaAtual.length > 128
        ) {
            throw criarErro(
                'Informe a senha atual.', 400
            );
        }

        const senhaValida = await argon2.verify(
            administrador.senha_hash,
            senhaAtual
        );

        if (!senhaValida) {
            throw criarErro(
                'Senha atual incorreta.', 401
            );
        }
    }

    // Verificar duplicidade de e-mail
    if (alterarEmail) {

        const emailExistente =
            await admModel.buscarPorEmail(email);

        if (
            emailExistente &&
            emailExistente.id_adm !== administrador.id_adm
        ) {
            throw criarErro(
                'E-mail já cadastrado.', 409
            );
        }
    }

    let senhaHash = null;

    // Validar e gerar hash da nova senha
    if (alterarSenha) {

        if (
            typeof novaSenha !== 'string' ||
            novaSenha.length < 12 ||
            novaSenha.length > 128
        ) {
            throw criarErro(
                'A nova senha deve possuir entre 12 e 128 caracteres.',
                400
            );
        }

        if (novaSenha === senhaAtual) {
            throw criarErro(
                'A nova senha deve ser diferente da atual.',
                400
            );
        }

        senhaHash = await argon2.hash(novaSenha, {
            type: argon2.argon2id
        });
    }

    // Caso nenhum dado tenha efetivamente mudado
    if (
        (nome === undefined || nome === administrador.nome) &&
        !alterarEmail &&
        !alterarSenha
    ) {
        return await visualizarPerfil(id);
    }

    // Atualizar perfil
    try {

        const linhasAtualizadas =
            await admModel.atualizarPerfil(
                id,
                nome ?? null,
                alterarEmail ? email : null,
                senhaHash,
                alterarEmail || alterarSenha
                    ? administrador.senha_hash
                    : null
            );

        if (linhasAtualizadas === 0) {
            throw criarErro(
                'Não foi possível atualizar o perfil. Tente novamente.',
                409
            );
        }

        return await visualizarPerfil(id);

    } catch (erro) {

        if (erro.code === 'ER_DUP_ENTRY') {
            throw criarErro(
                'E-mail já cadastrado.', 409
            );
        }

        throw erro;
    }
}

// Excluir perfil
// Excluir perfil
async function excluirPerfil(id, senhaAtual) {

    if (
        typeof senhaAtual !== 'string' ||
        !senhaAtual ||
        senhaAtual.length > 128
    ) {
        throw criarErro(
            'Informe a senha atual para excluir sua conta.',
            400
        );
    }

    const administrador =
        await admModel.buscarCredenciaisPorId(id);

    if (!administrador) {

        throw criarErro(
            'Administrador não encontrado.',
            404
        );
    }

    const senhaValida = await argon2.verify(
        administrador.senha_hash,
        senhaAtual
    );

    if (!senhaValida) {

        throw criarErro(
            'Senha atual incorreta.',
            401
        );
    }

    try {

        const resultado = await admModel.excluir(
            id,
            administrador.senha_hash
        );

        if (resultado === 'EVENTO_ABERTO') {

            throw criarErro(
                'Encerre todos os eventos abertos antes de excluir sua conta.',
                409
            );
        }

        if (resultado === 0) {

            throw criarErro(
                'Não foi possível excluir a conta. Tente novamente.',
                409
            );
        }

    } catch (erro) {

        if (
            erro.code === 'ER_ROW_IS_REFERENCED_2' ||
            erro.code === 'ER_ROW_IS_REFERENCED'
        ) {

            throw criarErro(
                'Existe um vínculo incompatível com a exclusão da conta. Nenhum dado foi excluído.',
                409
            );
        }

        throw erro;
    }
}

module.exports = {
    visualizarPerfil,
    editarPerfil,
    excluirPerfil
};