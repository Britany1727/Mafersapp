import { Product } from "@features/products/domain/entities/Product";
import { IProductRepository } from "@features/products/domain/repositories/IProductRepository";
import { supabase } from "@shared/infrastructure/supabase/client";

export class SupabaseProductRepository implements IProductRepository {
  async getProducts(): Promise<Product[]> {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map(this.mapProduct);
  }

  async getProductById(id: string): Promise<Product> {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .single();
    if (error) throw error;
    return this.mapProduct(data);
  }

  async createProduct(
    name: string,
    description: string,
    price: number,
    sellerId: string,
    imageUrl?: string,
  ): Promise<Product> {
    const { data, error } = await supabase
      .from("products")
      .insert({
        name,
        description,
        price,
        seller_id: sellerId,
        image_url: imageUrl ?? null,
      })
      .select("*")
      .single();
    if (error) throw error;
    return this.mapProduct(data);
  }

  async deleteProduct(id: string): Promise<void> {
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) throw error;
  }

  private mapProduct = (raw: any): Product => ({
    id: raw.id,
    name: raw.name,
    description: raw.description,
    price: raw.price,
    imageUrl: raw.image_url,
    sellerId: raw.seller_id,
    sellerName: undefined,
    createdAt: new Date(raw.created_at),
  });
}
