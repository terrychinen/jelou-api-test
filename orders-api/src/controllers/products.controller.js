import { pool } from '../config/jelou-db.config.js';
import ProductsRepository from '../repositories/products.repository.js';
import ProductsService from '../services/products.service.js';
import { HttpStatus } from '../utils/http-status.util.js';

const productsRepository = new ProductsRepository(pool);
const productsService = new ProductsService(productsRepository);

export const getById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const product = await productsService.getProductById(id);
        res.status(HttpStatus.OK).json(product);
    } catch (error) {
        next(error);
    }
};

export const search = async (req, res, next) => {
    try {
        const { search, cursor, limit } = req.query;
        const result = await productsService.searchProducts({
          search, cursor, limit: parseInt(limit),
        });

        res.status(HttpStatus.OK).json(result);
    } catch (error) {
        next(error);
    }
};

export const create = async (req, res, next) => {
    try {
        const product = await productsService.create(req.body);
        res.status(HttpStatus.CREATED).json(product);
    } catch (error) {
        next(error);
    }
};

export const update = async (req, res, next) => {
    try {
        const { id } = req.params;
        const result = await productsService.update(id, req.body);
        res.status(HttpStatus.OK).json(result);
    } catch (error) {
        next(error);
    }
};

