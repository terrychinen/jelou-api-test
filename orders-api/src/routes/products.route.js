import { Router } from 'express';
import { getById, search, create, update } from '../controllers/products.controller.js';
import { validateSchema } from '../utils/validate-schema.util.js';
import { createProductSchema, getProductSchema, updateProductSchema } from '../schemas/products.schema.js';

const productsRouter = Router();

productsRouter.get('/:id', validateSchema(getProductSchema), getById);
productsRouter.get('/', search);
productsRouter.post('/', validateSchema(createProductSchema), create);
productsRouter.patch('/:id', validateSchema(updateProductSchema), update);

export default productsRouter;
