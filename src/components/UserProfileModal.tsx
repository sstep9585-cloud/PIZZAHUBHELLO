import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  User, 
  MapPin, 
  Clock, 
  Coins, 
  Heart, 
  LogOut, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  RotateCcw, 
  Copy, 
  ShieldCheck, 
  Calendar,
  Phone,
  Mail,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Address, Order } from '../types';
import { PRODUCTS } from '../data/mockData';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenOrderTracker: (order: Order) => void;
  initialTab?: 'info' | 'addresses' | 'orders' | 'bonus' | 'favorites';
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  onOpenOrderTracker,
  initialTab = 'info',
}) => {
  const { 
    user, 
    logout, 
    updateProfile, 
    addAddress, 
    updateAddress, 
    deleteAddress, 
    setDefaultAddress,
    orders,
    toggleFavorite
  } = useAuth();

  const { addItem, setIsCartOpen, setToastMessage } = useCart();

  const [activeTab, setActiveTab] = useState<'info' | 'addresses' | 'orders' | 'bonus' | 'favorites'>(initialTab);

  // Profile Form Edit State
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [birthDate, setBirthDate] = useState(user?.birthDate || '');
  const [isSavedInfo, setIsSavedInfo] = useState(false);

  // Address Add/Edit State
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState<string | null>(null);
  const [addrTitle, setAddrTitle] = useState('Дом');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrHouse, setAddrHouse] = useState('');
  const [addrApartment, setAddrApartment] = useState('');
  const [addrEntrance, setAddrEntrance] = useState('');
  const [addrFloor, setAddrFloor] = useState('');
  const [addrIntercom, setAddrIntercom] = useState('');
  const [addrComment, setAddrComment] = useState('');
  const [addrIsDefault, setAddrIsDefault] = useState(false);

  const [copiedReferral, setCopiedReferral] = useState(false);

  if (!isOpen || !user) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name, phone, email, birthDate });
    setIsSavedInfo(true);
    setToastMessage('Данные профиля успешно сохранены!');
    setTimeout(() => setIsSavedInfo(false), 2500);
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrStreet.trim() || !addrHouse.trim()) return;

    if (editingAddrId) {
      updateAddress(editingAddrId, {
        title: addrTitle,
        street: addrStreet,
        house: addrHouse,
        apartment: addrApartment,
        entrance: addrEntrance,
        floor: addrFloor,
        intercom: addrIntercom,
        comment: addrComment,
        isDefault: addrIsDefault,
      });
      setToastMessage('Адрес обновлен!');
    } else {
      addAddress({
        title: addrTitle,
        street: addrStreet,
        house: addrHouse,
        apartment: addrApartment,
        entrance: addrEntrance,
        floor: addrFloor,
        intercom: addrIntercom,
        comment: addrComment,
        isDefault: addrIsDefault,
      });
      setToastMessage('Новый адрес добавлен!');
    }

    // Reset
    setIsAddingAddress(false);
    setEditingAddrId(null);
    setAddrStreet('');
    setAddrHouse('');
    setAddrApartment('');
    setAddrEntrance('');
    setAddrFloor('');
    setAddrIntercom('');
    setAddrComment('');
  };

  const startEditAddress = (addr: Address) => {
    setEditingAddrId(addr.id);
    setAddrTitle(addr.title);
    setAddrStreet(addr.street);
    setAddrHouse(addr.house);
    setAddrApartment(addr.apartment || '');
    setAddrEntrance(addr.entrance || '');
    setAddrFloor(addr.floor || '');
    setAddrIntercom(addr.intercom || '');
    setAddrComment(addr.comment || '');
    setAddrIsDefault(!!addr.isDefault);
    setIsAddingAddress(true);
  };

  const handleReorder = (order: Order) => {
    order.items.forEach((item) => {
      const prod = PRODUCTS.find((p) => p.name === item.name) || PRODUCTS[0];
      addItem(prod, item.quantity);
    });
    onClose();
    setIsCartOpen(true);
    setToastMessage('Товары из заказа перенесены в корзину!');
  };

  const favoriteProducts = PRODUCTS.filter((p) => user.favoriteIds.includes(p.id));

  const copyReferralCode = () => {
    navigator.clipboard?.writeText(`PIZZAHUB-${user.id.slice(-4).toUpperCase()}`);
    setCopiedReferral(true);
    setToastMessage('Реферальный промокод скопирован! Поделитесь с друзьями!');
    setTimeout(() => setCopiedReferral(false), 3000);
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
          className="relative bg-white w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row z-10 my-auto border border-slate-200"
          id="user-profile-modal"
        >
          {/* Left Sidebar Menu */}
          <div className="w-full md:w-64 bg-slate-50 p-6 border-b md:border-b-0 md:border-r border-slate-200 flex flex-col justify-between">
            <div>
              {/* User Avatar Card */}
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 text-white font-black text-lg flex items-center justify-center shadow-md shadow-orange-500/20">
                  {user.name ? user.name[0].toUpperCase() : 'U'}
                </div>
                <div className="overflow-hidden">
                  <h3 className="text-sm font-bold text-slate-900 truncate">{user.name}</h3>
                  <p className="text-xs text-slate-500 truncate">{user.phone}</p>
                </div>
              </div>

              {/* Bonus Balance Pill */}
              <div className="bg-amber-100/70 border border-amber-300/60 rounded-2xl p-3 mb-6 text-amber-950 flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase font-bold tracking-wider text-amber-800">
                    Баланс баллов
                  </div>
                  <div className="text-lg font-black">{user.bonusPoints} Б</div>
                </div>
                <span className="text-2xl">🪙</span>
              </div>

              {/* Nav Tabs */}
              <nav className="space-y-1">
                <button
                  onClick={() => setActiveTab('info')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    activeTab === 'info'
                      ? 'bg-orange-500 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-200/70'
                  }`}
                  id="tab-profile-info"
                >
                  <User className="w-4 h-4" />
                  <span>Профиль</span>
                </button>

                <button
                  onClick={() => setActiveTab('orders')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    activeTab === 'orders'
                      ? 'bg-orange-500 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-200/70'
                  }`}
                  id="tab-profile-orders"
                >
                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4" />
                    <span>История заказов</span>
                  </div>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    activeTab === 'orders' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {orders.length}
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab('addresses')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    activeTab === 'addresses'
                      ? 'bg-orange-500 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-200/70'
                  }`}
                  id="tab-profile-addresses"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Адреса доставки</span>
                </button>

                <button
                  onClick={() => setActiveTab('bonus')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    activeTab === 'bonus'
                      ? 'bg-orange-500 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-200/70'
                  }`}
                  id="tab-profile-bonus"
                >
                  <Coins className="w-4 h-4" />
                  <span>Бонусы и кэшбэк</span>
                </button>

                <button
                  onClick={() => setActiveTab('favorites')}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    activeTab === 'favorites'
                      ? 'bg-orange-500 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-200/70'
                  }`}
                  id="tab-profile-favorites"
                >
                  <div className="flex items-center gap-3">
                    <Heart className="w-4 h-4" />
                    <span>Избранное</span>
                  </div>
                  {user.favoriteIds.length > 0 && (
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      activeTab === 'favorites' ? 'bg-white/20 text-white' : 'bg-rose-100 text-rose-700'
                    }`}>
                      {user.favoriteIds.length}
                    </span>
                  )}
                </button>
              </nav>
            </div>

            {/* Logout button */}
            <button
              onClick={() => {
                logout();
                onClose();
              }}
              className="w-full mt-6 pt-4 border-t border-slate-200 flex items-center gap-2.5 text-xs font-bold text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
              id="profile-logout-btn"
            >
              <LogOut className="w-4 h-4" />
              <span>Выйти из аккаунта</span>
            </button>
          </div>

          {/* Right Main Content Panel */}
          <div className="flex-1 p-6 md:p-8 overflow-y-auto max-h-[80vh] flex flex-col justify-between">
            {/* Tab 1: Personal Info */}
            {activeTab === 'info' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-black text-slate-900">Личные данные</h2>
                    <p className="text-xs text-slate-500">Управляйте информацией вашего профиля</p>
                  </div>
                  <button onClick={onClose} className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer shadow-2xs">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Имя</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-orange-500 shadow-2xs"
                      />
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Телефон</label>
                      <div className="relative">
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-orange-500 shadow-2xs"
                        />
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                      <div className="relative">
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-orange-500 shadow-2xs"
                        />
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Дата рождения (дарим большую пиццу в день рождения! 🎂)
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-orange-500 shadow-2xs"
                      />
                      <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer flex items-center gap-2"
                      id="save-profile-btn"
                    >
                      {isSavedInfo ? <Check className="w-4 h-4" /> : null}
                      <span>{isSavedInfo ? 'Сохранено!' : 'Сохранить изменения'}</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Tab 2: Orders History */}
            {activeTab === 'orders' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-black text-slate-900">История заказов</h2>
                    <p className="text-xs text-slate-500">Все ваши прошлые и текущие заказы</p>
                  </div>
                  <button onClick={onClose} className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer shadow-2xs">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {orders.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <Clock className="w-12 h-12 mx-auto mb-2 opacity-40" />
                    <p className="text-sm font-bold text-slate-600">Заказов пока нет</p>
                    <p className="text-xs text-slate-400 mt-1">Оформите первый заказ и наслаждайтесь горячей пиццей!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="bg-slate-50 border border-slate-200 rounded-2xl p-4 transition-all hover:border-slate-300 space-y-3 shadow-2xs"
                      >
                        <div className="flex items-center justify-between border-b border-slate-200/70 pb-2.5">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-black text-slate-900">
                                Заказ {order.orderNumber}
                              </span>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                order.status === 'delivered'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-orange-100 text-orange-800 animate-pulse'
                              }`}>
                                {order.status === 'delivered' ? 'Доставлен' : 'В процессе'}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {new Date(order.createdAt).toLocaleDateString('ru-RU', {
                                day: 'numeric',
                                month: 'long',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </div>
                          </div>

                          <div className="text-right">
                            <div className="text-sm font-black text-slate-900">
                              {order.total.toLocaleString('ru-RU')} ₽
                            </div>
                            <div className="text-[10px] text-amber-600 font-bold">
                              +{order.bonusEarned} Б начислено
                            </div>
                          </div>
                        </div>

                        {/* Items list */}
                        <div className="space-y-1 text-xs text-slate-700">
                          {order.items.map((it, idx) => (
                            <div key={idx} className="flex justify-between">
                              <span className="truncate">
                                {it.name} {it.details ? `(${it.details})` : ''} × {it.quantity}
                              </span>
                              <span className="font-semibold">{it.price} ₽</span>
                            </div>
                          ))}
                        </div>

                        {/* Actions */}
                        <div className="pt-2 flex items-center justify-between border-t border-slate-200/50">
                          <button
                            onClick={() => onOpenOrderTracker(order)}
                            className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 cursor-pointer"
                          >
                            <span>Детали и трекинг</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleReorder(order)}
                            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Повторить</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Saved Addresses */}
            {activeTab === 'addresses' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-black text-slate-900">Адреса доставки</h2>
                    <p className="text-xs text-slate-500">Сохраненные адреса для мгновенного оформления</p>
                  </div>
                  <button onClick={onClose} className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer shadow-2xs">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {!isAddingAddress ? (
                  <div className="space-y-3">
                    <button
                      onClick={() => {
                        setEditingAddrId(null);
                        setAddrStreet('');
                        setAddrHouse('');
                        setIsAddingAddress(true);
                      }}
                      className="w-full py-3 px-4 border-2 border-dashed border-slate-300 hover:border-orange-500 hover:bg-orange-50/30 rounded-2xl text-xs font-bold text-slate-700 hover:text-orange-600 flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Добавить новый адрес доставки</span>
                    </button>

                    {user.addresses.map((addr) => (
                      <div
                        key={addr.id}
                        className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-start justify-between gap-3 shadow-2xs"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                            <MapPin className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-xs font-bold text-slate-900">{addr.title}</h4>
                              {addr.isDefault && (
                                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                  Основной
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-700 mt-0.5">
                              {addr.street}, д. {addr.house}
                              {addr.apartment ? `, кв. ${addr.apartment}` : ''}
                              {addr.entrance ? `, под. ${addr.entrance}` : ''}
                              {addr.floor ? `, эт. ${addr.floor}` : ''}
                            </p>
                            {addr.comment && (
                              <p className="text-[11px] text-slate-400 mt-0.5 italic">
                                «{addr.comment}»
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {!addr.isDefault && (
                            <button
                              onClick={() => setDefaultAddress(addr.id)}
                              className="text-[11px] text-slate-500 hover:text-slate-900 px-2 py-1 bg-white border border-slate-200 rounded-lg cursor-pointer shadow-2xs"
                            >
                              Сделать основным
                            </button>
                          )}
                          <button
                            onClick={() => startEditAddress(addr)}
                            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteAddress(addr.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <form onSubmit={handleSaveAddress} className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-2xs">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                        {editingAddrId ? 'Редактирование адреса' : 'Новый адрес'}
                      </h4>
                      <button
                        type="button"
                        onClick={() => setIsAddingAddress(false)}
                        className="text-xs text-slate-400 hover:text-slate-700"
                      >
                        Отмена
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mb-2">
                      {['Дом', 'Работа', 'Дача'].map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setAddrTitle(t)}
                          className={`py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                            addrTitle === t
                              ? 'bg-orange-50 border-orange-500 text-orange-700 font-bold'
                              : 'bg-white border-slate-200 text-slate-700 shadow-2xs'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="col-span-2">
                        <input
                          type="text"
                          required
                          value={addrStreet}
                          onChange={(e) => setAddrStreet(e.target.value)}
                          placeholder="Улица"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500 shadow-2xs"
                        />
                      </div>
                      <div>
                        <input
                          type="text"
                          required
                          value={addrHouse}
                          onChange={(e) => setAddrHouse(e.target.value)}
                          placeholder="Дом / Корпус"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500 shadow-2xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-2.5">
                      <input
                        type="text"
                        value={addrApartment}
                        onChange={(e) => setAddrApartment(e.target.value)}
                        placeholder="Кв./Офис"
                        className="px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium shadow-2xs"
                      />
                      <input
                        type="text"
                        value={addrEntrance}
                        onChange={(e) => setAddrEntrance(e.target.value)}
                        placeholder="Подъезд"
                        className="px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium shadow-2xs"
                      />
                      <input
                        type="text"
                        value={addrFloor}
                        onChange={(e) => setAddrFloor(e.target.value)}
                        placeholder="Этаж"
                        className="px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium shadow-2xs"
                      />
                      <input
                        type="text"
                        value={addrIntercom}
                        onChange={(e) => setAddrIntercom(e.target.value)}
                        placeholder="Домофон"
                        className="px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium shadow-2xs"
                      />
                    </div>

                    <input
                      type="text"
                      value={addrComment}
                      onChange={(e) => setAddrComment(e.target.value)}
                      placeholder="Комментарий (код от шлагбаума, оставить консьержу и т.д.)"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium shadow-2xs"
                    />

                    <div className="flex items-center justify-between pt-2">
                      <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={addrIsDefault}
                          onChange={(e) => setAddrIsDefault(e.target.checked)}
                          className="rounded text-orange-600 focus:ring-orange-500"
                        />
                        <span>Сделать адресом по умолчанию</span>
                      </label>

                      <button
                        type="submit"
                        className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                      >
                        Сохранить адрес
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* Tab 4: Bonus Program */}
            {activeTab === 'bonus' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-black text-slate-900">Бонусная программа</h2>
                    <p className="text-xs text-slate-500">Кэшбэк до 10% с каждого заказа в PizzaHub</p>
                  </div>
                  <button onClick={onClose} className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer shadow-2xs">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Big Coins Card */}
                <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 rounded-3xl p-6 text-white shadow-xl flex items-center justify-between">
                  <div>
                    <div className="text-xs uppercase font-bold tracking-wider text-white/80">
                      Ваш текущий баланс
                    </div>
                    <div className="text-3xl sm:text-4xl font-black my-1">
                      {user.bonusPoints} PizzaHub Coins
                    </div>
                    <div className="text-xs text-white/90">
                      1 бонус = 1 рубль скидки. Оплачивайте до 50% чека!
                    </div>
                  </div>
                  <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl">
                    🪙
                  </div>
                </div>

                {/* Rules & Benefits */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl shadow-2xs">
                    <div className="text-lg font-black text-orange-600 mb-1">5% – 10%</div>
                    <div className="text-xs font-bold text-slate-900">Кэшбэк с заказов</div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Начисляется автоматически после каждой успешной доставки.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl shadow-2xs">
                    <div className="text-lg font-black text-orange-600 mb-1">До 50%</div>
                    <div className="text-xs font-bold text-slate-900">Оплата баллами</div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Списывайте баллы прямо в корзине при оформлении заказа.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl shadow-2xs">
                    <div className="text-lg font-black text-orange-600 mb-1">+200 Б</div>
                    <div className="text-xs font-bold text-slate-900">За друга</div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Дарите промокод друзьям и получайте по 200 бонусов за каждого.
                    </p>
                  </div>
                </div>

                {/* Referral Code Box */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-4 shadow-2xs">
                  <div>
                    <div className="text-xs font-bold text-slate-900">Ваш реферальный промокод</div>
                    <div className="text-[11px] text-slate-500">
                      Друг получит 300 ₽ на первый заказ, а вы — 200 бонусов
                    </div>
                  </div>

                  <button
                    onClick={copyReferralCode}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-2xs"
                  >
                    {copiedReferral ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedReferral ? 'Скопировано!' : `HUB-${user.id.slice(-4).toUpperCase()}`}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Tab 5: Favorites */}
            {activeTab === 'favorites' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-black text-slate-900">Избранные блюда</h2>
                    <p className="text-xs text-slate-500">Ваши любимые пиццы и закуски</p>
                  </div>
                  <button onClick={onClose} className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center transition-colors border border-slate-200 cursor-pointer shadow-2xs">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {favoriteProducts.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <Heart className="w-12 h-12 mx-auto mb-2 opacity-30 text-rose-400" />
                    <p className="text-sm font-bold text-slate-600">В избранном пока пусто</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Нажмите на сердечко на карточке товара в каталоге, чтобы сохранить блюдо сюда
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {favoriteProducts.map((p) => (
                      <div
                        key={p.id}
                        className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 shadow-2xs"
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-12 h-12 rounded-xl object-cover shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="truncate">
                            <h4 className="text-xs font-bold text-slate-900 truncate">{p.name}</h4>
                            <span className="text-xs font-black text-orange-600">{p.price} ₽</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => addItem(p, 1)}
                            className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer"
                          >
                            В корзину
                          </button>
                          <button
                            onClick={() => toggleFavorite(p.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                            title="Удалить из избранного"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
