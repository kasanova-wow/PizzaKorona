import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AppHeader } from "@/components/layout/app-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import type { OrderWithItems } from "@shared/schema";

const getStatusColor = (status: string) => {
  switch (status) {
    case 'confirmed': return 'bg-blue-100 text-blue-800';
    case 'ready': return 'bg-green-100 text-green-800';
    case 'delivering': return 'bg-purple-100 text-purple-800';
    case 'delivered': return 'bg-gray-100 text-gray-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'confirmed': return 'Nuevo';
    case 'ready': return 'Listo';
    case 'delivering': return 'En camino';
    case 'delivered': return 'Entregado';
    default: return status;
  }
};

export default function Driver() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'available' | 'my-orders'>('available');

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || user?.role !== 'driver')) {
      toast({
        title: "Acceso denegado",
        description: "Solo los repartidores pueden acceder a esta sección",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
      return;
    }
  }, [authLoading, isAuthenticated, user, toast]);

  const { data: availableOrders = [], isLoading: loadingAvailable } = useQuery<OrderWithItems[]>({
    queryKey: ["/api/orders/available"],
    enabled: !!user && user.role === 'driver' && activeTab === 'available',
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: myOrders = [], isLoading: loadingMy } = useQuery<OrderWithItems[]>({
    queryKey: ["/api/driver/orders"],
    enabled: !!user && user.role === 'driver' && activeTab === 'my-orders',
    refetchInterval: 30000,
  });

  const acceptOrderMutation = useMutation({
    mutationFn: async (orderId: string) => {
      await apiRequest("PATCH", `/api/orders/${orderId}/status`, { status: 'delivering' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders/available"] });
      queryClient.invalidateQueries({ queryKey: ["/api/driver/orders"] });
      toast({
        title: "Pedido aceptado",
        description: "El pedido se asignó correctamente",
      });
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
        description: "No se pudo aceptar el pedido",
        variant: "destructive",
      });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: string }) => {
      await apiRequest("PATCH", `/api/orders/${orderId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/driver/orders"] });
      toast({
        title: "Estado actualizado",
        description: "El estado del pedido se actualizó correctamente",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "No se pudo actualizar el estado",
        variant: "destructive",
      });
    },
  });

  if (authLoading) {
    return (
      <div className="max-w-sm mx-auto bg-white min-h-screen">
        <AppHeader cartItemCount={0} onCartClick={() => {}} onProfileClick={() => {}} />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <i className="fas fa-spinner fa-spin text-3xl text-dominos-red mb-4"></i>
            <p className="text-gray-600">Cargando panel...</p>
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
        title="Panel Repartidor"
      />

      <main className="pb-20">
        {/* Status Header */}
        <div className="p-4 bg-dominos-blue text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">Panel Repartidor</h2>
              <p className="text-blue-100">Estado: En línea</p>
            </div>
            <div className="flex items-center space-x-2">
              <i className="fas fa-motorcycle text-xl"></i>
              <span className="w-3 h-3 bg-green-400 rounded-full"></span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab('available')}
            className={`flex-1 py-3 px-4 text-center font-medium ${
              activeTab === 'available'
                ? 'border-b-2 border-dominos-red text-dominos-red bg-red-50'
                : 'text-gray-600'
            }`}
          >
            Pedidos Disponibles ({availableOrders.length})
          </button>
          <button
            onClick={() => setActiveTab('my-orders')}
            className={`flex-1 py-3 px-4 text-center font-medium ${
              activeTab === 'my-orders'
                ? 'border-b-2 border-dominos-red text-dominos-red bg-red-50'
                : 'text-gray-600'
            }`}
          >
            Mis Pedidos ({myOrders.length})
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          {activeTab === 'available' ? (
            // Available Orders
            <div className="space-y-4">
              {loadingAvailable ? (
                <div className="text-center py-8">
                  <i className="fas fa-spinner fa-spin text-2xl text-dominos-red mb-4"></i>
                  <p className="text-gray-600">Cargando pedidos disponibles...</p>
                </div>
              ) : availableOrders.length === 0 ? (
                <div className="text-center py-12">
                  <i className="fas fa-clipboard-list text-4xl text-gray-400 mb-4"></i>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    No hay pedidos disponibles
                  </h3>
                  <p className="text-gray-600">
                    Esperando nuevos pedidos...
                  </p>
                </div>
              ) : (
                availableOrders.map((order) => (
                  <Card key={order.id} className="border-l-4 border-l-green-500">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-semibold">Pedido #{order.id.slice(-8)}</h4>
                          <p className="text-sm text-gray-600">
                            {order.customer.firstName} {order.customer.lastName}
                          </p>
                        </div>
                        <Badge className={getStatusColor(order.status)}>
                          {getStatusText(order.status)}
                        </Badge>
                      </div>

                      <div className="space-y-2 text-sm mb-4">
                        <div className="flex items-center space-x-2">
                          <i className="fas fa-map-marker-alt text-dominos-red"></i>
                          <span>{order.deliveryAddress}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <i className="fas fa-dollar-sign text-green-500"></i>
                          <span className="font-medium">${parseFloat(order.total).toFixed(0)} CUP</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <i className="fas fa-clock text-blue-500"></i>
                          <span>
                            {new Date(order.createdAt!).toLocaleTimeString('es-ES', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <i className="fas fa-phone text-gray-500"></i>
                          <span>{order.customerPhone}</span>
                        </div>
                      </div>

                      <Button
                        onClick={() => acceptOrderMutation.mutate(order.id)}
                        disabled={acceptOrderMutation.isPending}
                        className="w-full bg-dominos-red hover:bg-red-700 text-white"
                      >
                        {acceptOrderMutation.isPending ? (
                          <i className="fas fa-spinner fa-spin mr-2"></i>
                        ) : (
                          <i className="fas fa-check mr-2"></i>
                        )}
                        Aceptar Pedido
                      </Button>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          ) : (
            // My Orders
            <div className="space-y-4">
              {loadingMy ? (
                <div className="text-center py-8">
                  <i className="fas fa-spinner fa-spin text-2xl text-dominos-red mb-4"></i>
                  <p className="text-gray-600">Cargando mis pedidos...</p>
                </div>
              ) : myOrders.length === 0 ? (
                <div className="text-center py-12">
                  <i className="fas fa-motorcycle text-4xl text-gray-400 mb-4"></i>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    No tienes pedidos asignados
                  </h3>
                  <p className="text-gray-600">
                    Ve a la pestaña de "Disponibles" para aceptar pedidos
                  </p>
                </div>
              ) : (
                myOrders.map((order) => (
                  <Card key={order.id} className="border-l-4 border-l-dominos-blue">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-semibold">Pedido #{order.id.slice(-8)}</h4>
                          <p className="text-sm text-gray-600">
                            {order.customer.firstName} {order.customer.lastName}
                          </p>
                        </div>
                        <Badge className={getStatusColor(order.status)}>
                          {getStatusText(order.status)}
                        </Badge>
                      </div>

                      <div className="space-y-2 text-sm mb-4">
                        <div className="flex items-center space-x-2">
                          <i className="fas fa-map-marker-alt text-dominos-red"></i>
                          <span>{order.deliveryAddress}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <i className="fas fa-dollar-sign text-green-500"></i>
                          <span className="font-medium">${parseFloat(order.total).toFixed(0)} CUP</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <i className="fas fa-phone text-gray-500"></i>
                          <span>{order.customerPhone}</span>
                        </div>
                      </div>

                      {order.status === 'delivering' && (
                        <Button
                          onClick={() => updateStatusMutation.mutate({ orderId: order.id, status: 'delivered' })}
                          disabled={updateStatusMutation.isPending}
                          className="w-full bg-green-500 hover:bg-green-600 text-white"
                        >
                          {updateStatusMutation.isPending ? (
                            <i className="fas fa-spinner fa-spin mr-2"></i>
                          ) : (
                            <i className="fas fa-check-circle mr-2"></i>
                          )}
                          Marcar como Entregado
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
