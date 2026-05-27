import { Product } from '@features/products/domain/entities/Product';
import { IProductRepository } from '@features/products/domain/repositories/IProductRepository';

export class GetProductsUseCase {
  constructor(private readonly productRepo: IProductRepository) {}

  async execute(): Promise<Product[]> {
    return this.productRepo.getProducts();
  }
}