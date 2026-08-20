import React from 'react';
import { Sparkles, Flame, Drumstick, Utensils, ArrowUpDown, X } from 'lucide-react';
import { ProductTag } from '../types';

interface FilterBarProps {
  selectedTag: ProductTag | 'all';
  onSelectTag: (tag: ProductTag | 'all') => void;
  sortBy: 'popular' | 'price_asc' | 'price_desc' | 'rating';
  onSortChange: (sort: 'popular' | 'price_asc' | 'price_desc' | 'rating') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  resultsCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  selectedTag,
  onSelectTag,
  sortBy,
  onSortChange,
  searchQuery,
  onSearchChange,
  resultsCount,
}) => {
  const filterTags: { id: ProductTag | 'all'; label: string; icon?: React.ReactNode }[] = [
    { id: 'all', label: 'Все позиции' },
    { id: 'hit', label: '🔥 Хиты' },
    { id: 'new', label: '✨ Новинки' },
    { id: 'meat', label: 'Мясные', icon: <Drumstick className="w-3.5 h-3.5 text-red-500" /> },
    { id: 'cheese', label: 'Сырные', icon: <Sparkles className="w-3.5 h-3.5 text-amber-500" /> },
    { id: 'spicy', label: 'Острые', icon: <Flame className="w-3.5 h-3.5 text-orange-500" /> },
    { id: 'veg', label: 'Вегетарианские', icon: <Utensils className="w-3.5 h-3.5 text-emerald-500" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        {/* Tags list */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          {filterTags.map((tag) => {
            const isSelected = selectedTag === tag.id;
            return (
              <button
                key={tag.id}
                onClick={() => onSelectTag(tag.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-orange-50 text-orange-700 border border-orange-200/80 shadow-2xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:text-slate-900 shadow-2xs'
                }`}
                id={`filter-tag-${tag.id}`}
              >
                {tag.icon}
                <span>{tag.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search query indicator and sorting */}
        <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
          {searchQuery && (
            <div className="flex items-center gap-2 text-xs bg-slate-100 text-slate-700 px-2.5 py-1.5 rounded-xl border border-slate-200">
              <span>Поиск: <strong>«{searchQuery}»</strong> ({resultsCount})</span>
              <button
                onClick={() => onSearchChange('')}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
                title="Очистить поиск"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Sort dropdown */}
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as any)}
              className="text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 focus:outline-hidden focus:ring-2 focus:ring-orange-500 cursor-pointer shadow-2xs"
              id="sort-select"
            >
              <option value="popular">Сначала популярные</option>
              <option value="price_asc">Сначала дешевле</option>
              <option value="price_desc">Сначала дороже</option>
              <option value="rating">По рейтингу</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};
