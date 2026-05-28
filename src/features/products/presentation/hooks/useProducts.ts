import { GetProductsUseCase } from '@features/products/application/usecases/GetProductsUseCase';
import { SupabaseProductRepository } from '@features/products/infrastructure/repositories/SupabaseProductRepository';
import { useQuery } from '@tanstack/react-query';

const productRepo     = new SupabaseProductRepository();
const getProductsCase = new GetProductsUseCase(productRepo);

export function useProducts() {
  const { data: products = [], isLoading, error } = useQuery({
    queryKey: ['products'],
    queryFn:  () => getProductsCase.execute(),
    staleTime: 1000 * 60 * 5,
  });
  return { products, isLoading, error };
}