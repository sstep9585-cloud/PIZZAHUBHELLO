import React from 'react';
import { Pizza, Layers, UtensilsCrossed, CupSoda, CakeSlice, Sparkles, Flame } from 'lucide-react';
import { ProductCategory } from '../types';

interface CategoryNavProps {
  activeCategory: ProductCategory | 'all';
  onSelectCategory: (category: ProductCategory | 'all') => void;
  onOpenCustomBuilder: () => void;
}

interface CategoryItem {
  id: ProductCategory | 'all';
  label: string;
  icon: React.ReactNode;
  badge?: string;
}

export const CategoryNav: React.FC<CategoryNavProps> = ({
  activeCategory,
  onSelectCategory,
  onOpenCustomBuilder,
}) => {
  const categories: CategoryItem[] = [
    { id: 'pizzas', label: 'Пиццы', icon: <Pizza className="w-4 h-4" /> },
    { id: 'combos', label: 'Комбо', icon: <Layers className="w-4 h-4" />, badge: '-30%' },
    { id: 'snacks', label: 'Закуски', icon: <UtensilsCrossed className="w-4 h-4" /> },
    { id: 'drinks', label: 'Напитки', icon: <CupSoda className="w-4 h-4" /> },
    { id: 'desserts', label: 'Десерты', icon: <CakeSlice className="w-4 h-4" /> },
    { id: 'sauces', label: 'Соусы', icon: <Flame className="w-4 h-4" /> },
  ];

  return (
    <div className="sticky top-18 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs py-3">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
        {/* Category buttons list */}
        <div className="flex items-center gap-2 shrink-0">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`relative flex items-center gap-2 px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-md'
                    : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900'
                }`}
                id={`cat-nav-${cat.id}`}
              >
                <span className={isActive ? 'text-orange-400' : 'text-slate-500'}>
                  {cat.icon}
                </span>
                <span>{cat.label}</span>
                {cat.badge && (
                  <span className="px-1.5 py-0.5 rounded-md bg-orange-600 text-white text-[10px] font-black shadow-2xs">
                    {cat.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Custom Pizza Builder button */}
        <div className="shrink-0 pl-2">
          <button
            onClick={onOpenCustomBuilder}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs sm:text-sm font-black rounded-2xl shadow-sm shadow-orange-500/20 hover:scale-102 transition-all cursor-pointer whitespace-nowrap"
            id="cat-nav-custom-builder-btn"
          >
            <Sparkles className="w-4 h-4 text-yellow-200" />
            <span>Конструктор пиццы</span>
          </button>
        </div>
      </div>
    </div>
  );
};
