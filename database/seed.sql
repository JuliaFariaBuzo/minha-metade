
USE minha_metade;

START TRANSACTION;

-- ==========================================
-- BIBLIOTECA PUBLICA DE PARES DE FRASES
-- 40 pares - 80 frases
-- ==========================================


-- PAR 01: Panela e tampa

INSERT INTO par (descricao, visibilidade)
VALUES ('Panela e tampa', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou uma panela sem tampa', 1),
    (@id_par, 'Eu sou a tampa para essa panela', 2);


-- PAR 02: Bolo e cobertura

INSERT INTO par (descricao, visibilidade)
VALUES ('Bolo e cobertura', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou um bolo sem cobertura', 1),
    (@id_par, 'Eu sou a cobertura para esse bolo', 2);


-- PAR 03: Janela e vidraça

INSERT INTO par (descricao, visibilidade)
VALUES ('Janela e vidraça', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou janela sem vidraça', 1),
    (@id_par, 'Eu sou a vidraça para essa janela', 2);


-- PAR 04: Sapato e sola

INSERT INTO par (descricao, visibilidade)
VALUES ('Sapato e sola', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou um sapato sem sola', 1),
    (@id_par, 'Eu sou a sola para esse sapato', 2);


-- PAR 05: Cabelo e pente

INSERT INTO par (descricao, visibilidade)
VALUES ('Cabelo e pente', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou um cabelo despenteado', 1),
    (@id_par, 'Eu sou o pente para arrumar esse cabelo', 2);


-- PAR 06: Casa e telhado

INSERT INTO par (descricao, visibilidade)
VALUES ('Casa e telhado', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou uma casa sem telhado', 1),
    (@id_par, 'Eu sou o telhado para essa casa', 2);


-- PAR 07: Bule e café

INSERT INTO par (descricao, visibilidade)
VALUES ('Bule e café', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou um bule vazio', 1),
    (@id_par, 'Eu sou o café para esse bule', 2);


-- PAR 08: Tela e tinta

INSERT INTO par (descricao, visibilidade)
VALUES ('Tela e tinta', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou uma tela em branco', 1),
    (@id_par, 'Eu sou a tinta para colorir essa tela', 2);


-- PAR 09: Pé e meia

INSERT INTO par (descricao, visibilidade)
VALUES ('Pé e meia', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou um pé com frio', 1),
    (@id_par, 'Eu sou a meia para aquecer esse pezinho', 2);


-- PAR 10: Festa e música

INSERT INTO par (descricao, visibilidade)
VALUES ('Festa e música', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou uma festa em silêncio', 1),
    (@id_par, 'Eu sou a música para animar essa festa', 2);


-- PAR 11: Flor e vaso

INSERT INTO par (descricao, visibilidade)
VALUES ('Flor e vaso', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou uma flor sem vaso', 1),
    (@id_par, 'Eu sou o vaso para essa flor', 2);


-- PAR 12: Caneca e alça

INSERT INTO par (descricao, visibilidade)
VALUES ('Caneca e alça', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou uma caneca sem alça', 1),
    (@id_par, 'Eu sou a alça para essa caneca', 2);


-- PAR 13: Carro e volante

INSERT INTO par (descricao, visibilidade)
VALUES ('Carro e volante', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou um carro sem volante', 1),
    (@id_par, 'Eu sou o volante para guiar esse carro', 2);


-- PAR 14: Estrada e lamparina

INSERT INTO par (descricao, visibilidade)
VALUES ('Estrada e lamparina', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou uma estrada ao anoitecer', 1),
    (@id_par, 'Eu sou a lamparina para iluminar esse caminho', 2);


-- PAR 15: Vaso e buquê

INSERT INTO par (descricao, visibilidade)
VALUES ('Vaso e buquê', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou um vaso decorativo', 1),
    (@id_par, 'Eu sou um buquê para ornamentar esse vaso', 2);


-- PAR 16: Fechadura e chave

INSERT INTO par (descricao, visibilidade)
VALUES ('Fechadura e chave', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou uma fechadura sem chave', 1),
    (@id_par, 'Eu sou a chave para essa fechadura', 2);


-- PAR 17: Música e melodia

INSERT INTO par (descricao, visibilidade)
VALUES ('Música e melodia', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou uma música sem melodia', 1),
    (@id_par, 'Eu sou a melodia para essa música', 2);


-- PAR 18: Estrada e flores

INSERT INTO par (descricao, visibilidade)
VALUES ('Estrada e flores', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou uma estrada sem flores', 1),
    (@id_par, 'Eu sou as flores para enfeitar essa estrada', 2);


-- PAR 19: Bandeira e emblema

INSERT INTO par (descricao, visibilidade)
VALUES ('Bandeira e emblema', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou uma bandeira branca', 1),
    (@id_par, 'Eu sou o emblema para essa bandeira', 2);


-- PAR 20: Pomar e frutos

INSERT INTO par (descricao, visibilidade)
VALUES ('Pomar e frutos', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou um pomar sem frutos', 1),
    (@id_par, 'Eu sou os frutos para completar esse pomar', 2);


-- PAR 21: Carteira e dinheiro

INSERT INTO par (descricao, visibilidade)
VALUES ('Carteira e dinheiro', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou uma carteira vazia', 1),
    (@id_par, 'Eu sou o dinheiro pra rechear essa carteira', 2);


-- PAR 22: Visão e óculos

INSERT INTO par (descricao, visibilidade)
VALUES ('Visão e óculos', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou uma visão embaçada', 1),
    (@id_par, 'Eu sou um óculos para clarear essa visão', 2);


-- PAR 23: Anel e mão

INSERT INTO par (descricao, visibilidade)
VALUES ('Anel e mão', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou um anel solitário', 1),
    (@id_par, 'Eu sou a mão para carregar esse anel', 2);


-- PAR 24: Coroa e diamante

INSERT INTO par (descricao, visibilidade)
VALUES ('Coroa e diamante', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou uma coroa sem brilhantes', 1),
    (@id_par, 'Eu sou o diamante para abrilhantar essa coroa', 2);


-- PAR 25: Chuva e guarda-chuva

INSERT INTO par (descricao, visibilidade)
VALUES ('Chuva e guarda-chuva', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou alguém em um dia chuvoso', 1),
    (@id_par, 'Eu sou um guarda-chuva para lhe proteger', 2);


-- PAR 26: Salada e tempero

INSERT INTO par (descricao, visibilidade)
VALUES ('Salada e tempero', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou uma salada sem tempero', 1),
    (@id_par, 'Eu sou o tempero para essa salada', 2);


-- PAR 27: Pé e sapato

INSERT INTO par (descricao, visibilidade)
VALUES ('Pé e sapato', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou um pé descalço', 1),
    (@id_par, 'Eu sou o sapato para calçar esse pé', 2);


-- PAR 28: Joelho e curativo

INSERT INTO par (descricao, visibilidade)
VALUES ('Joelho e curativo', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou um joelho ralado', 1),
    (@id_par, 'Eu sou o curativo pra cuidar desse joelho', 2);


-- PAR 29: Trabalho e férias

INSERT INTO par (descricao, visibilidade)
VALUES ('Trabalho e férias', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou alguém que trabalha muito', 1),
    (@id_par, 'Eu sou as férias para compensar o seu trabalho', 2);


-- PAR 30: Chá e mel

INSERT INTO par (descricao, visibilidade)
VALUES ('Chá e mel', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou um chazinho amargo', 1),
    (@id_par, 'Eu sou o mel para adoçar esse chazinho', 2);


-- PAR 31: Horizonte e sol

INSERT INTO par (descricao, visibilidade)
VALUES ('Horizonte e sol', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou um horizonte adormecido', 1),
    (@id_par, 'Eu sou o sol para raiar nesse horizonte', 2);


-- PAR 32: Sorriso e gargalhada

INSERT INTO par (descricao, visibilidade)
VALUES ('Sorriso e gargalhada', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou um sorriso silencioso', 1),
    (@id_par, 'Eu sou a gargalhada pra animar esse sorriso', 2);


-- PAR 33: Campo e primavera

INSERT INTO par (descricao, visibilidade)
VALUES ('Campo e primavera', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou um campo verdejante', 1),
    (@id_par, 'Eu sou a primavera pra florescer esse campo', 2);


-- PAR 34: Fome e alimento

INSERT INTO par (descricao, visibilidade)
VALUES ('Fome e alimento', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou uma fome faminta', 1),
    (@id_par, 'Eu sou o alimento pra matar essa fome', 2);


-- PAR 35: Vestido e renda

INSERT INTO par (descricao, visibilidade)
VALUES ('Vestido e renda', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou um vestido bonito', 1),
    (@id_par, 'Eu sou a renda para ornamentar esse vestido', 2);


-- PAR 36: Sapato e salto

INSERT INTO par (descricao, visibilidade)
VALUES ('Sapato e salto', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou um sapato baixinho', 1),
    (@id_par, 'Eu sou o salto para elevar esse sapato', 2);


-- PAR 37: Camiseta e mangas

INSERT INTO par (descricao, visibilidade)
VALUES ('Camiseta e mangas', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou uma camiseta sem mangas', 1),
    (@id_par, 'Eu sou um par de mangas para essa camiseta', 2);


-- PAR 38: Violão e cordas

INSERT INTO par (descricao, visibilidade)
VALUES ('Violão e cordas', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou um violão sem suas cordas', 1),
    (@id_par, 'Eu sou um jogo de cordas para esse violão', 2);


-- PAR 39: Manhã e pássaro

INSERT INTO par (descricao, visibilidade)
VALUES ('Manhã e pássaro', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou uma manhã ensolarada', 1),
    (@id_par, 'Eu sou o pássaro para cantarolar nessa manhã', 2);


-- PAR 40: Edredom e capa

INSERT INTO par (descricao, visibilidade)
VALUES ('Edredom e capa', 'PUBLICO');

SET @id_par = LAST_INSERT_ID();

INSERT INTO frase (id_par, descricao, ordem)
VALUES
    (@id_par, 'Eu sou um edredom sem capa', 1),
    (@id_par, 'Eu sou a capa para esse edredom', 2);


COMMIT;