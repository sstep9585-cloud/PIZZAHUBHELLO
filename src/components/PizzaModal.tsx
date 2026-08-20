import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Plus, Check, Minus, Info, Flame, Sparkles } from 'lucide-react';
import { ProductItem, PizzaSize, CrustType, ExtraIngredient } from '../types';
import { useCart, calculateCartItemUnitPrice } from '../context/CartContext';

interface PizzaModalProps {
  product: ProductItem | null;
  onClose: () => void;
}

export const PizzaModal: React.FC<PizzaModalProps> = ({ product, onClose }) => {
  const { addItem } = useCart();

  const [selectedSize, setSelectedSize] = useState<PizzaSize>(30);
  const [selectedCrust, setSelectedCrust] = useState<CrustType>('traditional');
  const [removedIngredients, setRemovedIngredients] = useState<string[]>([]);
  const [addedToppings, setAddedToppings] = useState<ExtraIngredient[]>([]);
  const [quantity, setQuantity] = useState<number>(1);
  const [showNutrition, setShowNutrition] = useState<boolean>(false);

  // Reset state on product change
  React.useEffect(() => {
    if (product) {
      setSelectedSize(30);
      setSelectedCrust('traditional');
      setRemovedIngredients([]);
      setAddedToppings([]);
      setQuantity(1);
      setShowNutrition(false);
    }
  }, [product]);

  if (!product) return null;

  const isPizza = product.category === 'pizzas' || product.isCustomizable;

  const calculatedUnitPrice = useMemo(() => {
    if (!isPizza) return product.price;
    return calculateCartItemUnitPrice(product, {
      size: selectedSize,
      crust: selectedCrust,
      addedToppings,
    });
  }, [product, selectedSize, selectedCrust, addedToppings, isPizza]);

  // Scaled weight & calories
  const currentWeight = useMemo(() => {
    if (!product.weight) return 0;
    let base = product.weight;
    if (selectedSize === 25) base = Math.round(product.weight * 0.8);
    if (selectedSize === 30) base = product.weight;
    if (selectedSize === 35) base = Math.round(product.weight * 1.35);
    if (selectedCrust === 'cheese_stuffed') base += 80;
    base += addedToppings.length * 30;
    return base;
  }, [product, selectedSize, selectedCrust, addedToppings]);

  const currentCalories = useMemo(() => {
    if (!product.calories) return 0;
    let cals = product.calories;
    if (selectedCrust === 'cheese_stuffed') cals += 40;
    return cals;
  }, [product, selectedCrust]);

  const handleToggleRemove = (ing: string) => {
    setRemovedIngredients((prev) =>
      prev.includes(ing) ? prev.filter((i) => i !== ing) : [...prev, ing]
    );
  };

  const handleToggleTopping = (topping: ExtraIngredient) => {
    setAddedToppings((prev) => {
      const exists = prev.some((t) => t.id === topping.id);
      if (exists) {
        return prev.filter((t) => t.id !== topping.id);
      } else {
        return [...prev, topping];
      }
    });
  };

  const handleAddToCart = () => {
    if (isPizza) {
      addItem(product, quantity, {
        size: selectedSize,
        crust: selectedCrust,
        removedIngredients,
        addedToppings,
      });
    } else {
      addItem(product, quantity);
    }
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative bg-white w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row z-10 border border-slate-200"
          id="pizza-customizer-modal"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
            id="modal-close-btn"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Left Column: Visual Image & Pizza presentation */}
          <div className="w-full md:w-1/2 bg-gradient-to-b from-slate-50 to-orange-50/20 p-6 md:p-8 flex flex-col items-center justify-between border-b md:border-b-0 md:border-r border-slate-200">
            {/* Top labels */}
            <div className="w-full flex items-center justify-between">
              <div className="flex items-center gap-2">
                {product.tags?.includes('hit') && (
                  <span className="px-2.5 py-1 rounded-full bg-orange-600 text-white text-xs font-bold flex items-center gap-1 shadow-2xs">
                    <Flame className="w-3.5 h-3.5" /> Хит продаж
                  </span>
                )}
                {product.tags?.includes('new') && (
                  <span className="px-2.5 py-1 rounded-full bg-amber-500 text-white text-xs font-bold flex items-center gap-1 shadow-2xs">
                    <Sparkles className="w-3.5 h-3.5" /> Новинка
                  </span>
                )}
              </div>

              <button
                onClick={() => setShowNutrition(!showNutrition)}
                className="text-xs text-slate-500 hover:text-slate-900 flex items-center gap-1 font-medium bg-white px-2.5 py-1 rounded-full border border-slate-200 shadow-2xs cursor-pointer"
                title="Пищевая ценность"
              >
                <Info className="w-3.5 h-3.5 text-slate-400" />
                <span>КБЖУ</span>
              </button>
            </div>

            {/* Interactive Pizza Visual Display */}
            <div className="relative my-4 flex items-center justify-center">
              <motion.div
                animate={{
                  scale: isPizza ? (selectedSize === 25 ? 0.85 : selectedSize === 30 ? 1 : 1.15) : 1,
                  rotate: selectedCrust === 'cheese_stuffed' ? 2 : 0,
                }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                className="w-56 h-56 sm:w-64 sm:h-64 rounded-full p-2 bg-white shadow-xl border border-slate-100 overflow-hidden flex items-center justify-center"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover rounded-full"
                  referrerPolicy="no-referrer"
                />
              </motion.div>

              {/* Crust badge if cheese stuffed */}
              {selectedCrust === 'cheese_stuffed' && (
                <div className="absolute -bottom-2 bg-amber-500 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-md animate-bounce">
                  🧀 Сырный борт (+169 ₽)
                </div>
              )}
            </div>

            {/* Nutrition facts toggle card */}
            {showNutrition && product.calories ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full bg-white rounded-2xl p-3 border border-slate-200 text-xs shadow-2xs grid grid-cols-4 gap-2 text-center"
              >
                <div>
                  <div className="text-[10px] text-slate-400 font-medium">Калории</div>
                  <div className="font-bold text-slate-800">{currentCalories} ккал</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-medium">Белки</div>
                  <div className="font-bold text-slate-800">{product.proteins || 11} г</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-medium">Жиры</div>
                  <div className="font-bold text-slate-800">{product.fats || 12} г</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-medium">Углеводы</div>
                  <div className="font-bold text-slate-800">{product.carbs || 28} г</div>
                </div>
              </motion.div>
            ) : (
              <div className="text-center text-xs text-slate-500 font-medium">
                {currentWeight} г • {currentCalories} ккал / 100 г
              </div>
            )}
          </div>

          {/* Right Column: Customization Controls */}
          <div className="w-full md:w-1/2 p-6 flex flex-col justify-between overflow-y-auto max-h-[60vh] md:max-h-[85vh]">
            <div className="space-y-5">
              {/* Title & Description */}
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                  {product.name}
                </h2>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {product.description}
                </p>
              </div>

              {/* Size Selector (If Pizza) */}
              {isPizza && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Размер пиццы
                  </label>
                  <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1.5 rounded-2xl">
                    <button
                      onClick={() => setSelectedSize(25)}
                      className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        selectedSize === 25
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                      id="size-25-btn"
                    >
                      Маленькая 25 см
                    </button>
                    <button
                      onClick={() => setSelectedSize(30)}
                      className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        selectedSize === 30
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                      id="size-30-btn"
                    >
                      Средняя 30 см
                    </button>
                    <button
                      onClick={() => setSelectedSize(35)}
                      className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        selectedSize === 35
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                      id="size-35-btn"
                    >
                      Большая 35 см
                    </button>
                  </div>
                </div>
              )}

              {/* Crust Selector (If Pizza) */}
              {isPizza && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Тип теста
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => setSelectedCrust('traditional')}
                      className={`p-2.5 rounded-2xl border text-xs font-bold text-left transition-all cursor-pointer ${
                        selectedCrust === 'traditional'
                          ? 'border-orange-500 bg-orange-50/50 text-orange-950 ring-1 ring-orange-500'
                          : 'border-slate-200 text-slate-700 hover:border-slate-300 shadow-2xs'
                      }`}
                      id="crust-traditional-btn"
                    >
                      Традиционное
                    </button>
                    <button
                      onClick={() => setSelectedCrust('thin')}
                      className={`p-2.5 rounded-2xl border text-xs font-bold text-left transition-all cursor-pointer ${
                        selectedCrust === 'thin'
                          ? 'border-orange-500 bg-orange-50/50 text-orange-950 ring-1 ring-orange-500'
                          : 'border-slate-200 text-slate-700 hover:border-slate-300 shadow-2xs'
                      }`}
                      id="crust-thin-btn"
                    >
                      Тонкое
                    </button>
                    <button
                      onClick={() => setSelectedCrust('cheese_stuffed')}
                      className={`p-2.5 rounded-2xl border text-xs font-bold text-left transition-all cursor-pointer ${
                        selectedCrust === 'cheese_stuffed'
                          ? 'border-orange-500 bg-orange-50/50 text-orange-950 ring-1 ring-orange-500'
                          : 'border-slate-200 text-slate-700 hover:border-slate-300 shadow-2xs'
                      }`}
                      id="crust-cheese-btn"
                    >
                      <span className="block leading-tight">Сырный борт</span>
                      <span className="text-[10px] text-orange-600 font-extrabold">+169 ₽</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Removable Ingredients */}
              {isPizza && product.removableIngredients && product.removableIngredients.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Убрать ингредиенты
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.removableIngredients.map((ing) => {
                      const isRemoved = removedIngredients.includes(ing);
                      return (
                        <button
                          key={ing}
                          onClick={() => handleToggleRemove(ing)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer flex items-center gap-1.5 ${
                            isRemoved
                              ? 'bg-rose-50 border-rose-200 text-rose-600 line-through'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 shadow-2xs'
                          }`}
                        >
                          {isRemoved ? <X className="w-3 h-3" /> : <Minus className="w-3 h-3 text-slate-400" />}
                          <span>{ing}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Extra Toppings */}
              {isPizza && product.extraToppingsAvailable && product.extraToppingsAvailable.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Добавить по вкусу
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {product.extraToppingsAvailable.slice(0, 6).map((topping) => {
                      const isAdded = addedToppings.some((t) => t.id === topping.id);
                      return (
                        <button
                          key={topping.id}
                          onClick={() => handleToggleTopping(topping)}
                          className={`p-2.5 rounded-2xl border text-xs font-medium text-left transition-all flex items-center justify-between cursor-pointer ${
                            isAdded
                              ? 'border-orange-500 bg-orange-50 text-slate-900 ring-1 ring-orange-500 font-bold shadow-2xs'
                              : 'border-slate-200 text-slate-700 hover:border-slate-300 shadow-2xs'
                          }`}
                        >
                          <div className="flex flex-col">
                            <span className="truncate">{topping.name}</span>
                            <span className="text-[11px] text-orange-600 font-bold">+{topping.price} ₽</span>
                          </div>
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                            isAdded ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-400'
                          }`}>
                            {isAdded ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Combo Set details if combo */}
              {product.comboItems && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Состав набора
                  </label>
                  <ul className="space-y-1.5 bg-slate-50 p-3 rounded-2xl border border-slate-200/80 text-xs text-slate-700 shadow-2xs">
                    {product.comboItems.map((item, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Bottom Actions Bar */}
            <div className="pt-4 border-t border-slate-200 mt-6 flex items-center justify-between gap-3">
              {/* Quantity Counter */}
              <div className="flex items-center bg-slate-100 rounded-2xl p-1 shrink-0">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-xl bg-white hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                  aria-label="Уменьшить количество"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center text-xs font-black text-slate-900">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-8 h-8 rounded-xl bg-white hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                  aria-label="Увеличить количество"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Add to Cart Submit Button */}
              <button
                onClick={handleAddToCart}
                className="flex-grow py-3.5 px-6 bg-orange-500 hover:bg-orange-600 active:scale-98 text-white rounded-2xl font-black text-sm shadow-md shadow-orange-500/25 transition-all flex items-center justify-between cursor-pointer"
                id="modal-add-to-cart-btn"
              >
                <span>Добавить в корзину</span>
                <span className="border-l border-white/20 pl-3">
                  {(calculatedUnitPrice * quantity).toLocaleString('ru-RU')} ₽
                </span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
