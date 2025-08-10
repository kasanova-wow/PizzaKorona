import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/hooks/useCart";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CheckoutModal({ isOpen, onClose }: CheckoutModalProps) {
  const { cartItems, getCartTotal, clearCart } = useCart();
  const { getCurrentLocation, isLoading: locationLoading } = useGeolocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [paymentMethod, setPaymentMethod] = useState<'transfer' | 'cash'>('cash');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(null);

  const subtotal = getCartTotal();
  const deliveryFee = 100;
  const paymentFee = paymentMethod === 'transfer' ? subtotal * 0.1 : 0;
  const total = subtotal + deliveryFee + paymentFee;

  const createOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      await apiRequest("POST", "/api/orders", orderData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "¡Pedido confirmado!",
        description: "Te enviaremos actualizaciones por mensaje",
      });
      clearCart();
      onClose();
      // Redirect to orders page
      window.location.href = "/orders";
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Sesión expirada",
          description: "Redirigiendo al login...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "No se pudo crear el pedido. Intenta de nuevo.",
        variant: "destructive",
      });
    },
  });

  const handleUseCurrentLocation = async () => {
    try {
      const position = await getCurrentLocation();
      setCoordinates({
        lat: position.coords.latitude,
        lng: position.coords.longitude
      });
      
      // Use reverse geocoding API or set a generic address
      setDeliveryAddress(`Ubicación actual: ${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`);
      
      toast({
        title: "Ubicación obtenida",
        description: "Se usará tu ubicación actual para la entrega",
      });
    } catch (error) {
      toast({
        title: "Error de ubicación",
        description: "No se pudo obtener tu ubicación. Ingresa la dirección manualmente.",
        variant: "destructive",
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!deliveryAddress.trim()) {
      toast({
        title: "Dirección requerida",
        description: "Por favor ingresa una dirección de entrega",
        variant: "destructive",
      });
      return;
    }

    if (!customerPhone.trim()) {
      toast({
        title: "Teléfono requerido",
        description: "Por favor ingresa tu número de teléfono",
        variant: "destructive",
      });
      return;
    }

    const orderData = {
      paymentMethod,
      deliveryAddress: deliveryAddress.trim(),
      customerPhone: customerPhone.trim(),
      specialInstructions: specialInstructions.trim(),
      latitude: coordinates?.lat?.toString(),
      longitude: coordinates?.lng?.toString(),
    };

    const orderItems = cartItems?.map(item => ({
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: item.product.price,
      totalPrice: (parseFloat(item.product.price) * item.quantity).toString(),
    })) || [];

    createOrderMutation.mutate({ orderData, orderItems });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50">
      <div className="bg-white h-full w-full max-w-sm mx-auto relative overflow-y-auto">
        <div className="p-4 border-b flex items-center justify-between sticky top-0 bg-white z-10">
          <h3 className="text-lg font-bold">Finalizar Pedido</h3>
          <button onClick={onClose} className="text-gray-500">
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4 space-y-6">
          {/* Delivery Address Section */}
          <div>
            <h4 className="font-semibold mb-3">Dirección de Entrega</h4>
            <div className="space-y-3">
              <Button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={locationLoading}
                className="w-full bg-dominos-blue hover:bg-blue-700 text-white py-3 font-semibold"
              >
                {locationLoading ? (
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                ) : (
                  <i className="fas fa-map-marker-alt mr-2"></i>
                )}
                Usar Ubicación Actual
              </Button>
              
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Ingresa tu dirección manualmente"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="pr-10"
                  required
                />
                <i className="fas fa-search absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              </div>
            </div>
          </div>

          {/* Payment Method Section */}
          <div>
            <h4 className="font-semibold mb-3">Método de Pago</h4>
            <div className="space-y-3">
              <label className={`flex items-center space-x-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                paymentMethod === 'transfer' 
                  ? 'border-dominos-red bg-red-50' 
                  : 'border-gray-300 hover:bg-gray-50'
              }`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="transfer"
                  checked={paymentMethod === 'transfer'}
                  onChange={(e) => setPaymentMethod(e.target.value as 'transfer')}
                  className="text-dominos-red"
                />
                <div className="flex-1">
                  <div className="font-semibold">Transferencia Bancaria</div>
                  <div className="text-sm text-gray-600">
                    Total: ${total.toFixed(0)} CUP (incluye 10% comisión)
                  </div>
                </div>
                <i className="fas fa-university text-dominos-blue"></i>
              </label>
              
              <label className={`flex items-center space-x-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                paymentMethod === 'cash' 
                  ? 'border-dominos-red bg-red-50' 
                  : 'border-gray-300 hover:bg-gray-50'
              }`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cash"
                  checked={paymentMethod === 'cash'}
                  onChange={(e) => setPaymentMethod(e.target.value as 'cash')}
                  className="text-dominos-red"
                />
                <div className="flex-1">
                  <div className="font-semibold">Efectivo al Repartidor</div>
                  <div className="text-sm text-gray-600">
                    Total: ${(subtotal + deliveryFee).toFixed(0)} CUP
                  </div>
                </div>
                <i className="fas fa-money-bill-wave text-green-500"></i>
              </label>
            </div>
          </div>

          {/* Customer Info */}
          <div>
            <h4 className="font-semibold mb-3">Información de Contacto</h4>
            <div className="space-y-3">
              <div>
                <Label htmlFor="phone">Número de teléfono *</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+53 5xxxxxxx"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="instructions">Instrucciones especiales (opcional)</Label>
                <Textarea
                  id="instructions"
                  placeholder="Ej: Tocar el timbre dos veces, casa de color azul..."
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  className="h-20 resize-none"
                />
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-3">Resumen del Pedido</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>${subtotal.toFixed(0)} CUP</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery:</span>
                <span>${deliveryFee.toFixed(0)} CUP</span>
              </div>
              {paymentFee > 0 && (
                <div className="flex justify-between">
                  <span>Comisión transferencia (10%):</span>
                  <span>${paymentFee.toFixed(0)} CUP</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-base border-t pt-2">
                <span>Total:</span>
                <span className="text-dominos-red">${total.toFixed(0)} CUP</span>
              </div>
            </div>
          </div>

          {/* Confirm Order Button */}
          <Button
            type="submit"
            disabled={createOrderMutation.isPending}
            className="w-full bg-green-500 hover:bg-green-600 text-white py-3 font-semibold text-lg"
          >
            {createOrderMutation.isPending ? (
              <i className="fas fa-spinner fa-spin mr-2"></i>
            ) : (
              <i className="fas fa-check mr-2"></i>
            )}
            Confirmar Pedido
          </Button>
        </form>
      </div>
    </div>
  );
}
