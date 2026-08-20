import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  Sparkles, 
  ArrowRight, 
  Percent, 
  Coins, 
  Flame, 
  Check, 
  AlertCircle 
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { PRODUCTS } from '../data/mockData';

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    setIsCheckoutOpen,
    cartItems,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
    deliveryFee,
    freeDeliveryThreshold,
    amountUntilFreeDelivery,
    appliedPromo,
    applyPromoCode,
    removePromoCode,
    promoDiscount,
    useBonus,
    setUseBonus,
    bonusDiscount,
    totalPrice,
    addItem,
  } = useCart();

  const { user } = useAuth();
  const [promoInput, setPromoInput] = useState('');
  const [promoStatus, setPromoStatus] = useState<{ isError?: boolean; text?: string } | null>(null);

  if (!isCartOpen) return null;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const res = applyPromoCode(promoInput);
    if (res.success) {
      setPromoStatus({ isError: false, text: res.message });
      setPromoInput('');
    } else {
      setPromoStatus({ isError: true, text: res.message });
    }
  };

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  // Quick upsell items (sauces & drinks)
  const upsellItems = PRODUCTS.filter(
    (p) => (p.category === 'sauces' || p.category === 'drinks') && !cartItems.some((ci) => ci.product.id === p.id)
  ).slice(0, 4);

  const deliveryProgressPercent = Math.min(
    100,
    Math.round((subtotal / freeDeliveryThreshold) * 100)
  );

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsCartOpen(false)}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        />

        <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 250 }}
            className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between"
            id="cart-drawer-panel"
          >
            {/* Header */}
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/80">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-2xs">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-black text-slate-900">
                  Корзина ({cartItems.reduce((acc, i) => acc + i.quantity, 0)})
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {cartItems.length > 0 && (
                  <button
                    onClick={clearCart}
                    className="text-xs text-slate-400 hover:text-red-600 transition-colors px-2 py-1 rounded-lg hover:bg-red-50 flex items-center gap-1 cursor-pointer"
                    id="cart-clear-all-btn"
                    title="Очистить корзину"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Очистить</span>
                  </button>
                )}
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 text-slate-600 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer shadow-2xs"
                  id="cart-drawer-close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Free Delivery Bar */}
            {cartItems.length > 0 && (
              <div className="bg-orange-50/80 px-5 py-2.5 border-b border-orange-100">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-800 mb-1.5">
                  {amountUntilFreeDelivery > 0 ? (
                    <span>
                      До бесплатной доставки: <strong className="text-orange-600">{amountUntilFreeDelivery} ₽</strong>
                    </span>
                  ) : (
                    <span className="text-emerald-700 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> Бесплатная доставка активна!
                    </span>
                  )}
                  <span className="text-[11px] text-slate-500">{deliveryProgressPercent}%</span>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${
                      deliveryProgressPercent >= 100 ? 'bg-emerald-500' : 'bg-orange-500'
                    }`}
                    style={{ width: `${deliveryProgressPercent}%` }}
                  />
                </div>
              </div>
            )}

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
                  <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center text-slate-300 mb-4">
                    <ShoppingBag className="w-10 h-10" />
                  </div>
                  <h3 className="text-base font-bold text-slate-800 mb-1">Ваша корзина пуста</h3>
                  <p className="text-xs text-slate-500 max-w-xs mb-6">
                    Выберите аппетитную пиццу с хрустящей корочкой или вкусные закуски из нашего меню
                  </p>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
                  >
                    Перейти в меню
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-3" id="cart-items-container">
                    {cartItems.map((item) => (
                      <div
                        key={item.cartItemId}
                        className="bg-slate-50 border border-slate-200/90 rounded-2xl p-3.5 flex gap-3 transition-all hover:border-slate-300 shadow-2xs"
                        id={`cart-item-${item.cartItemId}`}
                      >
                        {/* Image */}
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-white shrink-0 border border-slate-200">
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>

                        {/* Details */}
                        <div className="flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="text-xs font-bold text-slate-900 leading-tight">
                                {item.product.name}
                              </h4>
                              <button
                                onClick={() => removeItem(item.cartItemId)}
                                className="text-slate-400 hover:text-red-500 p-1 rounded-md transition-colors cursor-pointer"
                                title="Удалить позицию"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Options summary */}
                            {item.options && (
                              <div className="text-[11px] text-slate-500 mt-0.5 space-y-0.5">
                                {item.options.size && (
                                  <div>
                                    {item.options.size} см •{' '}
                                    {item.options.crust === 'cheese_stuffed'
                                      ? 'Сырный борт'
                                      : item.options.crust === 'thin'
                                      ? 'Тонкое тесто'
                                      : 'Традиционное тесто'}
                                  </div>
                                )}
                                {item.options.addedToppings && item.options.addedToppings.length > 0 && (
                                  <div className="text-orange-700 font-medium truncate">
                                    + {item.options.addedToppings.map((t) => t.name).join(', ')}
                                  </div>
                                )}
                                {item.options.removedIngredients && item.options.removedIngredients.length > 0 && (
                                  <div className="text-red-600 line-through truncate">
                                    без {item.options.removedIngredients.join(', ')}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Price & Quantity stepper */}
                          <div className="flex items-center justify-between pt-2 mt-1 border-t border-slate-200/60">
                            <span className="text-sm font-black text-slate-900">
                              {(item.unitPrice * item.quantity).toLocaleString('ru-RU')} ₽
                            </span>

                            <div className="flex items-center bg-white rounded-xl border border-slate-200 p-0.5 shadow-2xs">
                              <button
                                onClick={() => updateQuantity(item.cartItemId, -1)}
                                className="w-6 h-6 rounded-lg text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-6 text-center text-xs font-bold text-slate-900">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(item.cartItemId, 1)}
                                className="w-6 h-6 rounded-lg text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Upsell / Add-ons section */}
                  {upsellItems.length > 0 && (
                    <div className="pt-3">
                      <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        Добавить к заказу
                      </h4>
                      <div className="grid grid-cols-2 gap-2">
                        {upsellItems.map((item) => (
                          <div
                            key={item.id}
                            className="bg-slate-50 border border-slate-200 rounded-xl p-2 flex items-center justify-between gap-2 shadow-2xs"
                          >
                            <div className="flex items-center gap-2 overflow-hidden">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-9 h-9 rounded-lg object-cover shrink-0 border border-slate-200"
                                referrerPolicy="no-referrer"
                              />
                              <div className="truncate">
                                <div className="text-[11px] font-bold text-slate-900 truncate">
                                  {item.name}
                                </div>
                                <div className="text-[10px] text-orange-600 font-black">
                                  {item.price} ₽
                                </div>
                              </div>
                            </div>
                            <button
                              onClick={() => addItem(item, 1)}
                              className="w-6 h-6 rounded-lg bg-orange-100 text-orange-600 hover:bg-orange-500 hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                              title="Добавить"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Promo Code Input */}
                  <div className="pt-2">
                    <form onSubmit={handleApplyPromo} className="flex gap-2">
                      <div className="relative flex-1">
                        <input
                          type="text"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                          placeholder="Промокод (напр. HUB10, FIRST)"
                          className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold uppercase focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                          id="cart-promo-input"
                        />
                        <Percent className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-2xs"
                      >
                        Применить
                      </button>
                    </form>

                    {promoStatus && (
                      <div
                        className={`mt-2 text-xs flex items-center gap-1.5 ${
                          promoStatus.isError ? 'text-red-600' : 'text-emerald-700'
                        }`}
                      >
                        {promoStatus.isError ? (
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <Check className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>{promoStatus.text}</span>
                      </div>
                    )}

                    {appliedPromo && (
                      <div className="mt-2 bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 flex items-center justify-between shadow-2xs">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          <div>
                            <div className="text-xs font-bold text-emerald-900">
                              Промокод: {appliedPromo.code}
                            </div>
                            <div className="text-[10px] text-emerald-700">
                              {appliedPromo.description}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={removePromoCode}
                          className="text-xs text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Bonus points redemption switch */}
                  {user && user.bonusPoints > 0 && (
                    <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl p-3 flex items-center justify-between shadow-2xs">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-amber-400 text-amber-950 flex items-center justify-center font-bold text-xs shadow-2xs">
                          🪙
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">
                            Списать бонусы
                          </div>
                          <div className="text-[10px] text-slate-500">
                            Доступно: <strong>{user.bonusPoints} Б</strong> (1 Б = 1 ₽)
                          </div>
                        </div>
                      </div>

                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={useBonus}
                          onChange={(e) => setUseBonus(e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-slate-300 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
                      </label>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Bottom Checkout Section */}
            {cartItems.length > 0 && (
              <div className="p-5 border-t border-slate-200 bg-slate-50/90 space-y-3">
                {/* Cost Breakdown */}
                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Сумма товаров:</span>
                    <span className="font-semibold text-slate-900">{subtotal.toLocaleString('ru-RU')} ₽</span>
                  </div>

                  {promoDiscount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-medium">
                      <span>Скидка по промокоду:</span>
                      <span>-{promoDiscount.toLocaleString('ru-RU')} ₽</span>
                    </div>
                  )}

                  {bonusDiscount > 0 && (
                    <div className="flex justify-between text-amber-600 font-medium">
                      <span>Списано бонусов:</span>
                      <span>-{bonusDiscount.toLocaleString('ru-RU')} ₽</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>Доставка:</span>
                    <span className="font-semibold text-slate-900">
                      {deliveryFee === 0 ? (
                        <strong className="text-emerald-600">Бесплатно</strong>
                      ) : (
                        `${deliveryFee} ₽`
                      )}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
                    <span className="text-sm font-black text-slate-900">Итого:</span>
                    <div className="text-right">
                      <div className="text-xl font-black text-slate-900 leading-none">
                        {totalPrice.toLocaleString('ru-RU')} ₽
                      </div>
                      <div className="text-[10px] text-amber-600 font-bold mt-0.5">
                        +будет начислено {Math.round(totalPrice * 0.05)} бонусов
                      </div>
                    </div>
                  </div>
                </div>

                {/* Checkout Submit Button */}
                <button
                  onClick={handleProceedToCheckout}
                  className="w-full py-3.5 px-5 bg-orange-500 hover:bg-orange-600 active:scale-98 text-white rounded-2xl font-black text-sm shadow-lg shadow-orange-500/25 transition-all flex items-center justify-between cursor-pointer"
                  id="cart-proceed-checkout-btn"
                >
                  <span>Оформить заказ</span>
                  <div className="flex items-center gap-1">
                    <span>{totalPrice.toLocaleString('ru-RU')} ₽</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
};
