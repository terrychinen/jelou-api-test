import { NotFoundException } from '../utils/errors.util.js';

export default class CustomersService {
  constructor(customersRepository) {
    this.customersRepository = customersRepository;
  }

  async getCustomerById (id) {
    const customer = await this.customersRepository.findById(id);
    if (!customer) throw new NotFoundException('Customer not found');
    return customer;
  }

  async createCustomer(customerData) {
    return this.customersRepository.create(customerData);
  }

  async updateCustomer(id, customerData) {
    return this.customersRepository.update(id, customerData);
  }

  async deleteCustomer(id) {
    const customer = await this.customersRepository.findById(id);
    if (!customer) {
      throw new NotFoundException('Customer not found.');
    }

    return this.customersRepository.deleteCustomer(id);
  }

  async search(params) {
    return this.customersRepository.search(params);
  }
}
