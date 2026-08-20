import React from 'react';
import { Pizza, Phone, Clock, MapPin, ShieldCheck, Heart, Sparkles } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Quality Features Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12 border-b border-slate-800">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-orange-500/15 text-orange-400 border border-orange-500/25 flex items-center justify-center shrink-0 shadow-2xs">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white mb-1">Доставка за 30 минут</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Если курьер опоздает хотя бы на минуту, мы подарим вам сертификат на бесплатную большую пиццу.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-orange-500/15 text-orange-400 border border-orange-500/25 flex items-center justify-center shrink-0 shadow-2xs">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white mb-1">100% свежие ингредиенты</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Живое тесто 72-часовой ферментации, итальянская мука из твердых сортов пшеницы и натуральная моцарелла.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-orange-500/15 text-orange-400 border border-orange-500/25 flex items-center justify-center shrink-0 shadow-2xs">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white mb-1">Бесконтактная доставка</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Термосумки с подогревом сохраняют хруст корочки и температуру до самой вашей двери.
              </p>
            </div>
          </div>
        </div>

        {/* Main Footer Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 py-12 border-b border-slate-800">
          {/* Col 1: Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center shadow-md">
                <Pizza className="w-5 h-5 text-white" />
              </div>
              <div className="flex items-center leading-none">
                <span className="text-xl font-black text-white">Pizza</span>
                <span className="text-xl font-black text-orange-500">Hub</span>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Федеральная сеть авторских пиццерий. Мы готовим пиццу с любовью и страстью с 2018 года.
            </p>
            <div className="text-xs text-slate-400">
              Единый контакт-центр:
              <a href="tel:88005553535" className="block text-sm font-black text-white hover:text-orange-400 transition-colors mt-0.5">
                8 (800) 555-35-35
              </a>
            </div>
          </div>

          {/* Col 2: Menu Categories */}
          <div>
            <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Меню
            </h5>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><a href="#pizzas" className="hover:text-orange-400 transition-colors">Римские и классические пиццы</a></li>
              <li><a href="#combos" className="hover:text-orange-400 transition-colors">Выгодные комбо-наборы</a></li>
              <li><a href="#snacks" className="hover:text-orange-400 transition-colors">Закуски из дровяной печи</a></li>
              <li><a href="#drinks" className="hover:text-orange-400 transition-colors">Натуральные морсы и напитки</a></li>
              <li><a href="#desserts" className="hover:text-orange-400 transition-colors">Фирменные десерты</a></li>
            </ul>
          </div>

          {/* Col 3: Customers */}
          <div>
            <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Покупателям
            </h5>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><a href="#" className="hover:text-orange-400 transition-colors">Бонусная программа и кэшбэк</a></li>
              <li><a href="#" className="hover:text-orange-400 transition-colors">Условия доставки и оплаты</a></li>
              <li><a href="#" className="hover:text-orange-400 transition-colors">Калорийность и состав блюд</a></li>
              <li><a href="#" className="hover:text-orange-400 transition-colors">Франшиза PizzaHub</a></li>
              <li><a href="#" className="hover:text-orange-400 transition-colors">Корпоративным клиентам</a></li>
            </ul>
          </div>

          {/* Col 4: Restaraunts & Working hours */}
          <div>
            <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Режим работы
            </h5>
            <div className="space-y-3 text-xs text-slate-400">
              <div>
                <strong className="text-white block">Прием заказов онлайн:</strong>
                <span>Вс–Чт: 10:00 – 23:00</span>
                <span className="block">Пт–Сб: Круглосуточно</span>
              </div>
              <div>
                <strong className="text-white block">Бесплатная доставка:</strong>
                <span>При заказе от 999 ₽ во все районы города</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span>© {new Date().getFullYear()} PizzaHub. Все права защищены.</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span>Мир</span>
            <span>•</span>
            <span>СБП</span>
            <span>•</span>
            <span>Visa</span>
            <span>•</span>
            <span>Mastercard</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
