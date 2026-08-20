import React, { useState } from 'react';
import { 
  Pizza, 
  ShoppingBag, 
  User as UserIcon, 
  Heart, 
  MapPin, 
  Clock, 
  Sparkles,
  Search,
  Bike
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

interface NavbarProps {
  onOpenAuth: () => void;
  onOpenProfile: () => void;
  onOpenSearch: () => void;
  onOpenFavorites: () => void;
  onOpenOrderTracker: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenAuth,
  onOpenProfile,
  onOpenSearch,
  onOpenFavorites,
  onOpenOrderTracker,
}) => {
  const { user, isAuthenticated, activeOrder } = useAuth();
  const { itemsCount, totalPrice, setIsCartOpen } = useCart();
  const [selectedCity, setSelectedCity] = useState('Москва');
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);

  const cities = ['Москва', 'Санкт-Петербург', 'Казань', 'Екатеринбург', 'Новосибирск'];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
      {/* Top info bar */}
      <div className="bg-slate-50/80 border-b border-slate-100 text-xs text-slate-600 hidden md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-6">
            {/* City Selector */}
            <div className="relative">
              <button
                onClick={() => setIsCityDropdownOpen(!isCityDropdownOpen)}
                className="flex items-center gap-1.5 text-slate-700 hover:text-orange-600 font-medium transition-colors cursor-pointer"
                id="city-selector-btn"
              >
                <MapPin className="w-3.5 h-3.5 text-orange-500" />
                <span>{selectedCity}</span>
              </button>

              {isCityDropdownOpen && (
                <div 
                  className="absolute left-0 mt-1.5 w-44 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150"
                  id="city-dropdown"
                >
                  {cities.map((city) => (
                    <button
                      key={city}
                      onClick={() => {
                        setSelectedCity(city);
                        setIsCityDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-1.5 text-xs hover:bg-orange-50 hover:text-orange-600 transition-colors ${
                        selectedCity === city ? 'font-bold text-orange-600 bg-orange-50/50' : 'text-slate-700'
                      }`}
                    >
                      {city}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-slate-500">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Среднее время доставки: <strong className="text-slate-800 font-semibold">32 мин</strong></span>
            </div>

            <div className="flex items-center gap-1 text-emerald-600 font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Бесплатная доставка от 999 ₽</span>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <span className="text-slate-500">
              Горячая линия: <a href="tel:88005553535" className="text-slate-800 hover:text-orange-600 font-semibold transition-colors">8 (800) 555-35-35</a>
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-500">Ежедневно 10:00 – 23:00</span>
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          {/* Logo */}
          <div className="flex items-center gap-8">
            <a 
              href="#" 
              className="flex items-center gap-2.5 group"
              id="brand-logo"
            >
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform">
                <Pizza className="w-6 h-6 text-white" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center leading-none">
                  <span className="text-xl font-black tracking-tight text-slate-900">Pizza</span>
                  <span className="text-xl font-black tracking-tight text-orange-600">Hub</span>
                </div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">
                  Лучшая пицца в городе
                </span>
              </div>
            </a>
          </div>

          {/* Quick action buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search button */}
            <button
              onClick={onOpenSearch}
              className="p-2.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
              title="Поиск блюд"
              id="nav-search-btn"
            >
              <Search className="w-5 h-5" />
              <span className="hidden lg:inline text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-md border border-slate-200">
                Поиск...
              </span>
            </button>

            {/* Active order tracker pill (if order is in progress) */}
            {activeOrder && activeOrder.status !== 'delivered' && activeOrder.status !== 'cancelled' && (
              <button
                onClick={onOpenOrderTracker}
                className="flex items-center gap-2 px-3 py-2 bg-amber-500 text-white rounded-xl font-medium text-xs shadow-md shadow-amber-500/20 hover:bg-amber-600 transition-all animate-pulse cursor-pointer"
                id="nav-active-order-btn"
                title="Отслеживать активный заказ"
              >
                <Bike className="w-4 h-4" />
                <span className="hidden sm:inline">Заказ в пути!</span>
                <span className="bg-white/20 px-1.5 py-0.5 rounded text-[10px] font-bold">
                  {activeOrder.orderNumber}
                </span>
              </button>
            )}

            {/* Favorites Button */}
            <button
              onClick={onOpenFavorites}
              className="relative p-2.5 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
              title="Избранное"
              id="nav-favorites-btn"
            >
              <Heart className="w-5 h-5" />
              {user && user.favoriteIds.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-xs">
                  {user.favoriteIds.length}
                </span>
              )}
            </button>

            {/* User Profile / Auth Button */}
            {isAuthenticated && user ? (
              <button
                onClick={onOpenProfile}
                className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors cursor-pointer border border-slate-200/60"
                id="nav-profile-btn"
              >
                <div className="w-7 h-7 rounded-lg bg-orange-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                  {user.name ? user.name[0].toUpperCase() : 'U'}
                </div>
                <div className="text-left hidden sm:block">
                  <div className="text-xs font-bold text-slate-900 leading-tight truncate max-w-[100px]">
                    {user.name.split(' ')[0]}
                  </div>
                  <div className="text-[10px] font-semibold text-amber-700 leading-tight flex items-center gap-1">
                    <span>🪙 {user.bonusPoints} Б</span>
                  </div>
                </div>
              </button>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                id="nav-login-btn"
              >
                <UserIcon className="w-4 h-4 text-slate-600" />
                <span>Войти</span>
              </button>
            )}

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-2.5 px-4 py-2.5 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white rounded-xl font-bold text-xs shadow-md shadow-orange-500/25 transition-all cursor-pointer"
              id="nav-cart-btn"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4" />
                {itemsCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-slate-900 text-white text-[10px] font-black px-1.5 py-0.2 rounded-full border-2 border-orange-500">
                    {itemsCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline border-l border-white/20 pl-2">
                {totalPrice > 0 ? `${totalPrice.toLocaleString('ru-RU')} ₽` : 'Корзина'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
