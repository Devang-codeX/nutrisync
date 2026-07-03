'use client';

import { useState } from 'react';
import { Search, Filter } from 'lucide-react';

interface CatalogGridProps<T> {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
  searchPlaceholder?: string;
  filterOptions?: { label: string; value: string }[];
  onFilterChange?: (filter: string) => void;
  onSearchChange?: (search: string) => void;
  emptyMessage?: string;
}

export default function CatalogGrid<T>({
  items,
  renderItem,
  searchPlaceholder = 'Search...',
  filterOptions,
  onFilterChange,
  onSearchChange,
  emptyMessage = 'No items found',
}: CatalogGridProps<T>) {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const handleSearchChange = (value: string) => {
    setSearch(value);
    onSearchChange?.(value);
  };

  const handleFilterChange = (filter: string) => {
    setActiveFilter(filter);
    onFilterChange?.(filter);
  };

  return (
    <div className="space-y-6">
      {/* Search and Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-nutrisync-green-400"
          />
        </div>
        
        {filterOptions && filterOptions.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
            <Filter className="w-5 h-5 text-gray-400 flex-shrink-0" />
            <div className="flex gap-2">
              {filterOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleFilterChange(option.value)}
                  className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                    activeFilter === option.value
                      ? 'bg-nutrisync-green-400 text-nutrisync-green-900'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Grid */}
      {items.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {items.map((item, index) => (
            <div key={index}>{renderItem(item)}</div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500">
          {emptyMessage}
        </div>
      )}
    </div>
  );
}
