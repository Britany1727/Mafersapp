import { Product } from '@features/products/domain/entities/Product';
import { IProductRepository } from '@features/products/domain/repositories/IProductRepository';

export class CreateProductUseCase {
  constructor(private readonly productRepo: IProductRepository) {}

  async execute(name: string, description: string, price: number, sellerId: string, imageUrl?: string): Promise<Product> {
    if (!name.trim()) throw new Error('El nombre es requerido');
    if (price <= 0) throw new Error('El precio debe ser mayor a 0');
    return this.productRepo.createProduct(name.trim(), description.trim(), price, sellerId, imageUrl);
  }
}
