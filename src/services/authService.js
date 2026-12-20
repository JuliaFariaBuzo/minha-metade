const argon2 = require('argon2');
const admModel = require('../models/admModel');
const jwt = require('jsonwebtoken');

// Criar erros personalizados
function criarErro(mensagem, status) {
    const erro = new Error(mensagem);
    erro.status = status;

    return erro;
}

// Cadastrar administrador
async function cadastrar(nome, email, senha) {

    // Validar os tipos dos dados
    if (
        typeof nome !== 'string' ||
        typeof email !== 'string' ||
        typeof senha !== 'string'
    ) {
        throw criarErro(
            'Preencha todos os campos corretamente.', 400
        );
    }

    nome = nome.trim();
    email = email.trim().toLowerCase();

    // Validar nome
    if (!nome || nome.length > 100) {
        throw criarErro('Nome inválido.', 400);
    }

    // Validar e-mail
    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formatoEmail.test(email) || email.length > 255) {
        throw criarErro('E-mail inválido.', 400);
    }

    // Validar senha
    if (senha.length < 12 || senha.length > 128) {
        throw criarErro(
            'A senha deve possuir entre 12 e 128 caracteres.',
            400
        );
    }

    // Verificar se o administrador já existe
    const administrador = await admModel.buscarPorEmail(email);

    if (administrador) {
        throw criarErro('E-mail já cadastrado.', 409);
    }

    // Gerar o hash da senha
    const senhaHash = await argon2.hash(senha, {
        type: argon2.argon2id
    });

    // Salvar administrador no banco
    try {
        const id = await admModel.criar(
            nome,
            email,
            senhaHash
        );

        return {
            id_adm: id,
            nome,
            email
        };

    } catch (erro) {
        if (erro.code === 'ER_DUP_ENTRY') {
            throw criarErro('E-mail já cadastrado.', 409);
        }

        throw erro;
    }
}

// Autenticar administrador
async function login(email, senha) {

    // Validar os dados recebidos
    if (
        typeof email !== 'string' ||
        typeof senha !== 'string' ||
        !email.trim() ||
        !senha ||
        email.length > 255 ||
        senha.length > 128
    ) {
        throw criarErro(
            'Informe o e-mail e a senha corretamente.',
            400
        );
    }

    email = email.trim().toLowerCase();

    // Buscar administrador pelo e-mail
    const administrador = await admModel.buscarPorEmail(email);

    if (!administrador) {
        throw criarErro(
            'E-mail ou senha incorretos.',
            401
        );
    }

    // Verificar a senha
    const senhaValida = await argon2.verify(
        administrador.senha_hash,
        senha
    );

    if (!senhaValida) {
        throw criarErro(
            'E-mail ou senha incorretos.',
            401
        );
    }

    // Verificar a chave secreta
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET não configurado.');
    }

    // Gerar o token JWT
    const token = jwt.sign(
        {
            tipo: 'ADM'
        },
        process.env.JWT_SECRET,
        {
            subject: String(administrador.id_adm),
            algorithm: 'HS256',
            expiresIn: '15m',
            issuer: 'minha-metade',
            audience: 'minha-metade-adm'
        }
    );

    // Retornar os dados da autenticação
    return {
        token,
        expiresIn: 900,
        administrador: {
            id_adm: administrador.id_adm,
            nome: administrador.nome,
            email: administrador.email
        }
    };
}

// Exportar as funções públicas do Service
module.exports = {
    cadastrar,
    login
};