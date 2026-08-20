import React from 'react';
import { Heart, Star, Plus, Flame, Sparkles } from 'lucide-react';
import { ProductItem } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

interface ProductCardProps {
  product: ProductItem;
  onOpenModal: (product: ProductItem) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onOpenModal }) => {
  const { isFavorite, toggleFavorite } = useAuth();
  const { addItem } = useCart();
  const isFav = isFavorite(product.id);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.category === 'pizzas' || product.isCustomizable) {
      onOpenModal(product);
    } else {
      addItem(product, 1);
    }
  };

  return (
    <div
      onClick={() => onOpenModal(product)}
      className="group bg-white rounded-3xl border border-slate-200/90 hover:border-orange-300 hover:shadow-lg transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer p-4 relative"
      id={`product-card-${product.id}`}
    >
      {/* Top Image area */}
      <div className="relative w-full aspect-square sm:aspect-4/3 rounded-2xl overflow-hidden bg-slate-50 mb-3 flex items-center justify-center border border-slate-100">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          referrerPolicy="no-referrer"
        />

        {/* Favorite button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(product.id);
          }}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all cursor-pointer ${
            isFav
              ? 'bg-rose-500 text-white shadow-md'
              : 'bg-white/85 text-slate-600 hover:text-rose-500 hover:bg-white shadow-2xs'
          }`}
          id={`fav-btn-${product.id}`}
          aria-label="В избранное"
        >
          <Heart className={`w-4 h-4 ${isFav ? 'fill-white' : ''}`} />
        </button>

        {/* Badges / Tags */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 pointer-events-none">
          {product.tags?.includes('hit') && (
            <span className="px-2 py-0.5 rounded-lg bg-orange-600 text-white text-[11px] font-black uppercase tracking-wider shadow-2xs flex items-center gap-1">
              <Flame className="w-3 h-3" /> Хит
            </span>
          )}
          {product.tags?.includes('new') && (
            <span className="px-2 py-0.5 rounded-lg bg-amber-500 text-white text-[11px] font-black uppercase tracking-wider shadow-2xs flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> New
            </span>
          )}
          {product.tags?.includes('spicy') && (
            <span className="px-2 py-0.5 rounded-lg bg-rose-600 text-white text-[11px] font-black shadow-2xs">
              🌶️ Острая
            </span>
          )}
        </div>

        {/* Weight tag */}
        {product.weight && (
          <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-slate-900/75 backdrop-blur-md text-white text-[10px] font-semibold rounded-md shadow-2xs">
            {product.weight} г
          </div>
        )}
      </div>

      {/* Product Information */}
      <div className="flex flex-col flex-grow">
        {/* Rating and Reviews */}
        {product.rating && (
          <div className="flex items-center gap-1.5 mb-1.5">
            <div className="flex items-center text-amber-500 text-xs font-bold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 mr-1" />
              <span>{product.rating}</span>
            </div>
            {product.reviewsCount && (
              <span className="text-[11px] text-slate-400">
                ({product.reviewsCount})
              </span>
            )}
          </div>
        )}

        {/* Title */}
        <h3 className="text-base font-bold text-slate-900 group-hover:text-orange-600 transition-colors leading-snug mb-1.5">
          {product.name}
        </h3>

        {/* Description */}
        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">
          {product.description}
        </p>
      </div>

      {/* Price & Action Button */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 mt-auto">
        <div className="flex flex-col">
          <span className="text-[11px] text-slate-400 font-medium">
            {product.category === 'pizzas' ? 'от' : 'цена'}
          </span>
          <span className="text-lg font-black text-slate-900 leading-tight">
            {product.price.toLocaleString('ru-RU')} ₽
          </span>
        </div>

        <button
          onClick={handleQuickAdd}
          className="px-3.5 py-2 bg-orange-50 hover:bg-orange-500 text-orange-600 hover:text-white rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 group-hover:bg-orange-500 group-hover:text-white shadow-2xs cursor-pointer"
          id={`add-btn-${product.id}`}
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>{product.category === 'pizzas' ? 'Выбрать' : 'В корзину'}</span>
        </button>
      </div>
    </div>
  );
};
