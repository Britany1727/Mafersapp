import { IProductRepository } from "@features/products/domain/repositories/IProductRepository";

export class DeleteProductUseCase {
  constructor(private readonly productRepo: IProductRepository) {}

  async execute(id: string): Promise<void> {
    if (!id.trim()) throw new Error("ID de producto requerido");
    await this.productRepo.deleteProduct(id);
  }
}
