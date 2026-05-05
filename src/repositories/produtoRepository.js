import { connection } from "../configs/Database.js";

const produtoRepository = {
    criar: async (produto) => {
        const sql = 'INSERT INTO produtos (IdCategoria, NomeProduto, ValorProduto, VinculoImagem) VALUES (?, ?, ?, ?);';
        const values = [produto.idCategoria, produto.nomeP, produto.valor, produto.imagem];
        const [rows] = await connection.execute(sql, values);
        return rows;
    },
    editar: async (produto) => {
        const sql = 'UPDATE produtos SET IdCategoria=?, NomeProduto=?, ValorProduto=? WHERE idProduto=?;';
        const values = [produto.idCategoria, produto.nomeP, produto.valor, produto.idProduto];
        const [rows] = await connection.execute(sql, values);
        return rows;
    },
    deletar: async (idProduto) => {
        const sql = 'DELETE FROM produtos WHERE IdProduto = ?;';
        const values = [idProduto];
        const [rows] = await connection.execute(sql, values);
        return rows;
    },
    selecionar: async () => {
        const sql = 'SELECT * FROM produtos;';
        const [rows] = await connection.execute(sql);
        return rows;
    }
}

export default produtoRepository;