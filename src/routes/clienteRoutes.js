import { Router } from "express";
import clienteController from "../controllers/clienteController.js";

const clienteRoutes = Router();

clienteRoutes.post('/', clienteController.criar)
clienteRoutes.put('/:idCliente', clienteController.editar)
clienteRoutes.delete('/:idCliente', clienteController.deletar)
clienteRoutes.get('/', clienteController.selecionar)

export default clienteRoutes