'use client';

import { useState } from 'react';
import { Search, Filter, Calendar, X, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterField {
  key: string;
  label: string;
  type: 'select' | 'date';
  options?: FilterOption[];
}

interface MatrixFilterProps {
  onSearch: (value: string) => void;
  onFilterChange: (key: string, value: any) => void;
  onClear: () => void;
  filters: FilterField[];
  currentValues: Record<string, any>;
  placeholder?: string;
  searchValue?: string;
}

export const MatrixFilter = ({
  onSearch,
  onFilterChange,
  onClear,
  filters,
  currentValues,
  placeholder = "Search matrix...",
  searchValue = ""
}: MatrixFilterProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const activeFilterCount = Object.values(currentValues).filter(v => v !== '' && v !== undefined && v !== null).length;

  return (
    <div className="flex flex-col md:flex-row items-center gap-4 w-full bg-muted/50 border border-border/50 p-2 rounded-2xl md:rounded-[2rem] shadow-2xl">
      {/* Search Input */}
      <div className="relative flex-1 w-full group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/30 group-focus-within:text-brand-500 transition-colors" />
        <Input
          value={searchValue}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={placeholder}
          className="pl-12 h-12 bg-transparent border-none text-xs font-bold tracking-widest uppercase placeholder:text-muted-foreground/20 focus-visible:ring-0"
        />
      </div>

      <div className="flex items-center gap-2 pr-2">
        {/* Advanced Filters Popover */}
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger asChild>
            <Button 
              variant="ghost" 
              className={cn(
                "h-12 px-6 rounded-xl border border-border/50 transition-all gap-3",
                activeFilterCount > 0 ? "bg-brand-500/10 border-brand-500/20 text-brand-500" : "hover:bg-muted/50 text-muted-foreground"
              )}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span className="text-[10px] font-black uppercase tracking-widest">
                Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
              </span>
              <ChevronDown className={cn("h-3 w-3 transition-transform", isOpen && "rotate-180")} />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-6 bg-card border-border/50 rounded-[2rem] shadow-3xl" align="end">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-500">Filter Matrix</h4>
                {activeFilterCount > 0 && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={onClear}
                    className="h-auto p-0 text-[9px] font-bold uppercase tracking-widest text-red-500/60 hover:text-red-500"
                  >
                    Clear All
                  </Button>
                )}
              </div>

              <div className="grid gap-6">
                {filters.map((field) => (
                  <div key={field.key} className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50 ml-1">{field.label}</Label>
                    {field.type === 'select' ? (
                      <div className="relative">
                        <select
                          value={currentValues[field.key] || ''}
                          onChange={(e) => onFilterChange(field.key, e.target.value)}
                          className="w-full h-10 bg-white/[0.03] border border-border/50 rounded-xl px-4 text-[10px] font-black uppercase tracking-widest text-foreground outline-none focus:border-brand-500/50 transition-all appearance-none pr-10"
                        >
                          <option value="">All</option>
                          {field.options?.map((opt) => (
                            <option key={opt.value} value={opt.value} className="bg-background">
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-3 w-3 text-white/20 pointer-events-none" />
                      </div>
                    ) : (
                      <Input
                        type="date"
                        value={currentValues[field.key] || ''}
                        onChange={(e) => onFilterChange(field.key, e.target.value)}
                        className="h-10 bg-white/[0.03] border-border/50 rounded-xl px-4 text-[10px] font-black uppercase tracking-widest text-foreground focus:border-brand-500/50 transition-all [color-scheme:dark]"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {activeFilterCount > 0 && (
           <Button 
            variant="ghost" 
            size="icon" 
            onClick={onClear}
            className="h-10 w-10 rounded-xl text-red-500/40 hover:text-red-500 hover:bg-red-500/5"
           >
             <X className="h-4 w-4" />
           </Button>
        )}
      </div>
    </div>
  );
};
