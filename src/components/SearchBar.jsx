// @ts-ignore;
import React, { useState } from 'react';
// @ts-ignore;
import { cn } from '@/lib/utils';
// @ts-ignore;
import { Search, X } from 'lucide-react';

export function SearchBar({
  onSearch,
  placeholder = '搜索股票代码或名称...',
  className
}) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const handleSubmit = e => {
    e.preventDefault();
    if (query.trim()) {
      onSearch && onSearch(query.trim());
    }
  };
  const handleClear = () => {
    setQuery('');
  };
  return <form onSubmit={handleSubmit} className={cn('relative', className)}>
      <div className={cn('flex items-center bg-radar-surface rounded-lg border transition-all duration-300', focused ? 'border-radar-gold shadow-md shadow-radar-gold/10' : 'border-radar-border', 'px-3 py-2.5')}>
        <Search className={cn('w-4 h-4 flex-shrink-0', focused ? 'text-radar-gold' : 'text-radar-muted')} />
        <input type="text" value={query} onChange={e => setQuery(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} placeholder={placeholder} className="flex-1 bg-transparent border-none outline-none text-sm font-body text-radar-warmwhite placeholder:text-radar-muted ml-2 mr-1" />
        {query && <button type="button" onClick={handleClear} className="text-radar-muted hover:text-radar-warmwhite transition-colors">
            <X className="w-4 h-4" />
          </button>}
      </div>
    </form>;
}
export default SearchBar;