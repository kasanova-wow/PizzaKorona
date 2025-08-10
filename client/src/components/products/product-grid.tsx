import { ProductCard } from "./product-card";
import type { Product } from "@shared/schema";

interface ProductGridProps {
  products: Product[];
  showCategory?: boolean;
  variant?: "grid" | "list";
}

export function ProductGrid({ products, showCategory = false, variant = "list" }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="text-center py-8">
        <i className="fas fa-box-open text-4xl text-gray-400 mb-4"></i>
        <p className="text-gray-600">No hay productos disponibles</p>
      </div>
    );
  }

  if (variant === "grid") {
    return (
      <div className="grid grid-cols-2 gap-4">
        {products.map((product) => (
          <ProductCard 
            key={product.id} 
            product={product} 
            showCategory={showCategory}
            variant="grid"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {products.map((product) => (
        <ProductCard 
          key={product.id} 
          product={product} 
          showCategory={showCategory}
          variant="list"
        />
      ))}
    </div>
  );
}
