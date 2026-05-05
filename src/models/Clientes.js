import { limparNumero } from "../utils/limparNumero.js";
import { validarCPF } from "../utils/validarCpf.js";

export class Clientes {
    #idCliente;
    #nomeCliente;
    #cpf;
    #dataCad;

    constructor(pNomeCliente, pCpf, pIdCliente) {
        this.nomeCliente = pNomeCliente;
        this.cpf = pCpf;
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

    get nomeCliente() {
        return this.#nomeCliente;
    }
    set nomeCliente(value) {
        this.#validarNomeCliente(value);
        this.#nomeCliente = value
    }

    get cpf() {
        return this.#cpf;
    }
    set cpf(value) {
        const valueCorrigido = limparNumero(value)
        this.#validarCpf(valueCorrigido);
        this.#cpf = valueCorrigido
    }

    // Métodos auxiliares
    #validarIdCliente(value) {
        if (value && value <= 0) {
            throw new Error('Verifique o id informado');
        }
    }
    // trim: retira espaços em brancos
    #validarNomeCliente(value) {
        if (!value || value.trim().length < 3 || value.trim().length > 100) {
            throw new Error('O campo nome é obrigatório e deve ter entre 3 e 100 caracteres')
        }
    }
    #validarCpf(value) {
        if (!validarCPF(value)) {
            throw new Error('Digite seu CPF de forma correta!')
        }
    }

    // Criação de objetos utilizando o Design Pattern FACTORY METHOD
    static criarCli(dados) {
        return new Clientes(dados.nomeCliente, dados.cpf, null);
    }
    static alterarCli(dados, idCliente) {
        return new Clientes(dados.nomeCliente, dados.cpf, idCliente);
    }
}