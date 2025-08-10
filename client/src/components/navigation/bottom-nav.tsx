import { useLocation } from "wouter";

export function BottomNav() {
  const [location, navigate] = useLocation();

  const navItems = [
    {
      id: 'home',
      path: '/',
      icon: 'fas fa-home',
      label: 'Inicio',
    },
    {
      id: 'menu',
      path: '/menu',
      icon: 'fas fa-utensils',
      label: 'Menú',
    },
    {
      id: 'orders',
      path: '/orders',
      icon: 'fas fa-clipboard-list',
      label: 'Pedidos',
    },
    {
      id: 'profile',
      path: '/profile',
      icon: 'fas fa-user',
      label: 'Perfil',
    },
  ];

  return (
    <nav className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-sm bg-white border-t border-gray-200 z-40">
      <div className="grid grid-cols-4 py-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center py-2 px-1 ${
              location === item.path
                ? 'text-dominos-red'
                : 'text-gray-500'
            }`}
          >
            <i className={`${item.icon} text-lg`}></i>
            <span className="text-xs mt-1">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
