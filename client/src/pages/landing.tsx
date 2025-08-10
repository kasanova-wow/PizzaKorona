import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-dominos-red via-red-600 to-dominos-blue">
      <div className="max-w-sm mx-auto h-screen flex flex-col justify-center p-4">
        <div className="text-center mb-8">
          <div className="bg-white rounded-full w-24 h-24 mx-auto mb-4 flex items-center justify-center shadow-lg">
            <i className="fas fa-pizza-slice text-dominos-red text-4xl"></i>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">Korona Pizza</h1>
          <p className="text-white/90 text-lg">Delivery a domicilio</p>
        </div>

        <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-gray-800">
              ¡Bienvenido!
            </CardTitle>
            <CardDescription className="text-gray-600">
              Las mejores pizzas de Cuba, ahora en tu móvil
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <i className="fas fa-motorcycle text-dominos-blue text-xl"></i>
                <span className="text-gray-700">Delivery rápido y seguro</span>
              </div>
              <div className="flex items-center space-x-3">
                <i className="fas fa-credit-card text-dominos-blue text-xl"></i>
                <span className="text-gray-700">Pago en efectivo o transferencia</span>
              </div>
              <div className="flex items-center space-x-3">
                <i className="fas fa-map-marker-alt text-dominos-blue text-xl"></i>
                <span className="text-gray-700">Seguimiento en tiempo real</span>
              </div>
            </div>

            <Button 
              onClick={handleLogin}
              className="w-full bg-dominos-red hover:bg-red-700 text-white py-3 text-lg font-semibold"
              size="lg"
            >
              <i className="fas fa-sign-in-alt mr-2"></i>
              Iniciar Sesión
            </Button>

            <p className="text-xs text-gray-500 text-center">
              Al continuar, aceptas nuestros términos y condiciones
            </p>
          </CardContent>
        </Card>

        <div className="text-center mt-8">
          <p className="text-white/80 text-sm">
            © 2025 Pizzería Korona - Hecho en Cuba
          </p>
        </div>
      </div>
    </div>
  );
}
