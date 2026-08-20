import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  CheckCircle2, 
  Flame, 
  Package, 
  Bike, 
  Clock, 
  Phone, 
  MapPin, 
  RotateCcw, 
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Order, OrderStatus } from '../types';
import { PRODUCTS } from '../data/mockData';

interface OrderTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetOrder?: Order | null;
}

export const OrderTrackerModal: React.FC<OrderTrackerModalProps> = ({
  isOpen,
  onClose,
  targetOrder,
}) => {
  const { activeOrder, orders } = useAuth();
  const { addItem, setIsCartOpen, setToastMessage } = useCart();

  const currentOrder = targetOrder || activeOrder || orders[0];

  const [timeLeftMinutes, setTimeLeftMinutes] = useState(28);

  useEffect(() => {
    if (!currentOrder || currentOrder.status === 'delivered') return;
    const interval = setInterval(() => {
      setTimeLeftMinutes((prev) => Math.max(1, prev - 1));
    }, 15000);
    return () => clearInterval(interval);
  }, [currentOrder]);

  if (!isOpen || !currentOrder) return null;

  const steps: { status: OrderStatus; label: string; desc: string; icon: React.ReactNode }[] = [
    {
      status: 'created',
      label: 'Принят рестораном',
      desc: 'Проверяем детали и начинаем раскатку теста',
      icon: <CheckCircle2 className="w-5 h-5" />,
    },
    {
      status: 'baking',
      label: 'Выпекается в печи 380°C',
      desc: 'Натуральные сыры и соусы плавятся до золотистой корочки',
      icon: <Flame className="w-5 h-5 text-orange-500" />,
    },
    {
      status: 'packing',
      label: 'Упаковка в термосумку',
      desc: 'Сохраняем пышность и хруст корочки горячими',
      icon: <Package className="w-5 h-5 text-amber-500" />,
    },
    {
      status: 'delivering',
      label: 'Курьер мчится к вам',
      desc: 'Горячая пицца уже в пути!',
      icon: <Bike className="w-5 h-5 text-emerald-500" />,
    },
    {
      status: 'delivered',
      label: 'Доставлен',
      desc: 'Приятного аппетита! Оцените качество блюд',
      icon: <Sparkles className="w-5 h-5 text-yellow-500" />,
    },
  ];

  const getStepIndex = (status: OrderStatus) => {
    switch (status) {
      case 'created': return 0;
      case 'baking': return 1;
      case 'packing': return 2;
      case 'delivering': return 3;
      case 'delivered': return 4;
      default: return 0;
    }
  };

  const currentStepIndex = getStepIndex(currentOrder.status);

  const handleReorder = () => {
    // Re-add items to cart
    currentOrder.items.forEach((item) => {
      const originalProduct = PRODUCTS.find((p) => p.name === item.name) || PRODUCTS[0];
      addItem(originalProduct, item.quantity);
    });
    onClose();
    setIsCartOpen(true);
    setToastMessage('Товары из заказа добавлены в вашу корзину!');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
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
          className="relative bg-white w-full max-w-2xl max-h-[90vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col z-10 my-auto border border-slate-200"
          id="order-tracker-modal"
        >
          {/* Header */}
          <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between bg-gradient-to-r from-slate-900 to-slate-800 text-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-orange-500/20 text-orange-400 border border-orange-500/40 flex items-center justify-center">
                <Bike className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-black text-white">Заказ {currentOrder.orderNumber}</h2>
                  <span className="px-2 py-0.5 rounded-md bg-orange-500/30 text-orange-300 text-[10px] font-bold">
                    {currentOrder.status === 'delivered' ? 'Доставлен' : 'В обработке'}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {currentOrder.deliveryType === 'courier' ? 'Курьерская доставка' : 'Самовывоз'}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 overflow-y-auto space-y-6 flex-grow">
            {/* Live Countdown & status message */}
            {currentOrder.status !== 'delivered' ? (
              <div className="bg-gradient-to-r from-orange-500 to-amber-500 rounded-2xl p-5 text-white shadow-md flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-white/80 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Clock className="w-4 h-4" /> Примерное время прибытия
                  </div>
                  <div className="text-2xl sm:text-3xl font-black">
                    ~{timeLeftMinutes} минут
                  </div>
                  <div className="text-xs text-white/90 mt-1">
                    Печем из свежего теста при температуре 380°C
                  </div>
                </div>

                <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl animate-bounce">
                  🍕
                </div>
              </div>
            ) : (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-emerald-900">Заказ успешно доставлен!</h3>
                  <p className="text-xs text-emerald-700">Спасибо, что выбираете PizzaHub. Приятного аппетита!</p>
                </div>
              </div>
            )}

            {/* Stepper Timeline */}
            <div className="space-y-4 pt-2">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Статус приготовления и доставки
              </h3>

              <div className="space-y-4 relative before:absolute before:left-5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
                {steps.map((step, idx) => {
                  const isDone = idx < currentStepIndex;
                  const isCurrent = idx === currentStepIndex;
                  const isPending = idx > currentStepIndex;

                  return (
                    <div key={step.status} className="relative flex items-start gap-4 z-10">
                      {/* Step marker icon */}
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all ${
                          isDone
                            ? 'bg-emerald-500 text-white shadow-md'
                            : isCurrent
                            ? 'bg-orange-500 text-white ring-4 ring-orange-100 shadow-md animate-pulse'
                            : 'bg-slate-100 text-slate-400 border border-slate-200'
                        }`}
                      >
                        {isDone ? <CheckCircle2 className="w-5 h-5" /> : step.icon}
                      </div>

                      {/* Step text */}
                      <div className="pt-1.5 flex-1">
                        <div className="flex items-center justify-between">
                          <h4
                            className={`text-xs sm:text-sm font-bold ${
                              isCurrent
                                ? 'text-orange-600'
                                : isDone
                                ? 'text-slate-900'
                                : 'text-slate-400'
                            }`}
                          >
                            {step.label}
                          </h4>
                          {isCurrent && (
                            <span className="text-[10px] bg-orange-100 text-orange-700 font-extrabold px-2 py-0.5 rounded-full">
                              Сейчас
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Courier Info Card (If delivering) */}
            {currentOrder.courierName && (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between shadow-2xs">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-orange-100 text-orange-700 font-black text-sm flex items-center justify-center border border-orange-200">
                    {currentOrder.courierName[0]}
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Ваш курьер</div>
                    <div className="text-sm font-bold text-slate-900">{currentOrder.courierName}</div>
                    <div className="text-[11px] text-emerald-600 font-semibold">Рейтинг: ⭐ 4.98 (500+ доставок)</div>
                  </div>
                </div>

                <a
                  href={`tel:${currentOrder.courierPhone || '88005553535'}`}
                  className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 flex items-center gap-1.5 transition-colors shadow-2xs"
                >
                  <Phone className="w-3.5 h-3.5 text-orange-500" />
                  <span>Позвонить</span>
                </a>
              </div>
            )}

            {/* Delivery address & items summary */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3 shadow-2xs">
              {currentOrder.address && (
                <div className="flex items-start gap-2.5 text-xs text-slate-700">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-900">Адрес доставки: </span>
                    <span>{currentOrder.address}</span>
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-slate-200/80 space-y-1.5">
                <div className="text-xs font-bold text-slate-700">Состав заказа:</div>
                {currentOrder.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-xs text-slate-600">
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-semibold text-slate-900">{item.price} ₽</span>
                  </div>
                ))}
                <div className="pt-2 border-t border-slate-200 flex justify-between text-xs font-black text-slate-900">
                  <span>Итого:</span>
                  <span>{currentOrder.total} ₽</span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
            >
              Закрыть
            </button>

            <button
              onClick={handleReorder}
              className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-md shadow-orange-500/20 cursor-pointer"
              id="reorder-btn"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Повторить заказ</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
