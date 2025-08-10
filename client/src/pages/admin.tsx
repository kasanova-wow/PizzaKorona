import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AppHeader } from "@/components/layout/app-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileUpload } from "@/components/ui/file-upload";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import type { Product, InsertProduct } from "@shared/schema";

export default function Admin() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [formData, setFormData] = useState<Partial<InsertProduct>>({
    name: "",
    description: "",
    price: "",
    category: "pizza",
    available: true,
  });

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || user?.role !== 'admin')) {
      toast({
        title: "Acceso denegado",
        description: "Solo los administradores pueden acceder a esta sección",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
      return;
    }
  }, [authLoading, isAuthenticated, user, toast]);

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    enabled: !!user && user.role === 'admin',
  });

  const createProductMutation = useMutation({
    mutationFn: async (data: FormData) => {
      await apiRequest("POST", "/api/products", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Producto creado",
        description: "El producto se agregó correctamente al menú",
      });
      resetForm();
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
        description: "No se pudo crear el producto",
        variant: "destructive",
      });
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: FormData }) => {
      await apiRequest("PATCH", `/api/products/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Producto actualizado",
        description: "Los cambios se guardaron correctamente",
      });
      resetForm();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "No se pudo actualizar el producto",
        variant: "destructive",
      });
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/products/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Producto eliminado",
        description: "El producto se eliminó del menú",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "No se pudo eliminar el producto",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      category: "pizza",
      available: true,
    });
    setEditingProduct(null);
    setShowAddProduct(false);
    setSelectedFile(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.price) {
      toast({
        title: "Error",
        description: "Por favor completa todos los campos requeridos",
        variant: "destructive",
      });
      return;
    }

    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      data.append(key, value?.toString() || "");
    });

    if (selectedFile) {
      data.append("image", selectedFile);
    }

    if (editingProduct) {
      updateProductMutation.mutate({ id: editingProduct.id, data });
    } else {
      createProductMutation.mutate(data);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || "",
      price: product.price,
      category: product.category,
      available: product.available,
    });
    setShowAddProduct(true);
  };

  const toggleAvailability = (product: Product) => {
    const data = new FormData();
    data.append("available", (!product.available).toString());
    updateProductMutation.mutate({ id: product.id, data });
  };

  if (authLoading || isLoading) {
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
        title="Panel Admin"
      />

      <main className="p-4 pb-20">
        {!showAddProduct ? (
          <>
            {/* Admin Actions */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <Button
                onClick={() => setShowAddProduct(true)}
                className="bg-dominos-blue hover:bg-blue-700 text-white p-4 h-auto flex-col space-y-2"
              >
                <i className="fas fa-plus text-2xl"></i>
                <span className="text-sm font-semibold">Agregar Producto</span>
              </Button>
              <Button
                onClick={() => window.location.href = "/orders"}
                className="bg-accent-orange hover:bg-orange-600 text-white p-4 h-auto flex-col space-y-2"
              >
                <i className="fas fa-clipboard-list text-2xl"></i>
                <span className="text-sm font-semibold">Ver Pedidos</span>
              </Button>
            </div>

            {/* Products List */}
            <Card>
              <CardHeader>
                <CardTitle>Productos ({products.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {products.length === 0 ? (
                  <p className="text-gray-600 text-center py-4">
                    No hay productos en el menú
                  </p>
                ) : (
                  products.map((product) => (
                    <div key={product.id} className="flex items-center space-x-3 bg-gray-50 p-3 rounded-lg">
                      <img
                        src={product.imageUrl || "https://images.unsplash.com/photo-1513104890138-7c749659a591?ixlib=rb-4.0.3&auto=format&fit=crop&w=60&h=60"}
                        alt={product.name}
                        className="w-12 h-12 object-cover rounded"
                      />
                      <div className="flex-1">
                        <h5 className="font-semibold text-sm">{product.name}</h5>
                        <p className="text-xs text-gray-600">${parseFloat(product.price).toFixed(0)} CUP</p>
                        <Badge
                          variant={product.available ? "default" : "secondary"}
                          className={`text-xs mt-1 ${
                            product.available
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {product.available ? "Disponible" : "Agotado"}
                        </Badge>
                      </div>
                      <div className="flex flex-col space-y-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(product)}
                          className="p-1 h-8 w-8"
                        >
                          <i className="fas fa-edit text-xs"></i>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleAvailability(product)}
                          className="p-1 h-8 w-8"
                        >
                          <i className={`fas ${product.available ? 'fa-eye-slash' : 'fa-eye'} text-xs`}></i>
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deleteProductMutation.mutate(product.id)}
                          className="p-1 h-8 w-8"
                          disabled={deleteProductMutation.isPending}
                        >
                          <i className="fas fa-trash text-xs"></i>
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </>
        ) : (
          /* Add/Edit Product Form */
          <Card>
            <CardHeader>
              <CardTitle>
                {editingProduct ? "Editar Producto" : "Agregar Producto"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <FileUpload
                  accept="image/*"
                  onFileSelect={(files) => setSelectedFile(files?.[0] || null)}
                >
                  <div>
                    <i className="fas fa-cloud-upload-alt text-3xl text-gray-400 mb-2 block"></i>
                    <p className="text-sm text-gray-600">
                      {selectedFile ? selectedFile.name : "Subir imagen del producto"}
                    </p>
                  </div>
                </FileUpload>

                <div>
                  <Label htmlFor="name">Nombre del Producto *</Label>
                  <Input
                    id="name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Ej: Pizza Suprema"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">Descripción</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe los ingredientes..."
                    className="h-20"
                  />
                </div>

                <div>
                  <Label htmlFor="price">Precio (CUP) *</Label>
                  <Input
                    id="price"
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                    placeholder="250"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="category">Categoría *</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, category: value as any }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar categoría" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pizza">Pizza</SelectItem>
                      <SelectItem value="beverage">Bebida</SelectItem>
                      <SelectItem value="promotion">Promoción</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    checked={formData.available}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, available: checked }))}
                  />
                  <Label>Producto disponible</Label>
                </div>

                <div className="flex space-x-2">
                  <Button
                    type="submit"
                    className="flex-1 bg-dominos-red hover:bg-red-700 text-white"
                    disabled={createProductMutation.isPending || updateProductMutation.isPending}
                  >
                    {(createProductMutation.isPending || updateProductMutation.isPending) ? (
                      <i className="fas fa-spinner fa-spin mr-2"></i>
                    ) : (
                      <i className="fas fa-save mr-2"></i>
                    )}
                    {editingProduct ? "Actualizar" : "Guardar"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetForm}
                  >
                    Cancelar
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
