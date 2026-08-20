import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, Check, Pizza as PizzaIcon, Plus, Flame } from 'lucide-react';
import { ProductItem, PizzaSize, CrustType, ExtraIngredient } from '../types';
import { useCart } from '../context/CartContext';

interface PizzaBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SAUCES = [
  { id: 'sauce_tomato', name: 'Томатный San Marzano', price: 0, desc: 'Классический итальянский с базиликом' },
  { id: 'sauce_creamy', name: 'Сливочный Ранч', price: 29, desc: 'Нежные сливки с чесноком и травами' },
  { id: 'sauce_bbq', name: 'Дымный BBQ', price: 39, desc: 'Копченый с карамельными нотками' },
  { id: 'sauce_pesto', name: 'Зеленый Песто', price: 59, desc: 'Базилик, кедровые орешки и оливковое масло' },
];

const CHEESES = [
  { id: 'b_mozzarella', name: 'Сливочная Моцарелла', price: 99, defaultSelected: true },
  { id: 'b_cheddar', name: 'Чеддер', price: 89 },
  { id: 'b_parmesan', name: 'Пармезан 12 мес.', price: 119 },
  { id: 'b_blue', name: 'Дор Блю с плесенью', price: 129 },
  { id: 'b_feta', name: 'Мягкая Фета', price: 89 },
];

const MEATS = [
  { id: 'b_pepperoni', name: 'Пикантная Пепперони', price: 109 },
  { id: 'b_bacon', name: 'Хрустящий бекон', price: 99 },
  { id: 'b_chicken', name: 'Филе цыпленка су-вид', price: 89 },
  { id: 'b_ham', name: 'Ветчина из индейки', price: 89 },
  { id: 'b_chorizo', name: 'Острая Чоризо', price: 109 },
  { id: 'b_salmon', name: 'Филе слабосоленого лосося', price: 179 },
];

const VEGGIES = [
  { id: 'b_mushrooms', name: 'Свежие шампиньоны', price: 69 },
  { id: 'b_cherry', name: 'Томаты черри', price: 69 },
  { id: 'b_jalapeno', name: 'Острый халапеньо 🌶️', price: 59 },
  { id: 'b_olives', name: 'Итальянские маслины', price: 59 },
  { id: 'b_peppers', name: 'Сладкий болгарский перец', price: 59 },
  { id: 'b_pineapple', name: 'Кусочки сочного ананаса', price: 69 },
  { id: 'b_basil', name: 'Свежий зеленый базилик', price: 49 },
];

export const PizzaBuilderModal: React.FC<PizzaBuilderModalProps> = ({ isOpen, onClose }) => {
  const { addItem } = useCart();

  const [customName, setCustomName] = useState('Пицца по моему рецепту');
  const [size, setSize] = useState<PizzaSize>(30);
  const [crust, setCrust] = useState<CrustType>('traditional');
  const [selectedSauce, setSelectedSauce] = useState(SAUCES[0]);
  const [selectedCheeses, setSelectedCheeses] = useState<string[]>(['b_mozzarella']);
  const [selectedMeats, setSelectedMeats] = useState<string[]>(['b_pepperoni']);
  const [selectedVeggies, setSelectedVeggies] = useState<string[]>(['b_mushrooms']);

  if (!isOpen) return null;

  // Pricing calculation
  const basePriceBySize = size === 25 ? 320 : size === 30 ? 420 : 540;
  const crustPrice = crust === 'cheese_stuffed' ? 169 : 0;
  const saucePrice = selectedSauce.price;

  const cheesePrice = selectedCheeses.reduce((sum, id) => {
    const item = CHEESES.find((c) => c.id === id);
    return sum + (item?.price || 0);
  }, 0);

  const meatsPrice = selectedMeats.reduce((sum, id) => {
    const item = MEATS.find((m) => m.id === id);
    return sum + (item?.price || 0);
  }, 0);

  const veggiesPrice = selectedVeggies.reduce((sum, id) => {
    const item = VEGGIES.find((v) => v.id === id);
    return sum + (item?.price || 0);
  }, 0);

  const totalPrice = basePriceBySize + crustPrice + saucePrice + cheesePrice + meatsPrice + veggiesPrice;

  const toggleItem = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, id: string) => {
    setList((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleCreateAndAdd = () => {
    // Generate ingredients summary description
    const cheeseNames = CHEESES.filter((c) => selectedCheeses.includes(c.id)).map((c) => c.name);
    const meatNames = MEATS.filter((m) => selectedMeats.includes(m.id)).map((m) => m.name);
    const vegNames = VEGGIES.filter((v) => selectedVeggies.includes(v.id)).map((v) => v.name);
    const allIngredients = [selectedSauce.name, ...cheeseNames, ...meatNames, ...vegNames];

    const customProduct: ProductItem = {
      id: 'custom_pizza_' + Date.now(),
      name: customName.trim() || 'Авторская пицца',
      category: 'pizzas',
      description: allIngredients.join(', '),
      price: totalPrice,
      image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?q=80&w=800&auto=format&fit=crop',
      tags: ['new'],
      rating: 5.0,
      weight: 460 + allIngredients.length * 20,
      calories: 280,
      isCustomizable: false,
    };

    addItem(customProduct, 1, {
      size,
      crust,
      addedToppings: [],
      removedIngredients: [],
    });

    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative bg-white w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col z-10 border border-slate-200"
          id="pizza-builder-modal"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-xs">
                <Sparkles className="w-5 h-5 text-yellow-200" />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-900 leading-tight">Конструктор пиццы PizzaHub</h2>
                <p className="text-xs text-slate-500">Соберите свой уникальный вкус из свежих ингредиентов</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors cursor-pointer border border-slate-200 shadow-2xs"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Content Area */}
          <div className="p-6 overflow-y-auto space-y-6 flex-grow">
            {/* Custom Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Название вашего шедевра
              </label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Например: Любимая от шефа"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white shadow-2xs"
                id="builder-name-input"
              />
            </div>

            {/* Size & Crust */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  1. Размер основы
                </label>
                <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1 rounded-2xl">
                  <button
                    onClick={() => setSize(25)}
                    className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      size === 25 ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    25 см
                  </button>
                  <button
                    onClick={() => setSize(30)}
                    className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      size === 30 ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    30 см
                  </button>
                  <button
                    onClick={() => setSize(35)}
                    className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      size === 35 ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    35 см
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  2. Тесто и бортик
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setCrust('traditional')}
                    className={`py-2 px-2 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                      crust === 'traditional' ? 'border-orange-500 bg-orange-50 text-orange-950 ring-1 ring-orange-500' : 'border-slate-200 text-slate-700 hover:border-slate-300 shadow-2xs'
                    }`}
                  >
                    Традиц.
                  </button>
                  <button
                    onClick={() => setCrust('thin')}
                    className={`py-2 px-2 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                      crust === 'thin' ? 'border-orange-500 bg-orange-50 text-orange-950 ring-1 ring-orange-500' : 'border-slate-200 text-slate-700 hover:border-slate-300 shadow-2xs'
                    }`}
                  >
                    Тонкое
                  </button>
                  <button
                    onClick={() => setCrust('cheese_stuffed')}
                    className={`py-2 px-2 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                      crust === 'cheese_stuffed' ? 'border-orange-500 bg-orange-50 text-orange-950 ring-1 ring-orange-500' : 'border-slate-200 text-slate-700 hover:border-slate-300 shadow-2xs'
                    }`}
                  >
                    Сырный борт (+169 ₽)
                  </button>
                </div>
              </div>
            </div>

            {/* Base Sauce */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                3. Соус основы (выберите 1)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
                {SAUCES.map((s) => {
                  const isSel = selectedSauce.id === s.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setSelectedSauce(s)}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        isSel
                          ? 'border-orange-500 bg-orange-50/70 text-slate-900 ring-1 ring-orange-500 shadow-2xs'
                          : 'border-slate-200 text-slate-700 hover:border-slate-300 shadow-2xs'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold">{s.name}</span>
                        {s.price > 0 && <span className="text-[10px] text-orange-600 font-bold">+{s.price} ₽</span>}
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5">{s.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cheeses */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                4. Сыры
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                {CHEESES.map((cheese) => {
                  const isSel = selectedCheeses.includes(cheese.id);
                  return (
                    <button
                      key={cheese.id}
                      onClick={() => toggleItem(selectedCheeses, setSelectedCheeses, cheese.id)}
                      className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        isSel
                          ? 'border-orange-500 bg-orange-50 text-slate-900 font-bold ring-1 ring-orange-500 shadow-2xs'
                          : 'border-slate-200 text-slate-700 hover:border-slate-300 shadow-2xs'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs truncate">{cheese.name}</span>
                        {isSel && <Check className="w-3.5 h-3.5 text-orange-600 shrink-0" />}
                      </div>
                      <span className="text-[10px] text-orange-600 font-bold">+{cheese.price} ₽</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Meats */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                5. Мясо, птица и рыба
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {MEATS.map((meat) => {
                  const isSel = selectedMeats.includes(meat.id);
                  return (
                    <button
                      key={meat.id}
                      onClick={() => toggleItem(selectedMeats, setSelectedMeats, meat.id)}
                      className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        isSel
                          ? 'border-orange-500 bg-orange-50 text-slate-900 font-bold ring-1 ring-orange-500 shadow-2xs'
                          : 'border-slate-200 text-slate-700 hover:border-slate-300 shadow-2xs'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs truncate">{meat.name}</span>
                        {isSel && <Check className="w-3.5 h-3.5 text-orange-600 shrink-0" />}
                      </div>
                      <span className="text-[10px] text-orange-600 font-bold">+{meat.price} ₽</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Veggies */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                6. Овощи, грибы и зелень
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {VEGGIES.map((veg) => {
                  const isSel = selectedVeggies.includes(veg.id);
                  return (
                    <button
                      key={veg.id}
                      onClick={() => toggleItem(selectedVeggies, setSelectedVeggies, veg.id)}
                      className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        isSel
                          ? 'border-orange-500 bg-orange-50 text-slate-900 font-bold ring-1 ring-orange-500 shadow-2xs'
                          : 'border-slate-200 text-slate-700 hover:border-slate-300 shadow-2xs'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs truncate">{veg.name}</span>
                        {isSel && <Check className="w-3.5 h-3.5 text-orange-600 shrink-0" />}
                      </div>
                      <span className="text-[10px] text-orange-600 font-bold">+{veg.price} ₽</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Footer Bar */}
          <div className="p-4 sm:p-6 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-4">
            <div>
              <div className="text-xs text-slate-500">Итоговая стоимость авторской пиццы:</div>
              <div className="text-2xl font-black text-slate-900 leading-tight">
                {totalPrice.toLocaleString('ru-RU')} ₽
              </div>
            </div>

            <button
              onClick={handleCreateAndAdd}
              className="py-3 px-6 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-black text-sm rounded-2xl shadow-md shadow-orange-500/25 transition-all flex items-center gap-2 cursor-pointer"
              id="builder-submit-btn"
            >
              <Plus className="w-4 h-4" />
              <span>Добавить свой рецепт в корзину</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
