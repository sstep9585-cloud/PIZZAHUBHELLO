import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, Star, Plus, Flame } from 'lucide-react';
import { PRODUCTS } from '../data/mockData';
import { ProductItem } from '../types';
import { useCart } from '../context/CartContext';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenProduct: (p: ProductItem) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onOpenProduct,
}) => {
  const [query, setQuery] = useState('');
  const { addItem } = useCart();

  if (!isOpen) return null;

  const filtered = query.trim()
    ? PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.description.toLowerCase().includes(query.toLowerCase()) ||
          p.defaultIngredients?.some((i) => i.toLowerCase().includes(query.toLowerCase()))
      )
    : PRODUCTS.slice(0, 6);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:p-6 pt-16 sm:pt-24 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden z-10 flex flex-col border border-slate-200"
          id="search-modal-container"
        >
          {/* Search Input Bar */}
          <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center gap-3 bg-slate-50">
            <Search className="w-5 h-5 text-orange-500 shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск пиццы, комбо, закусок, ингредиентов..."
              className="w-full bg-transparent text-sm sm:text-base font-semibold text-slate-900 focus:outline-hidden placeholder:text-slate-400"
              id="search-input-field"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="text-xs text-slate-500 hover:text-slate-800 px-2 py-1 bg-slate-200/60 rounded-lg cursor-pointer transition-colors"
              >
                Очистить
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer shrink-0 shadow-2xs"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Suggestions Chips */}
          {!query && (
            <div className="px-5 py-2.5 bg-slate-50/50 border-b border-slate-100 flex items-center gap-2 overflow-x-auto text-xs text-slate-500">
              <span className="font-semibold text-slate-400">Часто ищут:</span>
              {['Пепперони', 'Четыре сыра', 'Трюфельная', 'Крылышки BBQ', 'Морс', 'Чизкейк'].map((q) => (
                <button
                  key={q}
                  onClick={() => setQuery(q)}
                  className="px-2.5 py-1 rounded-lg bg-white hover:bg-orange-50 hover:text-orange-600 border border-slate-200 transition-colors font-medium cursor-pointer shadow-2xs"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Results List */}
          <div className="p-4 sm:p-5 max-h-[60vh] overflow-y-auto space-y-2.5">
            {filtered.length === 0 ? (
              <div className="text-center py-10 text-slate-400">
                <p className="text-sm font-bold text-slate-700">Ничего не найдено</p>
                <p className="text-xs text-slate-400 mt-1">
                  Попробуйте изменить запрос или поискать в других категориях меню
                </p>
              </div>
            ) : (
              filtered.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    onClose();
                    onOpenProduct(item);
                  }}
                  className="group p-3 rounded-2xl border border-slate-200/80 hover:border-orange-300 hover:bg-orange-50/20 transition-all flex items-center justify-between gap-3 cursor-pointer shadow-2xs"
                >
                  <div className="flex items-center gap-3.5 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-14 h-14 rounded-xl object-cover shrink-0 group-hover:scale-105 transition-transform"
                      referrerPolicy="no-referrer"
                    />
                    <div className="truncate">
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-orange-600 transition-colors truncate">
                          {item.name}
                        </h4>
                        {item.rating && (
                          <span className="text-[11px] font-bold text-amber-500 flex items-center gap-0.5">
                            <Star className="w-3 h-3 fill-amber-400" /> {item.rating}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate max-w-sm mt-0.5">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-black text-slate-900">
                      {item.price} ₽
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onClose();
                        onOpenProduct(item);
                      }}
                      className="px-3 py-1.5 bg-orange-500 text-white rounded-xl text-xs font-bold hover:bg-orange-600 transition-colors flex items-center gap-1 cursor-pointer shadow-2xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{item.category === 'pizzas' ? 'Выбрать' : 'Купить'}</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
