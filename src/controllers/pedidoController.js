import { Pedido } from "../models/Pedido.js";
import { ItenPedido } from "../models/ItensPedido.js";
import { statusPed } from "../enums/statusPedido.js";
import pedidoRepository from "../repositories/pedidoRepository.js";

const pedidoController = {
    criar: async (req, res) => {
        try {
            const { clienteId, itens } = req.body;

            const ItensPedido = itens.map(item =>
                ItenPedido.criar({
                    produtoId: item.produtoId,
                    quantidade: item.quantidade,
                    valorItem: item.valorItem
                })
            );
            const subTotal = ItenPedido.calcularSubTotalItens(ItensPedido)
            const pedido = Pedido.criar({ clienteId, subTotal, status: statusPed.ABERTO })

            const result = await pedidoRepository.criar(pedido, ItensPedido);

            res.status(201).json({ result })
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Ocorreu um erro no servidor', errorMessage: error.message });
        }
    },
    criarI: async (req, res) => {
        try {
            const { pedidoId } = req.params;
            const { produtoId, quantidade } = req.body;

            const item = ItenPedido.criar({
                pedidoId,
                produtoId,
                quantidade
            });

            const result = await pedidoRepository.adicionarItem(pedidoId, item);

            res.status(201).json({ result });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Erro ao adicionar item',
                errorMessage: error.message
            });
        }
    },
    editarI: async (req, res) => {
        try {
            const { itemId } = req.params;
            const { quantidade } = req.body;

            const result = await pedidoRepository.editarItem(itemId, quantidade);

            res.status(200).json({ result });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Erro ao editar item',
                errorMessage: error.message
            });
        }
    },
    deletarI: async (req, res) => {
        try {
            const { itemId } = req.params;

            const result = await pedidoRepository.removerItem(itemId);

            res.status(200).json({ result });

        } catch (error) {
            console.error(error);
            res.status(500).json({
                message: 'Erro ao remover item',
                errorMessage: error.message
            });
        }
    },
    editar: async (req, res) => {
        try {
            const { clienteId, itens } = req.body;

            const ItensPedido = itens.map(item =>
                ItenPedido.editar({
                    pedidoId: item.pedidoId,
                    produtoId: item.produtoId,
                    quantidade: item.quantidade,
                    valorItem: item.valorItem,
                    id: item.id
                })
            );
            const subTotal = ItenPedido.calcularSubTotalItens(ItensPedido)
            const pedido = Pedido.editar({ clienteId, subTotal, status: statusPed.ABERTO, id })

            const result = await pedidoRepository.editar(pedido, ItensPedido);

            res.status(201).json({ result })
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Ocorreu um erro no servidor', errorMessage: error.message });
        }
    },
    selecionar: async (req, res) => {
        try {
            const result = await pedidoRepository.selecionar();

            res.status(200).json({ result })
        } catch (error) {
            console.error(error);
            res.status(500).json({ MessageChanel: 'Ocorreu um erro no servidor', errorMessage: error.message });

        }
    },
}

export default pedidoController