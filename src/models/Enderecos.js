import { limparNumero } from "../utils/limparNumero.js";

export class Enderecos {
    #idCliente;
    #idEndereco;
    #cep;
    #numero;
    #complemento;
    #logradouro;
    #bairro;
    #cidade;
    #uf;

    constructor(pIdEndereco, pCep, pNumero, pComplemento, pLogradouro, pBairro, pCidade, pUf, pIdCliente) {
        this.idEndereco = pIdEndereco;
        this.cep = pCep;
        this.numero = pNumero;
        this.complemento = pComplemento;
        this.logradouro = pLogradouro;
        this.bairro = pBairro;
        this.cidade = pCidade;
        this.uf = pUf;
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

    get idEndereco() {
        return this.#idEndereco;
    }
    set idEndereco(value) {
        this.#validarIdEndereco(value);
        this.#idEndereco = value
    }

    get cep() {
        return this.#cep;
    }
    set cep(value) {
        const valueCorrigido = limparNumero(value);
        this.#validarCep(valueCorrigido);
        this.#cep = valueCorrigido
    }

    get numero() {
        return this.#numero;
    }
    set numero(value) {
        const valueCorrigido = limparNumero(value);
        this.#validarNumero(valueCorrigido);
        this.#numero = valueCorrigido
    }

    get complemento() {
        return this.#complemento;
    }
    set complemento(value) {
        this.#validarComplemento(value);
        this.#complemento = value
    }

    get logradouro() {
        return this.#logradouro;
    }
    set logradouro(value) {
        this.#validarLogradouro(value);
        this.#logradouro = value
    }

    get bairro() {
        return this.#bairro;
    }
    set bairro(value) {
        this.#validarBairro(value);
        this.#bairro = value
    }

    get cidade() {
        return this.#cidade;
    }
    set cidade(value) {
        this.#validarCidade(value);
        this.#cidade = value
    }

    get uf() {
        return this.#uf;
    }
    set uf(value) {
        this.#validarUf(value);
        this.#uf = value
    }

    // Métodos auxiliares
    #validarIdCliente(value) {
        if (value && value <= 0) {
            throw new Error('Verifique o id informado');
        }
    }
    // trim: retira espaços em brancos
    #validarIdEndereco(value) {
        if (value && value <= 0) {
            throw new Error('Verifique o id informado')
        }
    }
    #validarCep(value) {
        if (!value || isNaN(Number(value)) || Number(value) <= 0) {
            throw new Error('Digite seu CEP de forma correta!')
        }
    }
    #validarNumero(value) {
        if (value === undefined || isNaN(Number(value)) || value === null || Number(value) <= 0) {
            throw new Error('Digite o número de forma correta!')
        }
    }
    #validarComplemento(value) {
        if (value && (value.trim().length < 5 || value.trim().length > 255)) {
            throw new Error('Escreva o complemento de forma correta! (min: 5 dígitos)')
        }
    }
    #validarLogradouro(value) {
        if (!value || value.trim().length < 5 || value.trim().length > 255) {
            throw new Error('O campo logradouro é obrigatório!')
        }
    }
    #validarBairro(value) {
        if (value && (value.trim().length < 5 || value.trim().length > 255)) {
            throw new Error('Escreva o bairro de forma correta! (min: 5 dígitos)')
        }
    }
    #validarCidade(value) {
        if (!value || value.trim().length < 3 || value.trim().length > 100) {
            throw new Error('O campo cidade é obrigatório!')
        }
    }
    #validarUf(value) {
        if (!value || value.trim().length <= 1 || value.trim().length > 2) {
            throw new Error('O campo UF é obrigatório, e deve conter 2 dígitos apenas!')
        }
    }

    // Criação de objetos utilizando o Design Pattern FACTORY METHOD
    static criarE(dados) {
        return new Enderecos(dados.idCliente, dados.cep, dados.numero, dados.complemento, dados.logradouro, dados.bairro, dados.cidade, dados.uf, null);
    }
    static alterarE(dados, idEndereco) {
        return new Enderecos(dados.idCliente, dados.cep, dados.numero, dados.complemento, dados.logradouro, dados.bairro, dados.cidade, dados.uf, idEndereco);
    }
}