import { Clientes } from "../models/Clientes.js";
import { Enderecos } from "../models/Enderecos.js";
import { Telefone } from "../models/Telefones.js";
import clienteRepository from "../repositories/clienteRepository.js";
import axios from "axios"

const clienteController = {
    criar: async (req, res) => {
        try {
            const { nomeCliente, cpf, telefone, cep, numero, complemento } = req.body;
            const cepRegex = /^[0-9]{8}$/;
            if (!cepRegex.test(cep)) {
                return res.status(400).json({ message: 'Verifique o CEP fornecido'});
            }

            const respApi = await axios.get(`https://viacep.com.br/ws/${cep}/json/`)
            if(respApi.data.erro){
                throw new Error('Erro ao consultar o CEP na API')
            }
            
            const cliente = Clientes.criarCli({ nomeCliente, cpf });
            const telefones = Telefone.criarT({ telefone })
            const endereco = Enderecos.criarE({ cep, numero, complemento, logradouro: respApi.data.logradouro, bairro: respApi.data.bairro, cidade: respApi.data.localidade, uf: respApi.data.uf })

            const result = await clienteRepository.criar(cliente, telefones, endereco);

            res.status(201).json({ result })
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Ocorreu um erro no servidor', errorMessage: error.message });
        }
    },
    editar: async (req, res) => {
        try {
            const id = req.params.idCliente;
            const { nomeCliente, cpf, telefone, cep, numero, complemento } = req.body;
            const cepRegex = /^[0-9]{8}$/;
            if (!cepRegex.test(cep)) {
                return res.status(400).json({ message: 'Verifique o CEP fornecido'});
            }

            const respApi = await axios.get(`https://viacep.com.br/ws/${cep}/json/`)
            if(respApi.data.erro){
                throw new Error('Erro ao consultar o CEP na API')
            }

            const cliente = Clientes.alterarCli({ nomeCliente, cpf }, id);
            const telefones = Telefone.alterarT({ telefone }, id);
            const endereco = Enderecos.alterarE({ cep, numero, complemento, logradouro: respApi.data.logradouro, bairro: respApi.data.bairro, cidade: respApi.data.localidade, uf: respApi.data.uf }, id);

            const result = await clienteRepository.editar(cliente, telefones, endereco);

            res.status(200).json({ result })
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Ocorreu um erro no servidor', errorMessage: error.message });
        }
    },
    deletar: async (req, res) => {
        try {
            const id = req.params.idCliente;
            const result = await clienteRepository.deletar(id);

            res.status(200).json({ result })
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Ocorreu um erro no servidor', errorMessage: error.message });
        }
    },
    selecionar: async (req, res) => {
        try {
            const result = await clienteRepository.selecionar();

            res.status(200).json({ result })
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Ocorreu um erro no servidor', errorMessage: error.message });
        }
    },
}

export default clienteController

async function consultaCep(cep) {
    try {
        const respApi = await axios.get(`http://viacep.com.br/ws/${cep}/json/`)
        if (respApi.data.erro) {
            throw new Error('CEP não encontrado');
        }

        return respApi.data;
    } catch (error) {
        console.error(error)
        throw new Error("Erro ao buscar o CEP", error.message)
    }
}