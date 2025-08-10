import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/hooks/useCart";
import { useToast } from "@/hooks/use-toast";
import type { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
  showCategory?: boolean;
  variant?: "grid" | "list";
}

export function ProductCard({ product, showCategory = false, variant = "list" }: ProductCardProps) {
  const [isAdding, setIsAdding] = useState(false);
  const { addToCart } = useCart();
  const { toast } = useToast();

  const handleAddToCart = async () => {
    if (!product.available) return;
    
    setIsAdding(true);
    try {
      await addToCart(product.id, 1);
      toast({
        title: "Producto agregado",
        description: `${product.name} se agregó al carrito`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo agregar el producto al carrito",
        variant: "destructive",
      });
    } finally {
      setIsAdding(false);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'pizza': return 'fas fa-pizza-slice';
      case 'beverage': return 'fas fa-glass';
      case 'promotion': return 'fas fa-star';
      default: return 'fas fa-utensils';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'pizza': return 'bg-dominos-red/10 text-dominos-red';
      case 'beverage': return 'bg-dominos-blue/10 text-dominos-blue';
      case 'promotion': return 'bg-accent-orange/10 text-accent-orange';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  if (variant === "grid") {
    return (
      <div className="bg-white rounded-lg shadow-md overflow-hidden border">
        <div className="relative">
          <img 
            src={product.imageUrl || "https://images.unsplash.com/photo-1513104890138-7c749659a591?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"} 
            alt={product.name}
            className="w-full h-24 object-cover"
          />
          {showCategory && (
            <Badge className={`absolute top-2 left-2 text-xs ${getCategoryColor(product.category)}`}>
              <i className={`${getCategoryIcon(product.category)} mr-1`}></i>
              {product.category === 'pizza' ? 'Pizza' : 
               product.category === 'beverage' ? 'Bebida' : 'Promoción'}
            </Badge>
          )}
          <div className={`absolute top-2 right-2 text-white text-xs px-2 py-1 rounded-full ${
            product.available ? 'bg-green-500' : 'bg-red-500'
          }`}>
            {product.available ? 'Disponible' : 'Agotado'}
          </div>
        </div>
        
        <div className="p-3">
          <h5 className="font-semibold text-sm text-gray-800 mb-1">{product.name}</h5>
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-dominos-red">
              ${parseFloat(product.price).toFixed(0)} CUP
            </span>
            <Button
              size="sm"
              onClick={handleAddToCart}
              disabled={!product.available || isAdding}
              className={`px-2 py-1 rounded text-xs ${
                product.available 
                  ? 'bg-dominos-blue hover:bg-blue-700 text-white' 
                  : 'bg-gray-400 text-white cursor-not-allowed'
              }`}
            >
              {isAdding ? (
                <i className="fas fa-spinner fa-spin"></i>
              ) : product.available ? (
                <i className="fas fa-plus"></i>
              ) : (
                <i className="fas fa-times"></i>
              )}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-md overflow-hidden border ${
      !product.available ? 'opacity-75' : ''
    }`}>
      <div className="relative">
        <img 
          src={product.imageUrl || "https://images.unsplash.com/photo-1513104890138-7c749659a591?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300"} 
          alt={product.name}
          className="w-full h-32 object-cover"
        />
        {showCategory && (
          <Badge className={`absolute top-2 left-2 text-xs ${getCategoryColor(product.category)}`}>
            <i className={`${getCategoryIcon(product.category)} mr-1`}></i>
            {product.category === 'pizza' ? 'Pizza' : 
             product.category === 'beverage' ? 'Bebida' : 'Promoción'}
          </Badge>
        )}
        <div className={`absolute top-2 right-2 text-white text-xs px-2 py-1 rounded-full ${
          product.available ? 'bg-green-500' : 'bg-red-500'
        }`}>
          {product.available ? 'Disponible' : 'Agotado'}
        </div>
      </div>
      
      <div className="p-4">
        <h4 className="font-bold text-gray-800 mb-1">{product.name}</h4>
        {product.description && (
          <p className="text-sm text-gray-600 mb-2 line-clamp-2">{product.description}</p>
        )}
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-dominos-red">
            ${parseFloat(product.price).toFixed(0)} CUP
          </span>
          <Button
            onClick={handleAddToCart}
            disabled={!product.available || isAdding}
            className={`px-4 py-2 rounded-lg font-semibold ${
              product.available 
                ? 'bg-dominos-red hover:bg-red-700 text-white' 
                : 'bg-gray-400 text-white cursor-not-allowed'
            }`}
          >
            {isAdding ? (
              <i className="fas fa-spinner fa-spin mr-1"></i>
            ) : product.available ? (
              <i className="fas fa-plus mr-1"></i>
            ) : (
              <i className="fas fa-times mr-1"></i>
            )}
            {isAdding ? 'Agregando...' : product.available ? 'Agregar' : 'Agotado'}
          </Button>
        </div>
      </div>
    </div>
  );
}
