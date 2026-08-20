import React, { useState, useMemo } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { PRODUCTS } from './data/mockData';
import { ProductItem, ProductCategory, ProductTag, Order } from './types';

// Components
import { Navbar } from './components/Navbar';
import { BannerCarousel } from './components/BannerCarousel';
import { CategoryNav } from './components/CategoryNav';
import { FilterBar } from './components/FilterBar';
import { ProductCard } from './components/ProductCard';
import { PizzaModal } from './components/PizzaModal';
import { PizzaBuilderModal } from './components/PizzaBuilderModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderTrackerModal } from './components/OrderTrackerModal';
import { AuthModal } from './components/AuthModal';
import { UserProfileModal } from './components/UserProfileModal';
import { SearchModal } from './components/SearchModal';
import { Toast } from './components/Toast';
import { Footer } from './components/Footer';

// Icons
import { Pizza, Layers, UtensilsCrossed, CupSoda, CakeSlice, Flame, Sparkles, ShoppingBag, ArrowRight } from 'lucide-react';

function MainAppContent() {
  const { isAuthenticated, activeOrder } = useAuth();
  const { itemsCount, totalPrice, setIsCartOpen } = useCart();

  // Navigation & Filtering State
  const [activeCategory, setActiveCategory] = useState<ProductCategory | 'all'>('all');
  const [selectedTag, setSelectedTag] = useState<ProductTag | 'all'>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'price_asc' | 'price_desc' | 'rating'>('popular');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [selectedProductForModal, setSelectedProductForModal] = useState<ProductItem | null>(null);
  const [isCustomBuilderOpen, setIsCustomBuilderOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [selectedOrderForTracker, setSelectedOrderForTracker] = useState<Order | null>(null);
  const [profileInitialTab, setProfileInitialTab] = useState<'info' | 'addresses' | 'orders' | 'bonus' | 'favorites'>('info');

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((item) => {
      // Category filter
      if (activeCategory !== 'all' && item.category !== activeCategory) {
        return false;
      }
      // Tag filter
      if (selectedTag !== 'all') {
        if (!item.tags || !item.tags.includes(selectedTag)) {
          return false;
        }
      }
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(q);
        const matchesDesc = item.description.toLowerCase().includes(q);
        const matchesIng = item.defaultIngredients?.some((i) => i.toLowerCase().includes(q));
        if (!matchesName && !matchesDesc && !matchesIng) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      return (b.reviewsCount || 0) - (a.reviewsCount || 0);
    });
  }, [activeCategory, selectedTag, sortBy, searchQuery]);

  // Grouped products for section views
  const pizzas = useMemo(() => filteredProducts.filter((p) => p.category === 'pizzas'), [filteredProducts]);
  const combos = useMemo(() => filteredProducts.filter((p) => p.category === 'combos'), [filteredProducts]);
  const snacks = useMemo(() => filteredProducts.filter((p) => p.category === 'snacks'), [filteredProducts]);
  const drinks = useMemo(() => filteredProducts.filter((p) => p.category === 'drinks'), [filteredProducts]);
  const desserts = useMemo(() => filteredProducts.filter((p) => p.category === 'desserts'), [filteredProducts]);
  const sauces = useMemo(() => filteredProducts.filter((p) => p.category === 'sauces'), [filteredProducts]);

  const handleOpenFavorites = () => {
    if (!isAuthenticated) {
      setIsAuthOpen(true);
    } else {
      setProfileInitialTab('favorites');
      setIsProfileOpen(true);
    }
  };

  const handleOpenProfile = () => {
    setProfileInitialTab('info');
    setIsProfileOpen(true);
  };

  const handleOpenOrderTracker = (order?: Order) => {
    setSelectedOrderForTracker(order || activeOrder || null);
    setIsTrackerOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-orange-500 selection:text-white">
      {/* Toast notifications */}
      <Toast />

      {/* Main Navbar */}
      <Navbar
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenProfile={handleOpenProfile}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenFavorites={handleOpenFavorites}
        onOpenOrderTracker={() => handleOpenOrderTracker()}
      />

      {/* Promo Banner Carousel */}
      <BannerCarousel
        onSelectCategory={(cat) => {
          setActiveCategory(cat as ProductCategory);
          const el = document.getElementById(cat);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenCustomBuilder={() => setIsCustomBuilderOpen(true)}
      />

      {/* Sticky Category Navigation */}
      <CategoryNav
        activeCategory={activeCategory}
        onSelectCategory={(cat) => {
          setActiveCategory(cat);
          setSelectedTag('all');
        }}
        onOpenCustomBuilder={() => setIsCustomBuilderOpen(true)}
      />

      {/* Filter and Sorting Bar */}
      <FilterBar
        selectedTag={selectedTag}
        onSelectTag={setSelectedTag}
        sortBy={sortBy}
        onSortChange={setSortBy}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        resultsCount={filteredProducts.length}
      />

      {/* Main Catalog Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow space-y-12">
        {/* If category is specifically filtered or search is active */}
        {activeCategory !== 'all' || selectedTag !== 'all' || searchQuery ? (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                {activeCategory === 'pizzas' && '🍕 Пиццы'}
                {activeCategory === 'combos' && '🍱 Комбо-наборы'}
                {activeCategory === 'snacks' && '🍗 Закуски'}
                {activeCategory === 'drinks' && '🥤 Напитки'}
                {activeCategory === 'desserts' && '🍰 Десерты'}
                {activeCategory === 'sauces' && '🥫 Соусы'}
                {activeCategory === 'all' && 'Найденные позиции'}
              </h2>
              <span className="text-xs text-slate-500 font-semibold bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-2xs">
                Найдено: <strong className="text-slate-800">{filteredProducts.length}</strong>
              </span>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 shadow-xs">
                <Pizza className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                <h3 className="text-base font-bold text-slate-800">Позиции не найдены</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                  Попробуйте сбросить фильтры или выбрать другую категорию
                </p>
                <button
                  onClick={() => {
                    setActiveCategory('all');
                    setSelectedTag('all');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors shadow-xs cursor-pointer"
                >
                  Сбросить фильтры
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onOpenModal={setSelectedProductForModal}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Default Rich Catalog View with Headings for each category */
          <>
            {/* Section 1: Pizzas */}
            {pizzas.length > 0 && (
              <section id="pizzas" className="scroll-mt-36">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-orange-100/80 text-orange-600 flex items-center justify-center font-bold shadow-2xs">
                      <Pizza className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black text-slate-900 tracking-tight">Пиццы</h2>
                      <p className="text-xs text-slate-500">На живом тесте из печи с хрустящей корочкой</p>
                    </div>
                  </div>

                  <button
                    onClick={() => setIsCustomBuilderOpen(true)}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orange-50 hover:bg-orange-100/80 text-orange-700 font-bold text-xs border border-orange-200/80 transition-colors cursor-pointer shadow-2xs"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-orange-500" />
                    <span>Собрать свой рецепт</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {pizzas.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onOpenModal={setSelectedProductForModal}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Section 2: Combos */}
            {combos.length > 0 && (
              <section id="combos" className="scroll-mt-36">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-2xl bg-amber-100/80 text-amber-600 flex items-center justify-center font-bold shadow-2xs">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-2xl font-black text-slate-900 tracking-tight">Комбо-наборы</h2>
                      <span className="px-2 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-black uppercase tracking-wide shadow-2xs">
                        Выгода до 30%
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">Готовые сеты для компании, вечеринки или романтического вечера</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {combos.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onOpenModal={setSelectedProductForModal}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Section 3: Snacks */}
            {snacks.length > 0 && (
              <section id="snacks" className="scroll-mt-36">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-2xl bg-rose-100/80 text-rose-600 flex items-center justify-center font-bold shadow-2xs">
                    <UtensilsCrossed className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">Горячие закуски</h2>
                    <p className="text-xs text-slate-500">Сырные палочки, крылышки BBQ и золотистый картофель</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {snacks.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onOpenModal={setSelectedProductForModal}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Section 4: Drinks */}
            {drinks.length > 0 && (
              <section id="drinks" className="scroll-mt-36">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-2xl bg-blue-100/80 text-blue-600 flex items-center justify-center font-bold shadow-2xs">
                    <CupSoda className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">Напитки</h2>
                    <p className="text-xs text-slate-500">Натуральные домашние морсы, лимонады и кофе</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {drinks.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onOpenModal={setSelectedProductForModal}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Section 5: Desserts */}
            {desserts.length > 0 && (
              <section id="desserts" className="scroll-mt-36">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-2xl bg-purple-100/80 text-purple-600 flex items-center justify-center font-bold shadow-2xs">
                    <CakeSlice className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">Десерты</h2>
                    <p className="text-xs text-slate-500">Сладкое завершение вашего идеального обеда</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {desserts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onOpenModal={setSelectedProductForModal}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Section 6: Sauces */}
            {sauces.length > 0 && (
              <section id="sauces" className="scroll-mt-36">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-2xl bg-orange-100/80 text-orange-600 flex items-center justify-center font-bold shadow-2xs">
                    <Flame className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">Фирменные соусы</h2>
                    <p className="text-xs text-slate-500">Для макания хрустящих бортиков и картофеля</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {sauces.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onOpenModal={setSelectedProductForModal}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {/* Floating Bottom Cart Bar for Mobile & Quick Access */}
      {itemsCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 sm:hidden">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full py-3.5 px-5 bg-slate-900 text-white rounded-2xl font-black text-sm shadow-2xl flex items-center justify-between border border-slate-800 cursor-pointer"
            id="mobile-floating-cart-btn"
          >
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-orange-500 text-white text-xs flex items-center justify-center font-black">
                {itemsCount}
              </span>
              <span>Открыть корзину</span>
            </div>
            <div className="flex items-center gap-1">
              <span>{totalPrice.toLocaleString('ru-RU')} ₽</span>
              <ArrowRight className="w-4 h-4 text-orange-400" />
            </div>
          </button>
        </div>
      )}

      {/* Footer */}
      <Footer />

      {/* Modals & Drawers */}
      <PizzaModal
        product={selectedProductForModal}
        onClose={() => setSelectedProductForModal(null)}
      />

      <PizzaBuilderModal
        isOpen={isCustomBuilderOpen}
        onClose={() => setIsCustomBuilderOpen(false)}
      />

      <CartDrawer />

      <CheckoutModal />

      <OrderTrackerModal
        isOpen={isTrackerOpen}
        onClose={() => setIsTrackerOpen(false)}
        targetOrder={selectedOrderForTracker}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      <UserProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        onOpenOrderTracker={(order) => {
          setIsProfileOpen(false);
          handleOpenOrderTracker(order);
        }}
        initialTab={profileInitialTab}
      />

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onOpenProduct={setSelectedProductForModal}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <MainAppContent />
      </CartProvider>
    </AuthProvider>
  );
}
