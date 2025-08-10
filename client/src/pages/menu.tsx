import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AppHeader } from "@/components/layout/app-header";
import { BottomNav } from "@/components/navigation/bottom-nav";
import { ProductGrid } from "@/components/products/product-grid";
import { CartModal } from "@/components/cart/cart-modal";
import { CheckoutModal } from "@/components/checkout/checkout-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/hooks/useCart";
import type { Product } from "@shared/schema";

export default function Menu() {
  const [selectedCategory, setSelectedCategory] = useState<"all" | "pizza" | "beverage" | "promotion">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const { cartItems } = useCart();

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const filteredProducts = products.filter(product => {
    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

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
            <p className="text-gray-600">Cargando menú...</p>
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
        {/* Header */}
        <div className="bg-dominos-red text-white p-4">
          <h1 className="text-2xl font-bold mb-2">Menú Completo</h1>
          <p className="text-white/90">Descubre todas nuestras delicias</p>
        </div>

        {/* Search */}
        <section className="p-4">
          <div className="relative">
            <Input
              type="text"
              placeholder="Buscar productos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
            <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
          </div>
        </section>

        {/* Categories */}
        <section className="px-4 pb-4">
          <div className="flex space-x-2 overflow-x-auto pb-2">
            <Button
              variant={selectedCategory === "all" ? "default" : "outline"}
              size="sm"
              className={`rounded-full font-semibold whitespace-nowrap ${
                selectedCategory === "all" 
                  ? "bg-dominos-blue hover:bg-blue-700 text-white" 
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
              onClick={() => setSelectedCategory("all")}
            >
              Todos
            </Button>
            <Button
              variant={selectedCategory === "pizza" ? "default" : "outline"}
              size="sm"
              className={`rounded-full font-semibold whitespace-nowrap ${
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
              size="sm"
              className={`rounded-full font-semibold whitespace-nowrap ${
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
              size="sm"
              className={`rounded-full font-semibold whitespace-nowrap ${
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
        <section className="px-4">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <i className="fas fa-search text-4xl text-gray-400 mb-4"></i>
              <p className="text-gray-600 mb-2">No se encontraron productos</p>
              <p className="text-sm text-gray-500">
                {searchQuery ? "Intenta con otros términos de búsqueda" : "No hay productos en esta categoría"}
              </p>
            </div>
          ) : (
            <ProductGrid products={filteredProducts} showCategory={selectedCategory === "all"} />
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
