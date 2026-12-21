const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');

const BASE_URL = 'http://localhost:3000/api';
const tokenAdm = process.env.TEST_TOKEN_ADM;

// Função auxiliar para realizar requisições
async function requisicao(metodo, rota, dados, token) {

    const headers = {
        'Content-Type': 'application/json'
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const resposta = await fetch(`${BASE_URL}${rota}`, {
        method: metodo,
        headers,
        body: dados === undefined
            ? undefined
            : JSON.stringify(dados)
    });

    return {
        status: resposta.status,
        dados: await resposta.json()
    };
}

// Testar fluxo completo de um evento
test('Fluxo completo de criação, participação e sorteio', async () => {

    assert.ok(tokenAdm, 'Informe um token administrativo válido.');

    // 1. Buscar pares públicos
    const biblioteca = await requisicao(
        'GET',
        '/pares?visibilidade=PUBLICO',
        undefined,
        tokenAdm
    );

    assert.equal(biblioteca.status, 200);

    // Selecionar dois pares com quatro frases distintas
    const pares = [];
    const textos = new Set();

    for (const par of biblioteca.dados.pares) {

        const frases = par.frases.map(f => f.descricao);

        if (
            frases.length === 2 &&
            new Set(frases).size === 2 &&
            frases.every(frase => !textos.has(frase))
        ) {
            pares.push(par);

            frases.forEach(frase => textos.add(frase));
        }

        if (pares.length === 2) {
            break;
        }
    }

    assert.equal(
        pares.length,
        2,
        'São necessários dois pares públicos com frases distintas.'
    );

    // 2. Criar evento
    const senha = randomBytes(12).toString('hex');

    const criacao = await requisicao(
        'POST',
        '/eventos',
        {
            nome: `Teste Automatizado ${Date.now()}`,
            descricao: 'Evento criado pelo teste de integração.',
            dataEvento: new Date(
                Date.now() + 86400000
            ).toISOString(),
            qtdParticipantes: 4,
            senha
        },
        tokenAdm
    );

    assert.equal(criacao.status, 201);

    const { idEvento, codigoEvento } = criacao.dados;

    assert.ok(idEvento);
    assert.ok(codigoEvento);

    // 3. Impedir abertura de evento incompleto
    const aberturaInvalida = await requisicao(
        'POST',
        `/eventos/${idEvento}/abrir`,
        undefined,
        tokenAdm
    );

    assert.equal(aberturaInvalida.status, 409);

    // 4. Vincular pares
    for (const par of pares) {

        const vinculo = await requisicao(
            'POST',
            `/eventos/${idEvento}/pares`,
            { idPar: par.id_par },
            tokenAdm
        );

        assert.equal(vinculo.status, 201);
    }

    // 5. Impedir vínculo duplicado
    const duplicado = await requisicao(
        'POST',
        `/eventos/${idEvento}/pares`,
        { idPar: pares[0].id_par },
        tokenAdm
    );

    assert.equal(duplicado.status, 409);

    // 6. Abrir evento
    const abertura = await requisicao(
        'POST',
        `/eventos/${idEvento}/abrir`,
        undefined,
        tokenAdm
    );

    assert.equal(abertura.status, 200);

    // 7. Simular cinco inscrições simultâneas
    const inscricoes = await Promise.all(
        Array.from({ length: 5 }, (_, indice) =>
            requisicao(
                'POST',
                `/eventos/${codigoEvento}/entrar`,
                {
                    nome: `Participante Teste ${indice + 1}`,
                    senha
                }
            )
        )
    );

    const aceitos = inscricoes.filter(
        inscricao => inscricao.status === 201
    );

    const recusados = inscricoes.filter(
        inscricao => inscricao.status === 409
    );

    // Apenas quatro participantes devem entrar
    assert.equal(aceitos.length, 4);
    assert.equal(recusados.length, 1);

    const tokens = aceitos.map(
        participante => participante.dados.token
    );

    assert.equal(new Set(tokens).size, 4);

    // 8. Impedir sorteio sem autenticação
    const semToken = await requisicao(
        'POST',
        `/eventos/${codigoEvento}/sortear`
    );

    assert.equal(semToken.status, 401);

    // 9. Realizar sorteios simultaneamente
    // O primeiro participante tenta sortear duas vezes
    const tokensSorteio = [
        tokens[0],
        tokens[0],
        ...tokens.slice(1)
    ];

    const sorteios = await Promise.all(
        tokensSorteio.map(token =>
            requisicao(
                'POST',
                `/eventos/${codigoEvento}/sortear`,
                undefined,
                token
            )
        )
    );

    sorteios.forEach(sorteio => {
        assert.equal(sorteio.status, 200);
    });

    // 10. Verificar se a frase do primeiro participante
    // permaneceu igual nas duas tentativas
    assert.deepEqual(
        sorteios[0].dados.frase,
        sorteios[1].dados.frase
    );

    // 11. Verificar se quatro frases distintas foram sorteadas
    const frasesSorteadas = sorteios.map(
        sorteio => sorteio.dados.frase.textoFrase
    );

    assert.equal(new Set(frasesSorteadas).size, 4);

    // 12. Consultar progresso
    const progresso = await requisicao(
        'GET',
        `/eventos/${idEvento}/progresso`,
        undefined,
        tokenAdm
    );

    assert.equal(progresso.status, 200);
    assert.equal(progresso.dados.status, 'CONCLUIDO');
    assert.equal(progresso.dados.progresso.inscritos, 4);
    assert.equal(progresso.dados.progresso.sorteadas, 4);
    assert.equal(progresso.dados.progresso.disponiveis, 0);

    // 13. Encerrar evento concluído
    const encerramento = await requisicao(
        'POST',
        `/eventos/${idEvento}/encerrar`,
        undefined,
        tokenAdm
    );

    assert.equal(encerramento.status, 200);

    // 14. Consultar frase após encerramento
    const consulta = await requisicao(
        'GET',
        `/participacao/${codigoEvento}/frase`,
        undefined,
        tokens[0]
    );

    assert.equal(consulta.status, 200);

    assert.deepEqual(
        consulta.dados.frase,
        sorteios[0].dados.frase
    );
});