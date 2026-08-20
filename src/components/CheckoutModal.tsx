import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  MapPin, 
  Clock, 
  CreditCard, 
  Banknote, 
  QrCode, 
  CheckCircle2, 
  Store, 
  Bike, 
  ArrowLeft,
  Coins,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { RESTAURANT_LOCATIONS } from '../data/mockData';
import { Order, OrderItemSummary } from '../types';

export const CheckoutModal: React.FC = () => {
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    cartItems,
    subtotal,
    deliveryFee,
    promoDiscount,
    bonusDiscount,
    totalPrice,
    appliedPromo,
    clearCart,
    setToastMessage,
  } = useCart();

  const { user, addOrder, setActiveOrder } = useAuth();

  const [deliveryType, setDeliveryType] = useState<'courier' | 'pickup'>('courier');
  const [selectedPickupLoc, setSelectedPickupLoc] = useState(RESTAURANT_LOCATIONS[0].id);

  // Address fields
  const defaultUserAddr = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];
  const [street, setStreet] = useState(defaultUserAddr ? `${defaultUserAddr.street}, ${defaultUserAddr.house}` : 'ул. Тверская, 14');
  const [apartment, setApartment] = useState(defaultUserAddr?.apartment || '48');
  const [entrance, setEntrance] = useState(defaultUserAddr?.entrance || '2');
  const [floor, setFloor] = useState(defaultUserAddr?.floor || '6');
  const [intercom, setIntercom] = useState(defaultUserAddr?.intercom || '48К');
  const [comment, setComment] = useState(defaultUserAddr?.comment || '');

  // Contact Info
  const [name, setName] = useState(user?.name || 'Александр');
  const [phone, setPhone] = useState(user?.phone || '+7 (999) 450-12-34');

  // Time & Payment
  const [timing, setTiming] = useState<'asap' | 'scheduled'>('asap');
  const [scheduledTime, setScheduledTime] = useState('19:30');
  const [paymentMethod, setPaymentMethod] = useState<'card_online' | 'card_courier' | 'cash' | 'sbp'>('card_online');
  const [cashChangeAmount, setCashChangeAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isCheckoutOpen) return null;

  const handleSelectSavedAddress = (addrId: string) => {
    const found = user?.addresses.find((a) => a.id === addrId);
    if (found) {
      setStreet(`${found.street}, ${found.house}`);
      setApartment(found.apartment || '');
      setEntrance(found.entrance || '');
      setFloor(found.floor || '');
      setIntercom(found.intercom || '');
      setComment(found.comment || '');
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Trigger celebratory confetti
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FF5722', '#FF9800', '#4CAF50', '#FFC107'],
      });
    } catch {
      // ignore
    }

    const fullAddress = deliveryType === 'courier'
      ? `${street}${apartment ? `, кв./оф. ${apartment}` : ''}${entrance ? `, подъезд ${entrance}` : ''}${floor ? `, эт. ${floor}` : ''}${intercom ? `, домофон ${intercom}` : ''}`
      : undefined;

    const pickupLocationObj = RESTAURANT_LOCATIONS.find((l) => l.id === selectedPickupLoc);

    const orderItems: OrderItemSummary[] = cartItems.map((item) => {
      let details = '';
      if (item.options?.size) {
        details += `${item.options.size} см, `;
        details += item.options.crust === 'cheese_stuffed' ? 'Сырный борт' : 'Традиционное';
      }
      if (item.options?.addedToppings && item.options.addedToppings.length > 0) {
        details += ` (+ ${item.options.addedToppings.map((t) => t.name).join(', ')})`;
      }
      return {
        name: item.product.name,
        quantity: item.quantity,
        price: item.unitPrice * item.quantity,
        details: details || undefined,
        image: item.product.image,
      };
    });

    const newOrder: Order = {
      id: 'ord_' + Date.now(),
      orderNumber: `PH-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      status: 'created',
      items: orderItems,
      deliveryType,
      address: fullAddress,
      pickupLocation: deliveryType === 'pickup' ? pickupLocationObj?.address : undefined,
      deliveryTime: timing === 'asap' ? '30–40 минут' : `Сегодня к ${scheduledTime}`,
      paymentMethod,
      subtotal,
      discount: promoDiscount,
      deliveryFee: deliveryType === 'courier' ? deliveryFee : 0,
      bonusUsed: bonusDiscount,
      total: totalPrice,
      bonusEarned: Math.round(totalPrice * 0.05),
      comment: comment || undefined,
      courierName: 'Дмитрий С.',
      courierPhone: '+7 (916) 777-12-89',
    };

    setTimeout(() => {
      addOrder(newOrder);
      setActiveOrder(newOrder);
      clearCart();
      setIsSubmitting(false);
      setIsCheckoutOpen(false);
      setToastMessage(`🎉 Заказ ${newOrder.orderNumber} успешно принят! Шеф-повар уже начал готовить!`);
    }, 600);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsCheckoutOpen(false)}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative bg-white w-full max-w-3xl max-h-[90vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col z-10 my-auto border border-slate-200"
          id="checkout-modal"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsCheckoutOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
                title="Назад"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h2 className="text-lg font-black text-slate-900 leading-tight">Оформление заказа</h2>
                <p className="text-xs text-slate-500">Заполните данные для быстрой и горячей доставки</p>
              </div>
            </div>

            <button
              onClick={() => setIsCheckoutOpen(false)}
              className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer shadow-2xs"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Checkout Form */}
          <form onSubmit={handlePlaceOrder} className="p-6 overflow-y-auto space-y-6 flex-grow">
            {/* Delivery Type Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Способ получения
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDeliveryType('courier')}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                    deliveryType === 'courier'
                      ? 'border-orange-500 bg-orange-50/60 ring-2 ring-orange-500'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                  id="checkout-type-courier"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    deliveryType === 'courier' ? 'bg-orange-500 text-white shadow-2xs' : 'bg-slate-100 text-slate-600'
                  }`}>
                    <Bike className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-slate-900">Доставка курьером</div>
                    <div className="text-[11px] text-slate-500">Привезем за 30-40 мин</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryType('pickup')}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                    deliveryType === 'pickup'
                      ? 'border-orange-500 bg-orange-50/60 ring-2 ring-orange-500'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                  id="checkout-type-pickup"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    deliveryType === 'pickup' ? 'bg-orange-500 text-white shadow-2xs' : 'bg-slate-100 text-slate-600'
                  }`}>
                    <Store className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-slate-900">Самовывоз</div>
                    <div className="text-[11px] text-slate-500">Из пиццерии со скидкой</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Address Details */}
            {deliveryType === 'courier' ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Адрес доставки
                  </label>

                  {/* Saved addresses selector */}
                  {user && user.addresses.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-slate-400">Сохраненные:</span>
                      {user.addresses.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => handleSelectSavedAddress(a.id)}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-orange-50 hover:text-orange-600 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors cursor-pointer"
                        >
                          {a.title}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="relative">
                  <input
                    type="text"
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="Улица, дом, корпус"
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white shadow-2xs"
                    id="checkout-street-input"
                  />
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <input
                    type="text"
                    value={apartment}
                    onChange={(e) => setApartment(e.target.value)}
                    placeholder="Кв. / Офис"
                    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500 shadow-2xs"
                  />
                  <input
                    type="text"
                    value={entrance}
                    onChange={(e) => setEntrance(e.target.value)}
                    placeholder="Подъезд"
                    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500 shadow-2xs"
                  />
                  <input
                    type="text"
                    value={floor}
                    onChange={(e) => setFloor(e.target.value)}
                    placeholder="Этаж"
                    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500 shadow-2xs"
                  />
                  <input
                    type="text"
                    value={intercom}
                    onChange={(e) => setIntercom(e.target.value)}
                    placeholder="Домофон"
                    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500 shadow-2xs"
                  />
                </div>

                <input
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Комментарий для курьера (напр. Оставить у двери, ребенок спит)"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500 shadow-2xs"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Выберите ресторан для самовывоза
                </label>
                <div className="space-y-2">
                  {RESTAURANT_LOCATIONS.map((loc) => {
                    const isSel = selectedPickupLoc === loc.id;
                    return (
                      <button
                        key={loc.id}
                        type="button"
                        onClick={() => setSelectedPickupLoc(loc.id)}
                        className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                          isSel ? 'border-orange-500 bg-orange-50/70 ring-1 ring-orange-500' : 'border-slate-200 hover:border-slate-300 shadow-2xs'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-bold text-slate-900">{loc.name}</div>
                          <div className="text-[11px] text-slate-500">{loc.address} • {loc.hours}</div>
                        </div>
                        {isSel && <CheckCircle2 className="w-5 h-5 text-orange-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Contact Person Details */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Контактные данные
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ваше имя"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500 shadow-2xs"
                    id="checkout-name-input"
                  />
                </div>
                <div>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+7 (999) 000-00-00"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500 shadow-2xs"
                    id="checkout-phone-input"
                  />
                </div>
              </div>
            </div>

            {/* Delivery Time */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Время доставки
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setTiming('asap')}
                  className={`p-2.5 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer ${
                    timing === 'asap'
                      ? 'border-orange-500 bg-orange-50 text-orange-950 ring-1 ring-orange-500'
                      : 'border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  Побыстрее (~30–40 мин)
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTiming('scheduled')}
                    className={`p-2.5 rounded-xl border text-xs font-bold transition-all shrink-0 cursor-pointer ${
                      timing === 'scheduled'
                        ? 'border-orange-500 bg-orange-50 text-orange-950 ring-1 ring-orange-500'
                        : 'border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    Ко времени
                  </button>
                  {timing === 'scheduled' && (
                    <input
                      type="time"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      className="px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Способ оплаты
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card_online')}
                  className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                    paymentMethod === 'card_online'
                      ? 'border-orange-500 bg-orange-50 text-slate-900 ring-1 ring-orange-500 font-bold shadow-2xs'
                      : 'border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                  id="pay-online-card"
                >
                  <CreditCard className="w-5 h-5 text-orange-600" />
                  <span className="text-[11px]">Картой онлайн</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('sbp')}
                  className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                    paymentMethod === 'sbp'
                      ? 'border-orange-500 bg-orange-50 text-slate-900 ring-1 ring-orange-500 font-bold shadow-2xs'
                      : 'border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                  id="pay-sbp"
                >
                  <QrCode className="w-5 h-5 text-emerald-600" />
                  <span className="text-[11px]">СБП / Mir Pay</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('card_courier')}
                  className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                    paymentMethod === 'card_courier'
                      ? 'border-orange-500 bg-orange-50 text-slate-900 ring-1 ring-orange-500 font-bold shadow-2xs'
                      : 'border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                  id="pay-card-courier"
                >
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  <span className="text-[11px]">Картой курьеру</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('cash')}
                  className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                    paymentMethod === 'cash'
                      ? 'border-orange-500 bg-orange-50 text-slate-900 ring-1 ring-orange-500 font-bold shadow-2xs'
                      : 'border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                  id="pay-cash"
                >
                  <Banknote className="w-5 h-5 text-amber-600" />
                  <span className="text-[11px]">Наличными</span>
                </button>
              </div>

              {paymentMethod === 'cash' && (
                <div className="mt-3">
                  <input
                    type="text"
                    value={cashChangeAmount}
                    onChange={(e) => setCashChangeAmount(e.target.value)}
                    placeholder="С какой суммы подготовить сдачу? (напр. с 5 000 ₽)"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium shadow-2xs"
                  />
                </div>
              )}
            </div>

            {/* Order Items Preview */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs space-y-2 shadow-2xs">
              <div className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-1">
                Состав вашего заказа ({cartItems.length})
              </div>
              {cartItems.map((item) => (
                <div key={item.cartItemId} className="flex justify-between items-center text-slate-700">
                  <div className="truncate max-w-[280px]">
                    <span className="font-semibold text-slate-900">{item.product.name}</span>
                    {item.options?.size && <span className="text-slate-500 text-[11px]"> ({item.options.size} см)</span>}
                    <span className="text-slate-400"> × {item.quantity}</span>
                  </div>
                  <span className="font-bold text-slate-900">
                    {(item.unitPrice * item.quantity).toLocaleString('ru-RU')} ₽
                  </span>
                </div>
              ))}

              <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-slate-900 font-black text-sm">
                <span>К оплате:</span>
                <span>{totalPrice.toLocaleString('ru-RU')} ₽</span>
              </div>
            </div>
          </form>

          {/* Footer actions */}
          <div className="p-5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-slate-500 text-xs">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Безопасная оплата • Гарантия качества PizzaHub</span>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={isSubmitting}
              className="py-3 px-6 bg-orange-500 hover:bg-orange-600 active:scale-98 text-white rounded-2xl font-black text-sm shadow-md shadow-orange-500/25 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              id="submit-order-btn"
            >
              {isSubmitting ? (
                <span>Оформляем...</span>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Подтвердить заказ • {totalPrice.toLocaleString('ru-RU')} ₽</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
