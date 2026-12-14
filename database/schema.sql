
CREATE DATABASE IF NOT EXISTS minha_metade
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

USE minha_metade;

CREATE TABLE adm (
    id_adm INT AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,

    CONSTRAINT pk_adm
        PRIMARY KEY (id_adm),

    CONSTRAINT uk_adm_email
        UNIQUE (email)

) ENGINE = InnoDB;


CREATE TABLE par (
    id_par INT AUTO_INCREMENT,
    id_adm INT NULL,
    descricao VARCHAR(255) NOT NULL,

    visibilidade ENUM(
        'PUBLICO',
        'PRIVADO'
    ) NOT NULL DEFAULT 'PRIVADO',

    data_criacao DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_par
        PRIMARY KEY (id_par),

    CONSTRAINT fk_par_adm
        FOREIGN KEY (id_adm)
        REFERENCES adm (id_adm),

    CONSTRAINT chk_par_visibilidade
        CHECK (
            (visibilidade = 'PUBLICO'
                AND id_adm IS NULL)
            OR
            (visibilidade = 'PRIVADO'
                AND id_adm IS NOT NULL)
        )

) ENGINE = InnoDB;


CREATE TABLE evento (
    id_evento INT AUTO_INCREMENT,
    id_adm INT NOT NULL,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT,
    data_evento DATETIME NOT NULL,
    qtd_participantes INT NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,

    codigo_evento VARCHAR(100)
        CHARACTER SET ascii
        COLLATE ascii_bin NOT NULL,

    status ENUM(
        'RASCUNHO',
        'ABERTO',
        'CONCLUIDO',
        'ENCERRADO'
    ) NOT NULL DEFAULT 'RASCUNHO',

    CONSTRAINT pk_evento
        PRIMARY KEY (id_evento),

    CONSTRAINT uk_evento_codigo
        UNIQUE (codigo_evento),

    CONSTRAINT fk_evento_adm
        FOREIGN KEY (id_adm)
        REFERENCES adm (id_adm),

    CONSTRAINT chk_evento_participantes
        CHECK (
            qtd_participantes > 0
            AND MOD(qtd_participantes, 2) = 0
        )

) ENGINE = InnoDB;

CREATE TABLE frase (
    id_frase INT AUTO_INCREMENT,
    id_par INT NOT NULL,
    descricao TEXT NOT NULL,
    ordem TINYINT NOT NULL,

    CONSTRAINT pk_frase
        PRIMARY KEY (id_frase),

    CONSTRAINT fk_frase_par
        FOREIGN KEY (id_par)
        REFERENCES par (id_par),

    CONSTRAINT uk_frase_ordem
        UNIQUE (id_par, ordem),

    CONSTRAINT uk_frase_par
        UNIQUE (id_frase, id_par),

    CONSTRAINT chk_frase_ordem
        CHECK (ordem IN (1, 2))

) ENGINE = InnoDB;


CREATE TABLE participante (
    id_participante INT AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,

    CONSTRAINT pk_participante
        PRIMARY KEY (id_participante)

) ENGINE = InnoDB;


CREATE TABLE evento_par (
    id_evento_par INT AUTO_INCREMENT,
    id_evento INT NOT NULL,
    id_par INT NOT NULL,

    CONSTRAINT pk_evento_par
        PRIMARY KEY (id_evento_par),

    CONSTRAINT fk_evento_par_evento
        FOREIGN KEY (id_evento)
        REFERENCES evento (id_evento),

    CONSTRAINT fk_evento_par_par
        FOREIGN KEY (id_par)
        REFERENCES par (id_par),

    CONSTRAINT uk_evento_par
        UNIQUE (id_evento, id_par),

    CONSTRAINT uk_evento_par_completo
        UNIQUE (
            id_evento_par,
            id_evento,
            id_par
        )

) ENGINE = InnoDB;


CREATE TABLE evento_frase (
    id_evento_frase INT AUTO_INCREMENT,
    id_evento INT NOT NULL,
    id_evento_par INT NOT NULL,
    id_par INT NOT NULL,
    id_frase INT NOT NULL,
    texto_frase TEXT NOT NULL,

    CONSTRAINT pk_evento_frase
        PRIMARY KEY (id_evento_frase),

    CONSTRAINT fk_evento_frase_evento
        FOREIGN KEY (id_evento)
        REFERENCES evento (id_evento),

    CONSTRAINT fk_evento_frase_par
        FOREIGN KEY (
            id_evento_par,
            id_evento,
            id_par
        )
        REFERENCES evento_par (
            id_evento_par,
            id_evento,
            id_par
        ),

    CONSTRAINT fk_evento_frase_origem
        FOREIGN KEY (id_frase, id_par)
        REFERENCES frase (id_frase, id_par),

    CONSTRAINT uk_evento_frase
        UNIQUE (id_evento, id_frase),

    CONSTRAINT uk_evento_frase_evento
        UNIQUE (id_evento_frase, id_evento)

) ENGINE = InnoDB;


CREATE TABLE evento_participante (
    id_evento_participante INT AUTO_INCREMENT,
    id_evento INT NOT NULL,
    id_participante INT NOT NULL,
    id_evento_frase INT NULL,

    token_acesso_hash VARCHAR(255)
        CHARACTER SET ascii
        COLLATE ascii_bin NOT NULL,

    data_entrada DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    data_sorteio DATETIME NULL,

    CONSTRAINT pk_evento_participante
        PRIMARY KEY (id_evento_participante),

    CONSTRAINT fk_ep_evento
        FOREIGN KEY (id_evento)
        REFERENCES evento (id_evento),

    CONSTRAINT fk_ep_participante
        FOREIGN KEY (id_participante)
        REFERENCES participante (id_participante),

    CONSTRAINT fk_ep_evento_frase
        FOREIGN KEY (
            id_evento_frase,
            id_evento
        )
        REFERENCES evento_frase (
            id_evento_frase,
            id_evento
        ),

    CONSTRAINT uk_evento_participante
        UNIQUE (id_evento, id_participante),

    CONSTRAINT uk_ep_frase
        UNIQUE (id_evento_frase),

    CONSTRAINT uk_ep_token
        UNIQUE (token_acesso_hash),

    CONSTRAINT chk_ep_sorteio
        CHECK (
            (id_evento_frase IS NULL
                AND data_sorteio IS NULL)
            OR
            (id_evento_frase IS NOT NULL
                AND data_sorteio IS NOT NULL)
        )

) ENGINE = InnoDB;



USE minha_metade;

START TRANSACTION;

