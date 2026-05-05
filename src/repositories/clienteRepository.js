import { connection } from "../configs/Database.js";

const clienteRepository = {
    criar: async (cliente, telefones, endereco) => {
        const conn = await connection.getConnection();
        try {
            await conn.beginTransaction();
            const sqlCli = 'INSERT INTO clientes (NomeCliente, Cpf) VALUES (?, ?)';
            const valuesCli = [cliente.nomeCliente, cliente.cpf];
            const [rowsCli] = await conn.execute(sqlCli, valuesCli);

            const sqlTel = `INSERT INTO telefones (IdCliente, Telefone) VALUES (?, ?)`;
            const valuesTel = [rowsCli.insertId, telefones.telefone];
            const [rowsTel] = await conn.execute(sqlTel, valuesTel);

            const sqlEnd = `INSERT INTO enderecos 
            (IdCliente, Cep, Numero, Complemento, Logradouro, Bairro, Cidade, Uf) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
            const valuesEnd = [rowsCli.insertId, endereco.cep, endereco.numero, endereco.complemento, endereco.logradouro, endereco.bairro, endereco.cidade, endereco.uf];
            const [rowsEnd] = await conn.execute(sqlEnd, valuesEnd);

            conn.commit()
            return { rowsCli, rowsTel, rowsEnd };

        } catch (error) {
            conn.rollback();
            throw error;
        }
        finally {
            conn.release();
        }
    },

    editar: async (cliente, telefones, endereco) => {
        const conn = await connection.getConnection();
        try {

            await conn.beginTransaction();
            const sqlCli = `UPDATE clientes SET NomeCliente=?, Cpf=? WHERE IdCliente = ?;`;
            const valuesCli = [cliente.nomeCliente, cliente.cpf, cliente.idCliente];
            const [rowsCli] = await conn.execute(sqlCli, valuesCli);

            const sqlTel = `UPDATE telefones SET IdCliente=?, Telefone=? WHERE IdCliente = ?;`;
            const valuesTel = [cliente.idCliente, telefones.telefone, telefones.idCliente];
            const [rowsTel] = await conn.execute(sqlTel, valuesTel);

            const sqlEnd = `UPDATE enderecos SET IdCliente=?, Cep=?, Numero=?, Complemento=?, Logradouro=?, Bairro=?, Cidade=?, Uf=? WHERE IdCliente = ?;`;
            const valuesEnd = [cliente.idCliente, endereco.cep, endereco.numero, endereco.complemento, endereco.logradouro, endereco.bairro, endereco.cidade, endereco.uf, endereco.idCliente];
            const [rowsEnd] = await conn.execute(sqlEnd, valuesEnd);

            conn.commit()
            return { rowsCli, rowsTel, rowsEnd };

        } catch (error) {
            conn.rollback();
            throw error;
        }
        finally {
            conn.release();
        }
    },
    deletar: async (idCliente) => {
        const conn = await connection.getConnection();
        try {
            await conn.beginTransaction();

            const sqlTel = 'DELETE FROM telefones WHERE IdCliente = ?;';
            const valuesTel = [idCliente];
            const [rowsTel] = await conn.execute(sqlTel, valuesTel);

            const sqlEnd = 'DELETE FROM enderecos WHERE IdCliente = ?;';
            const valuesEnd = [idCliente];
            const [rowsEnd] = await conn.execute(sqlEnd, valuesEnd);

            const sqlCli = 'DELETE FROM clientes WHERE IdCliente = ?;';
            const valuesCli = [idCliente];
            const [rowsCli] = await conn.execute(sqlCli, valuesCli);

            conn.commit()
            return { rowsCli, rowsTel, rowsEnd };
        } catch (error) {
            conn.rollback();
            throw error;
        }
        finally {
            conn.release();
        }
    },
    selecionar: async () => {
        const sql = `
            SELECT c.IdCliente, c.NomeCliente, c.Cpf, c.DataCad, 
            t.Telefone,
            e.Cep, e.Numero, e.Complemento, e.Logradouro, e.Bairro, e.Cidade, e.Uf
            FROM clientes AS c
            INNER JOIN enderecos AS e
                ON c.IdCliente = e.IdCliente
            INNER JOIN telefones AS t
                ON c.IdCliente = t.IdCliente
        `;
        const [rows] = await connection.execute(sql);
        return rows;
    },

    // SELECT c.NomeCliente, c.Cpf, e.Cidade, t.NumeroTelefone
    // FROM clientes AS c
    // INNER JOIN enderecos AS e
    //      ON c.IdCliente = e.IdCliente
    // INNER JOIN telefones AS t
    //      ON c.IdCliente = t.IdCliente
}

export default clienteRepository;