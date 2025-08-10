import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AppHeader } from "@/components/layout/app-header";
import { BottomNav } from "@/components/navigation/bottom-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import type { User } from "@shared/schema";

export default function Profile() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    locationPermission: false,
  });

  const { data: userProfile, isLoading } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    enabled: !!user,
  });

  useEffect(() => {
    if (userProfile) {
      setFormData({
        firstName: userProfile.firstName || "",
        lastName: userProfile.lastName || "",
        phone: userProfile.phone || "",
        email: userProfile.email || "",
        locationPermission: userProfile.locationPermission || false,
      });
    }
  }, [userProfile]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      await apiRequest("PATCH", "/api/auth/user", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Perfil actualizado",
        description: "Los cambios se guardaron correctamente",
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
        description: "No se pudo actualizar el perfil",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const handleViewOrders = () => {
    window.location.href = "/orders";
  };

  if (authLoading || isLoading) {
    return (
      <div className="max-w-sm mx-auto bg-white min-h-screen">
        <AppHeader cartItemCount={0} onCartClick={() => {}} onProfileClick={() => {}} />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <i className="fas fa-spinner fa-spin text-3xl text-dominos-red mb-4"></i>
            <p className="text-gray-600">Cargando perfil...</p>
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
        onProfileClick={() => {}}
        showBack
        title="Mi Perfil"
      />

      <main className="pb-20 p-4">
        {/* Profile Photo Section */}
        <div className="text-center mb-8">
          <div className="relative inline-block">
            <img 
              src={userProfile?.profileImageUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=150"} 
              alt="Foto de perfil" 
              className="w-24 h-24 rounded-full object-cover border-4 border-dominos-red"
            />
            <button className="absolute -bottom-2 -right-2 bg-dominos-red text-white w-8 h-8 rounded-full flex items-center justify-center">
              <i className="fas fa-camera text-sm"></i>
            </button>
          </div>
          <h4 className="font-bold text-lg mt-3">
            {userProfile?.firstName} {userProfile?.lastName}
          </h4>
          <p className="text-gray-600">{userProfile?.email}</p>
          {userProfile?.role !== 'customer' && (
            <div className="mt-2">
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                userProfile?.role === 'admin' 
                  ? 'bg-red-100 text-red-800' 
                  : 'bg-blue-100 text-blue-800'
              }`}>
                {userProfile?.role === 'admin' ? 'Administrador' : 'Repartidor'}
              </span>
            </div>
          )}
        </div>

        {/* Profile Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="firstName">Nombre</Label>
              <Input
                id="firstName"
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                placeholder="Tu nombre"
              />
            </div>
            
            <div>
              <Label htmlFor="lastName">Apellidos</Label>
              <Input
                id="lastName"
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                placeholder="Tus apellidos"
              />
            </div>
            
            <div>
              <Label htmlFor="phone">Teléfono</Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="+53 5xxxxxxx"
              />
            </div>
            
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="tu@email.com"
                disabled
              />
            </div>
          </div>

          {/* Location Permission */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <h5 className="font-semibold">Ubicación en Tiempo Real</h5>
                <p className="text-sm text-gray-600">Permite rastrear tu pedido</p>
              </div>
              <Switch
                checked={formData.locationPermission}
                onCheckedChange={(checked) => 
                  setFormData(prev => ({ ...prev, locationPermission: checked }))
                }
              />
            </div>
          </div>

          <Button 
            type="submit"
            className="w-full bg-dominos-blue hover:bg-blue-700 text-white"
            disabled={updateProfileMutation.isPending}
          >
            {updateProfileMutation.isPending ? (
              <i className="fas fa-spinner fa-spin mr-2"></i>
            ) : (
              <i className="fas fa-save mr-2"></i>
            )}
            Guardar Cambios
          </Button>
        </form>

        {/* Action Buttons */}
        <div className="space-y-3 mt-8">
          <Button
            onClick={handleViewOrders}
            variant="outline"
            className="w-full border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            <i className="fas fa-history mr-2"></i>
            Historial de Pedidos
          </Button>

          {userProfile?.role === 'admin' && (
            <Button
              onClick={() => window.location.href = "/admin"}
              className="w-full bg-accent-orange hover:bg-orange-600 text-white"
            >
              <i className="fas fa-cog mr-2"></i>
              Panel de Administración
            </Button>
          )}

          {userProfile?.role === 'driver' && (
            <Button
              onClick={() => window.location.href = "/driver"}
              className="w-full bg-dominos-blue hover:bg-blue-700 text-white"
            >
              <i className="fas fa-motorcycle mr-2"></i>
              Panel de Repartidor
            </Button>
          )}
          
          <Button
            onClick={handleLogout}
            variant="destructive"
            className="w-full bg-red-500 hover:bg-red-600 text-white"
          >
            <i className="fas fa-sign-out-alt mr-2"></i>
            Cerrar Sesión
          </Button>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
