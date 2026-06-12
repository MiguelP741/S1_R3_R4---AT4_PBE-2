import { connection } from '../configs/Database.js'
import { ItenPedido } from '../models/ItensPedido.js';
import { Pedido } from '../models/Pedido.js';

const pedidoRepository = {
    criar: async (clienteId, itens, statusInicial) => {
        const conn = await connection.getConnection();
        try {
            await conn.beginTransaction();

            const itensdoPedido = [];
            for (const item of itens) {
                // 1. Removido o 'Estoque' do SELECT. Buscando apenas o ValorProduto.
                const [produto] = await conn.execute(
                    'SELECT ValorProduto FROM produtos WHERE IdProduto = ?',
                    [item.idProduto]
                );

                if (produto.length === 0) throw new Error(`Produto ${item.idProduto} não encontrado.`);

                itensdoPedido.push({
                    idProduto: item.idProduto,
                    quantidade: item.quantidade,
                    valorItem: produto[0].ValorProduto
                });
            }

            const subTotalCalculado = ItenPedido.calcularSubTotalItens(itensdoPedido);
            const pedido = Pedido.criar({ valorTotal: subTotalCalculado, statusPedido: statusInicial });

            const sqlPed = 'INSERT INTO pedidos(ClienteId, SubTotal, Status) VALUES (?,?,?);';
            const [rowsPed] = await conn.execute(sqlPed, [clienteId, pedido.valorTotal, pedido.statusPedido]);
            const idPedido = rowsPed.insertId;

            for (const item of itensdoPedido) {
                const sqlItens = 'INSERT INTO itens_pedidos(PedidoId, ProdutoId, Quantidade, ValorItem) VALUES (?,?,?,?);';
                await conn.execute(sqlItens, [idPedido, item.idProduto, item.quantidade, item.valorItem]);
                
                // 2. Removido o UPDATE de Estoque que tinha aqui
            }

            await conn.commit();
            return { idPedido, subTotal: pedido.valorTotal, status: pedido.statusPedido };
        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    },

    criarItens: async (idPedido, itens) => {
        const conn = await connection.getConnection();
        try {
            await conn.beginTransaction();

            const [pedido] = await conn.execute('SELECT SubTotal FROM pedidos WHERE Id = ?', [idPedido]);
            if (pedido.length === 0) throw new Error('Pedido de origem não encontrado.');

            const itensdoPedido = [];
            for (const item of itens) {
                // 3. Removido Estoque e corrigido Preco para ValorProduto
                const [produto] = await conn.execute(
                    'SELECT ValorProduto FROM produtos WHERE IdProduto = ?',
                    [item.idProduto]
                );

                if (produto.length === 0) throw new Error(`Produto ${item.idProduto} não encontrado.`);

                itensdoPedido.push({
                    idProduto: item.idProduto,
                    quantidade: item.quantidade,
                    valorItem: produto[0].ValorProduto
                });
            }

            for (const item of itensdoPedido) {
                await conn.execute(
                    'INSERT INTO itens_pedidos(PedidoId, ProdutoId, Quantidade, ValorItem) VALUES (?,?,?,?);',
                    [idPedido, item.idProduto, item.quantidade, item.valorItem]
                );
                // 4. Removido o UPDATE de Estoque que tinha aqui
            }

            const valorNovosItens = ItenPedido.calcularSubTotalItens(itensdoPedido);
            const novoValorTotalPedido = Number(pedido[0].SubTotal) + valorNovosItens;

            await conn.execute(
                'UPDATE pedidos SET SubTotal = ? WHERE Id = ?',
                [novoValorTotalPedido, idPedido]
            );

            await conn.commit();
            return { idPedido, novoSubTotal: novoValorTotalPedido, itensAdicionados: itensdoPedido };
        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    },

    editarItens: async (idItemPedido, quantidade) => {
        const conn = await connection.getConnection();
        try {
            await conn.beginTransaction();

            const [itemAtual] = await conn.execute(
                `SELECT PedidoId, ProdutoId, Quantidade, ValorItem FROM itens_pedidos WHERE Id = ?;`,
                [idItemPedido]
            );

            if (itemAtual.length === 0) throw new Error("Item não encontrado");

            const item = itemAtual[0];

            // 5. Removida toda a lógica complexa de verificar estoque para editar item.
            // Agora ele apenas recalcula o valor direto.
            const valorAntigo = item.Quantidade * item.ValorItem;
            const valorNovo = quantidade * item.ValorItem;
            const diferencaValor = valorNovo - valorAntigo;

            await conn.execute(
                `UPDATE itens_pedidos SET Quantidade = ? WHERE Id = ?;`,
                [quantidade, idItemPedido]
            );

            await conn.execute(
                `UPDATE pedidos SET SubTotal = SubTotal + ? WHERE Id = ?;`,
                [diferencaValor, item.PedidoId]
            );

            await conn.commit();
            return { idPedido: item.PedidoId, idItemPedido, novaQuantidade: quantidade };
        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    },

    deletarItens: async (idItemPedido) => {
        const conn = await connection.getConnection();
        try {
            await conn.beginTransaction();

            const [itemAtual] = await conn.execute(
                `SELECT PedidoId, ProdutoId, Quantidade, ValorItem FROM itens_pedidos WHERE Id = ?;`,
                [idItemPedido]
            );

            if (itemAtual.length === 0) throw new Error("Item não encontrado");

            const item = itemAtual[0];
            const valorTotalItem = item.Quantidade * item.ValorItem;

            // 6. Removido o UPDATE que devolvia o Estoque para o produto.
            await conn.execute(
                `DELETE FROM itens_pedidos WHERE Id = ?;`,
                [idItemPedido]
            );

            await conn.execute(
                `UPDATE pedidos SET SubTotal = SubTotal - ? WHERE Id = ?;`,
                [valorTotalItem, item.PedidoId]
            );

            await conn.commit();
            return { idPedido: item.PedidoId, message: "Item removido do pedido com sucesso!" };
        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    },

    editar: async (idPedido, statusRecebido) => {
        const conn = await connection.getConnection();
        try {
            const pedidoEditado = Pedido.editar({ valorTotal: 1, statusPedido: statusRecebido, idPedido: idPedido });

            const sql = 'UPDATE pedidos SET Status = ? WHERE Id = ?;';
            const [result] = await conn.execute(sql, [pedidoEditado.statusPedido, pedidoEditado.idPedido]);

            if (result.affectedRows === 0) {
                throw new Error("Pedido não encontrado no banco de dados.");
            }

            return {
                message: "Status do pedido atualizado com sucesso!",
                idPedido: pedidoEditado.idPedido,
                novoStatus: pedidoEditado.statusPedido
            };
        } catch (error) {
            throw error;
        } finally {
            conn.release();
        }
    },

    selecionar: async () => {
        const sql = `
            SELECT 
                i.Id AS IdItemPedido, i.ProdutoId, i.Quantidade, i.ValorItem, 
                p.Id AS IdPedido, p.ClienteId, p.Status, p.DataCad, p.SubTotal
            FROM pedidos AS p
            INNER JOIN itens_pedidos AS i ON p.Id = i.PedidoId
            ORDER BY p.Id ASC, i.Id ASC;
        `;
        const [rows] = await connection.execute(sql);
        return rows;
    }, 

    deletar: async (idPedido) => {
        const conn = await connection.getConnection();
        try {
            await conn.beginTransaction();

            const [pedido] = await conn.execute(
                'SELECT Id FROM pedidos WHERE Id = ?;', 
                [idPedido]
            );
            
            if (pedido.length === 0) throw new Error('Pedido não encontrado.');

            await conn.execute(
                'DELETE FROM itens_pedidos WHERE PedidoId = ?;',
                [idPedido]
            );

            await conn.execute(
                'DELETE FROM pedidos WHERE Id = ?;',
                [idPedido]
            );

            await conn.commit();
            return { 
                idPedidoDeletado: idPedido, 
                message: "Pedido e itens removidos com sucesso!" 
            };
        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    }
};

export default pedidoRepository;