import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { AppHeader } from "@/components/layout/app-header";
import { BottomNav } from "@/components/navigation/bottom-nav";
import { ProductGrid } from "@/components/products/product-grid";
import { CartModal } from "@/components/cart/cart-modal";
import { CheckoutModal } from "@/components/checkout/checkout-modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/hooks/useCart";
import type { Product } from "@shared/schema";

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState<"pizza" | "beverage" | "promotion">("pizza");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const { cartItems } = useCart();

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const filteredProducts = products.filter(product => 
    product.category === selectedCategory && product.available
  );

  const cartItemCount = cartItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  const openCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  if (isLoading) {
    return (
      <div className="max-w-sm mx-auto bg-white min-h-screen">
        <AppHeader cartItemCount={0} onCartClick={() => {}} onProfileClick={() => {}} />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <i className="fas fa-spinner fa-spin text-3xl text-dominos-red mb-4"></i>
            <p className="text-gray-600">Cargando productos...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto bg-white min-h-screen relative">
      <AppHeader 
        cartItemCount={cartItemCount}
        onCartClick={() => setIsCartOpen(true)}
        onProfileClick={() => window.location.href = "/profile"}
      />

      <main className="pb-20">
        {/* Hero Section */}
        <section className="relative">
          <div className="relative h-48 overflow-hidden">
            <img 
              src="https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400" 
              alt="Pizza promocional" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
              <div className="text-center text-white">
                <h2 className="text-2xl font-bold mb-2">¡Oferta Especial!</h2>
                <p className="text-lg">2 Pizzas Medianas por $800 CUP</p>
                <Button className="mt-3 bg-dominos-red hover:bg-red-700 px-6 py-2 rounded-full font-semibold">
                  Ordenar Ahora
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="p-4">
          <div className="flex space-x-4 overflow-x-auto pb-2">
            <Button
              variant={selectedCategory === "pizza" ? "default" : "outline"}
              className={`px-6 py-2 rounded-full font-semibold whitespace-nowrap ${
                selectedCategory === "pizza" 
                  ? "bg-dominos-blue hover:bg-blue-700 text-white" 
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
              onClick={() => setSelectedCategory("pizza")}
            >
              <i className="fas fa-pizza-slice mr-2"></i>Pizzas
            </Button>
            <Button
              variant={selectedCategory === "beverage" ? "default" : "outline"}
              className={`px-6 py-2 rounded-full font-semibold whitespace-nowrap ${
                selectedCategory === "beverage" 
                  ? "bg-dominos-blue hover:bg-blue-700 text-white" 
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
              onClick={() => setSelectedCategory("beverage")}
            >
              <i className="fas fa-glass mr-2"></i>Bebidas
            </Button>
            <Button
              variant={selectedCategory === "promotion" ? "default" : "outline"}
              className={`px-6 py-2 rounded-full font-semibold whitespace-nowrap ${
                selectedCategory === "promotion" 
                  ? "bg-dominos-blue hover:bg-blue-700 text-white" 
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
              onClick={() => setSelectedCategory("promotion")}
            >
              <i className="fas fa-star mr-2"></i>Promociones
            </Button>
          </div>
        </section>

        {/* Products */}
        <section className="p-4">
          <h3 className="text-xl font-bold mb-4 text-gray-800">
            {selectedCategory === "pizza" && "Nuestras Pizzas"}
            {selectedCategory === "beverage" && "Bebidas"}
            {selectedCategory === "promotion" && "Promociones"}
          </h3>
          
          {filteredProducts.length === 0 ? (
            <div className="text-center py-8">
              <i className="fas fa-box-open text-4xl text-gray-400 mb-4"></i>
              <p className="text-gray-600">No hay productos disponibles en esta categoría</p>
            </div>
          ) : (
            <ProductGrid products={filteredProducts} />
          )}
        </section>
      </main>

      <BottomNav />

      <CartModal 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onCheckout={openCheckout}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
      />
    </div>
  );
}
