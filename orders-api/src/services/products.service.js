import { NotFoundException } from '../utils/errors.util.js';

export default class ProductsService {
  constructor(productsRepository) {
    this.productsRepository = productsRepository;
  }

  async getProductById(id) {
    const product = await this.productsRepository.findById(id);
    if (!product) throw new NotFoundException('Product not found.');
    return product;
  }

  async search(params) {
    return this.productsRepository.search(params);
  }

  async create(product) {
    return this.productsRepository.create(product);
  }

  async update(id, product) {
    const updated = await this.productsRepository.update(id, product);
    if (!updated) throw new NotFoundException('Product not found.');
    return { message: 'Product updated successfully.' };
  }
}
