import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/hooks/useCart";

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

export function CartModal({ isOpen, onClose, onCheckout }: CartModalProps) {
  const { cartItems, updateQuantity, removeFromCart, getCartTotal } = useCart();

  if (!isOpen) return null;

  const subtotal = getCartTotal();
  const deliveryFee = 100;
  const total = subtotal + deliveryFee;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50">
      <div className="bg-white h-full w-full max-w-sm mx-auto relative">
        <div className="p-4 border-b flex items-center justify-between">
          <h3 className="text-lg font-bold">Mi Carrito</h3>
          <button onClick={onClose} className="text-gray-500">
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>
        
        <div className="p-4 flex-1 overflow-y-auto" style={{ height: 'calc(100vh - 200px)' }}>
          {cartItems?.length === 0 ? (
            <div className="text-center py-12">
              <i className="fas fa-shopping-cart text-4xl text-gray-400 mb-4"></i>
              <h4 className="text-lg font-semibold text-gray-800 mb-2">
                Tu carrito está vacío
              </h4>
              <p className="text-gray-600 mb-6">
                Agrega productos para continuar
              </p>
              <Button onClick={onClose} className="bg-dominos-red hover:bg-red-700 text-white">
                <i className="fas fa-pizza-slice mr-2"></i>
                Explorar Menú
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {cartItems?.map((item) => (
                <div key={item.id} className="flex items-center space-x-3 bg-gray-50 p-3 rounded-lg">
                  <img
                    src={item.product.imageUrl || "https://images.unsplash.com/photo-1513104890138-7c749659a591?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"}
                    alt={item.product.name}
                    className="w-16 h-16 object-cover rounded"
                  />
                  <div className="flex-1">
                    <h5 className="font-semibold">{item.product.name}</h5>
                    <p className="text-sm text-gray-600">
                      ${parseFloat(item.product.price).toFixed(0)} CUP
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="bg-gray-200 w-6 h-6 rounded-full flex items-center justify-center"
                        disabled={item.quantity <= 1}
                      >
                        <i className="fas fa-minus text-xs"></i>
                      </button>
                      <span className="text-sm font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="bg-dominos-red text-white w-6 h-6 rounded-full flex items-center justify-center"
                      >
                        <i className="fas fa-plus text-xs"></i>
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-red-500"
                  >
                    <i className="fas fa-trash"></i>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {cartItems?.length > 0 && (
          <div className="p-4 border-t bg-white">
            <div className="space-y-2 mb-4">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>${subtotal.toFixed(0)} CUP</span>
              </div>
              <div className="flex justify-between">
                <span>Repartidor:</span>
                <span>${deliveryFee.toFixed(0)} CUP</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>Total:</span>
                <span className="text-dominos-red">${total.toFixed(0)} CUP</span>
              </div>
            </div>
            
            <Button
              onClick={onCheckout}
              className="w-full bg-dominos-red hover:bg-red-700 text-white py-3 font-semibold"
            >
              Proceder al Pago
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
