import { pool } from '../config/jelou-db.config.js';
import CustomersRepository from '../repositories/customers.repository.js';
import CustomersService from '../services/customers.service.js';
import { HttpStatus } from '../utils/http-status.util.js';

const customersRepository = new CustomersRepository(pool);
const customersService = new CustomersService(customersRepository);

export const getCustomerById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const customer = await customersService.getCustomerById(id);
    res.status(HttpStatus.OK).json(customer);
  } catch (error) {
    next(error);
  }
};

export const createCustomer = async (req, res, next) => {
  try {
    const newCustomer = await customersService.createCustomer(req.body);
    res.status(HttpStatus.CREATED).json(newCustomer);
  } catch (error) {
    next(error);
  }
};

export const updateCustomer = async (req, res, next) => {
  try {
    const { id } = req.params;
    const customer = await customersService.updateCustomer(id, req.body);
    res.status(HttpStatus.OK).json(customer);
  } catch (error) {
    next(error);
  }
};

export const deleteCustomer = async (req, res, next) => {
    try {
      const { id } = req.params;
      const deleted = await customersService.deleteCustomer(id);
      if (deleted) {
        res.status(HttpStatus.OK).json({ message: 'Customer deleted successfully.' });
      } else {
        res.status(HttpStatus.NOT_FOUND).json({ message: 'Customer not found.' });
      }
    } catch (error) {
      next(error);
    }
};

export const searchCustomers = async (req, res, next) => {
  try {
    const { search, cursor, limit } = req.query;
    const result = await customersService.search({
      search, cursor, limit: parseInt(limit),
    });

    res.status(HttpStatus.OK).json(result);
  } catch (error) {
    next(error);
  }
};
