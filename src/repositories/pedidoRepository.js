import { connection } from '../configs/Database.js'

const pedidoRepository = {

    criar: async (pedido, itens) => {
        console.log('pedido: ', pedido.clienteId, pedido.subTotal, pedido.status);
        console.log('itens: ', itens[0]);


        const conn = await connection.getConnection();

        try {
            await conn.beginTransaction();

            // INSERT pedido
            const sqlPed = 'INSERT INTO pedidos(ClienteId, SubTotal, Status) VALUES (?,?,?);'
            const valuesPed = [pedido.clienteId, pedido.subTotal, pedido.status]
            const [rowsPed] = await conn.execute(sqlPed, valuesPed);

            // INSERT itens-pedido
            itens.forEach(async item => {
                const sqlItens = 'INSERT INTO itens_pedidos(PedidoId, ProdutoId, Quantidade, ValorItem) VALUES (?,?,?,?);'
                const valuesItens = [rowsPed.insertId, item.produtoId, item.quantidade, item.valorItem];
                await conn.execute(sqlItens, valuesItens);
            });

            conn.commit();
            return { rowsPed };

        } catch (error) {
            await conn.rollback();
            throw new Error(error);
        }
        finally {
            conn.release();
        }
    },
    criarI: async (pedidoId, item) => {
        const conn = await connection.getConnection();

        try {
            await conn.beginTransaction();

            const [produto] = await conn.execute(
                "SELECT Valor FROM produtos WHERE IdProduto = ?",
                [item.produtoId]
            );

            const valor = produto[0].valorItem;

            const sqlItens = 'INSERT INTO itens_pedidos(PedidoId, ProdutoId, Quantidade, ValorItem) VALUES (?,?,?,?);'
            const valuesItens = [pedidoId, item.insertId, item.produtoId, item.quantidade, item.valorItem];
            await conn.execute(sqlItens, valuesItens);
            await conn.execute(
                `UPDATE pedidos 
             SET SubTotal = SubTotal + ? 
             WHERE Id = ?`,
                [valor * item.quantidade, pedidoId]
            );

            await conn.commit();

            return { pedidoId };

        } catch (error) {
            await conn.rollback();
            throw error;

        } finally {
            conn.release();
        }
    },
    editarI: async (itemId, quantidade) => {
        const conn = await connection.getConnection();

        try {
            await conn.beginTransaction();

            const [itemAtual] = await conn.execute(
                `SELECT PedidoId, ProdutoId, Quantidade, ValorItem 
             FROM itens_pedidos 
             WHERE Id = ?`,
                [itemId]
            );

            if (itemAtual.length === 0) {
                throw new Error("Item não encontrado");
            }

            const item = itemAtual[0];

            const valorAntigo = item.Quantidade * item.ValorItem;
            const valorNovo = quantidade * item.ValorItem;

            await conn.execute(
                `UPDATE itens_pedidos 
             SET Quantidade = ? 
             WHERE Id = ?`,
                [quantidade, itemId]
            );

            const diferenca = valorNovo - valorAntigo;

            await conn.execute(
                `UPDATE pedidos 
             SET SubTotal = SubTotal + ? 
             WHERE Id = ?`,
                [diferenca, item.PedidoId]
            );

            await conn.commit();

            return { pedidoId: item.PedidoId };

        } catch (error) {
            await conn.rollback();
            throw error;

        } finally {
            conn.release();
        }
    },
    deletarI: async (itemId) => {
        const conn = await connection.getConnection();

        try {
            await conn.beginTransaction();

            const [itemAtual] = await conn.execute(
                `SELECT PedidoId, Quantidade, ValorItem 
             FROM itens_pedidos 
             WHERE Id = ?`,
                [itemId]
            );

            if (itemAtual.length === 0) {
                throw new Error("Item não encontrado");
            }

            const item = itemAtual[0];

            const valorTotal = item.Quantidade * item.ValorItem;

            await conn.execute(
                `DELETE FROM itens_pedidos 
             WHERE Id = ?`,
                [itemId]
            );

            await conn.execute(
                `UPDATE pedidos 
             SET SubTotal = SubTotal - ? 
             WHERE Id = ?`,
                [valorTotal, item.PedidoId]
            );

            await conn.commit();

            return { pedidoId: item.PedidoId };

        } catch (error) {
            await conn.rollback();
            throw error;

        } finally {
            conn.release();
        }
    },
    editar: async (pedido, itens) => {
        console.log('pedido: ', pedido.clienteId, pedido.subTotal, pedido.status);
        console.log('itens: ', itens[0]);


        const conn = await connection.getConnection();

        try {
            await conn.beginTransaction();

            const sqlPed = 'UPDATE pedidos SET ClienteId = ?, SubTotal = ?, Status = ? WHERE Id = ?;'
            const valuesPed = [pedido.clienteId, pedido.subTotal, pedido.status, pedido.id]
            const [rowsPed] = await conn.execute(sqlPed, valuesPed);

            itens.forEach(async item => {
                const sqlItens = 'UPDATE itens_pedidos SET PedidoId = ?, ProdutoId = ?, Quantidade = ?, ValorItem = ? WHERE Id = ?;'
                const valuesItens = [item.produtoId, item.quantidade, item.valorItem, item.id];
                await conn.execute(sqlItens, valuesItens);
            });

            conn.commit();
            return { rowsPed };

        } catch (error) {
            await conn.rollback();
            throw new Error(error);
        }
        finally {
            conn.release();
        }
    },
    selecionar: async () => {
        const sql = `
            SELECT p.Id, p.ClienteId, p.Status, 
            i.Id, i.PedidoId, i.ProdutoId, i.Quantidade, i.ValorItem, p.SubTotal
            FROM pedidos AS p
            INNER JOIN itens_pedidos AS i
                ON p.Id = i.PedidoId
        `;
        const [rows] = await connection.execute(sql);
        return rows;
    }
};

export default pedidoRepository;