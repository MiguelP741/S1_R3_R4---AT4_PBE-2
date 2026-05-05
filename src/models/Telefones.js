import { limparNumero } from "../utils/limparNumero.js";

export class Telefone {
    #idCliente;
    #telefone;
    #idTelefone;

    constructor(pIdTelefone, pTelefone, pIdCliente) {
        this.idTelefone = pIdTelefone;
        this.telefone = pTelefone;
        this.idCliente = pIdCliente;

    }

    // métodos acessores- GETTERS e SETTERS
    get idCliente() {
        return this.#idCliente;
    }
    set idCliente(value) {
        this.#validarIdCliente(value);
        this.#idCliente = value;
    }

    get idTelefone() {
        return this.#idTelefone;
    }
    set idTelefone(value) {
        this.#validarIdTelefone(value);
        this.#idTelefone = value
    }

    get telefone() {
        return this.#telefone;
    }
    set telefone(value) {
    const valueCorrigido = limparNumero(value);
    this.#validarTelefone(valueCorrigido);
    this.#telefone = valueCorrigido;
}

    // Métodos auxiliares
    #validarIdCliente(value) {
        if (value && value <= 0) {
            throw new Error('Verifique o id informado');
        }
    }
    // trim: retira espaços em brancos
    #validarIdTelefone(value) {
        if (value && value <= 0) {
            throw new Error('Verifique o id informado')
        }
    }
    #validarTelefone(value) {
        if (!value || value.trim().length < 10 || value.trim().length > 14 ) {
            throw new Error('Digite seu Telefone de forma correta!')
        }
    }

    // Criação de objetos utilizando o Design Pattern FACTORY METHOD
    static criarT(dados) {
        return new Telefone(dados.idCliente, dados.telefone, null);
    }
    static alterarT(dados, idTelefone) {
        return new Telefone(dados.idCliente, dados.telefone, idTelefone);
    }
}