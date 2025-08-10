import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

interface AppHeaderProps {
  cartItemCount: number;
  onCartClick: () => void;
  onProfileClick: () => void;
  showBack?: boolean;
  title?: string;
}

export function AppHeader({ 
  cartItemCount, 
  onCartClick, 
  onProfileClick, 
  showBack = false, 
  title 
}: AppHeaderProps) {
  const { user } = useAuth();

  const handleBack = () => {
    window.history.back();
  };

  return (
    <header className="bg-dominos-red text-white p-4 sticky top-0 z-50">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {showBack ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="text-white hover:bg-red-600 p-2"
            >
              <i className="fas fa-arrow-left"></i>
            </Button>
          ) : (
            <i className="fas fa-pizza-slice text-2xl"></i>
          )}
          <h1 className="text-xl font-bold">
            {title || "Korona Pizza"}
          </h1>
        </div>
        
        <div className="flex items-center space-x-3">
          <button 
            className="relative"
            onClick={onCartClick}
          >
            <i className="fas fa-shopping-cart text-xl"></i>
            {cartItemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-accent-orange text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                {cartItemCount}
              </span>
            )}
          </button>
          
          <button onClick={onProfileClick}>
            <img 
              src={user?.profileImageUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"} 
              alt="Perfil de usuario" 
              className="w-8 h-8 rounded-full object-cover border-2 border-white"
            />
          </button>
        </div>
      </div>
    </header>
  );
}
