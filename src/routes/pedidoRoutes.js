import { Router } from "express";
import pedidoController from "../controllers/pedidoController.js";
const pedidoRoutes = Router();

pedidoRoutes.post('/', pedidoController.criar)
pedidoRoutes.put('/:idPedido', pedidoController.editar)
pedidoRoutes.get('/', pedidoController.selecionar)
pedidoRoutes.delete('/:idPedido', pedidoController.deletar)

pedidoRoutes.post('/:idPedido/item', pedidoController.criarItens)
pedidoRoutes.put('/:idPedido/item/:idItemPedido', pedidoController.editarItens)
pedidoRoutes.delete('/:idPedido/item/:idItemPedido', pedidoController.deletarItens)

export default pedidoRoutes;