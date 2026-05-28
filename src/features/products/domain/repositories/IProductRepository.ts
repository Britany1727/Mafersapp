import { Product } from '../entities/Product';

export interface IProductRepository {
  getProducts(): Promise<Product[]>;
  getProductById(id: string): Promise<Product>;
  createProduct(name: string, description: string, price: number, sellerId: string, imageUrl?: string): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
}