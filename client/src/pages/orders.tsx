import { useQuery } from "@tanstack/react-query";
import { AppHeader } from "@/components/layout/app-header";
import { BottomNav } from "@/components/navigation/bottom-nav";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import type { OrderWithItems } from "@shared/schema";

const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending': return 'bg-yellow-100 text-yellow-800';
    case 'confirmed': return 'bg-blue-100 text-blue-800';
    case 'preparing': return 'bg-orange-100 text-orange-800';
    case 'ready': return 'bg-purple-100 text-purple-800';
    case 'delivering': return 'bg-indigo-100 text-indigo-800';
    case 'delivered': return 'bg-green-100 text-green-800';
    case 'cancelled': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'pending': return 'Pendiente';
    case 'confirmed': return 'Confirmado';
    case 'preparing': return 'Preparando';
    case 'ready': return 'Listo';
    case 'delivering': return 'En camino';
    case 'delivered': return 'Entregado';
    case 'cancelled': return 'Cancelado';
    default: return status;
  }
};

export default function Orders() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Acceso denegado",
        description: "Debes iniciar sesión para ver tus pedidos",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [authLoading, isAuthenticated, toast]);

  const { data: orders = [], isLoading, error } = useQuery<OrderWithItems[]>({
    queryKey: ["/api/orders"],
    enabled: !!user,
    retry: false,
  });

  if (error && isUnauthorizedError(error)) {
    toast({
      title: "Sesión expirada",
      description: "Redirigiendo al login...",
      variant: "destructive",
    });
    setTimeout(() => {
      window.location.href = "/api/login";
    }, 500);
    return null;
  }

  if (authLoading || isLoading) {
    return (
      <div className="max-w-sm mx-auto bg-white min-h-screen">
        <AppHeader cartItemCount={0} onCartClick={() => {}} onProfileClick={() => {}} />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <i className="fas fa-spinner fa-spin text-3xl text-dominos-red mb-4"></i>
            <p className="text-gray-600">Cargando pedidos...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto bg-white min-h-screen relative">
      <AppHeader 
        cartItemCount={0}
        onCartClick={() => {}}
        onProfileClick={() => window.location.href = "/profile"}
        showBack
        title="Mis Pedidos"
      />

      <main className="pb-20 p-4">
        {orders.length === 0 ? (
          <div className="text-center py-12">
            <i className="fas fa-clipboard-list text-4xl text-gray-400 mb-4"></i>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              No tienes pedidos aún
            </h3>
            <p className="text-gray-600 mb-6">
              ¡Haz tu primer pedido y disfruta de nuestras deliciosas pizzas!
            </p>
            <button
              onClick={() => window.location.href = "/"}
              className="bg-dominos-red text-white px-6 py-3 rounded-lg font-semibold"
            >
              <i className="fas fa-pizza-slice mr-2"></i>
              Explorar Menú
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id} className="border-l-4 border-l-dominos-red">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-semibold text-gray-800">
                        Pedido #{order.id.slice(-8)}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {new Date(order.createdAt!).toLocaleDateString('es-ES', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <Badge className={getStatusColor(order.status)}>
                      {getStatusText(order.status)}
                    </Badge>
                  </div>

                  <div className="space-y-2 mb-4">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between text-sm">
                        <span>
                          {item.quantity}x {item.product.name}
                        </span>
                        <span className="font-medium">
                          ${parseFloat(item.totalPrice).toFixed(0)} CUP
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Subtotal:</span>
                      <span className="text-sm">${parseFloat(order.subtotal).toFixed(0)} CUP</span>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Delivery:</span>
                      <span className="text-sm">${parseFloat(order.deliveryFee).toFixed(0)} CUP</span>
                    </div>
                    {parseFloat(order.paymentFee) > 0 && (
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600">Comisión transferencia:</span>
                        <span className="text-sm">${parseFloat(order.paymentFee).toFixed(0)} CUP</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between font-bold border-t pt-2">
                      <span>Total:</span>
                      <span className="text-dominos-red">
                        ${parseFloat(order.total).toFixed(0)} CUP
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <i className="fas fa-map-marker-alt"></i>
                      <span>{order.deliveryAddress}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600 mt-1">
                      <i className={order.paymentMethod === 'transfer' ? 'fas fa-university' : 'fas fa-money-bill-wave'}></i>
                      <span>
                        {order.paymentMethod === 'transfer' ? 'Transferencia' : 'Efectivo'}
                      </span>
                    </div>
                  </div>

                  {(order.status === 'confirmed' || order.status === 'preparing' || order.status === 'delivering') && (
                    <div className="mt-4 pt-3 border-t bg-blue-50 -mx-4 -mb-4 px-4 py-3 rounded-b-lg">
                      <p className="text-sm text-blue-800 font-medium">
                        <i className="fas fa-info-circle mr-2"></i>
                        Tu pedido está siendo procesado
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
