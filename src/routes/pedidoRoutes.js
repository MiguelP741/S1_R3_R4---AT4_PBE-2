import { Router } from "express";
import pedidoController from "../controllers/pedidoController.js";
const pedidoRoutes = Router();

pedidoRoutes.post('/', pedidoController.criar)
pedidoRoutes.put('/:ProdutoId', pedidoController.editar)
pedidoRoutes.get('/', pedidoController.selecionar)
pedidoRoutes.post('/:pedidoId/item', pedidoController.criarI)
pedidoRoutes.put('/item/:itemId', pedidoController.editarI)
pedidoRoutes.delete('/item/:itemId', pedidoController.deletarI)


export default pedidoRoutes;