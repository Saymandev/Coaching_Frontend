'use client';

import { useState, useEffect } from 'react';
import {
  Filter,
  X,
  ChevronDown,
  Search,
  Calendar,
  RotateCcw,
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from '@/lib/utils';

export type FilterOption = {
  label: string;
  value: string;
};

export type FilterField = {
  id: string;
  label: string;
  type: 'select' | 'date' | 'text';
  options?: FilterOption[];
  icon?: any;
};

interface MatrixFilterProps {
  fields: FilterField[];
  onFilterChange: (filters: Record<string, any>) => void;
  initialFilters?: Record<string, any>;
  placeholder?: string;
  showSearch?: boolean;
}

export const MatrixFilter = ({
  fields,
  onFilterChange,
  initialFilters = {},
  placeholder = "SCAN DATABASE...",
  showSearch = true
}: MatrixFilterProps) => {
  const [filters, setFilters] = useState<Record<string, any>>(initialFilters);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(initialFilters.search || '');

  useEffect(() => {
    setFilters(initialFilters);
    if (initialFilters.search !== undefined) {
      setSearchTerm(initialFilters.search);
    }
  }, [initialFilters.courseId, initialFilters.batchId, initialFilters.isRestricted, initialFilters.search]);

  const activeFiltersCount = Object.entries(filters).filter(
    ([key, value]) => key !== 'search' && value !== undefined && value !== 'all' && value !== ''
  ).length;

  const handleFilterChange = (id: string, value: any) => {
    const newFilters = { ...filters, [id]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const clearFilters = () => {
    const cleared = { search: searchTerm };
    setFilters(cleared);
    onFilterChange(cleared);
  };

  const removeFilter = (id: string) => {
    const newFilters = { ...filters };
    delete newFilters[id];
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row gap-3">
        {showSearch && (
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-brand-500 transition-colors" />
            <input
              placeholder={placeholder}
              className="w-full bg-muted/50 border border-border focus:border-brand-500/40 rounded-xl md:rounded-2xl h-11 md:h-12 pl-12 pr-6 outline-none transition-all text-[9px] md:text-[10px] font-black tracking-widest placeholder:text-muted-foreground/30 uppercase"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                handleFilterChange('search', e.target.value);
              }}
            />
          </div>
        )}

        <div className="flex w-full gap-2 md:w-auto">
          <Popover open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "h-11 w-full md:w-auto md:h-12 rounded-xl md:rounded-2xl border-border bg-muted/50 text-[9px] font-black uppercase tracking-widest px-4 md:px-6 gap-2 md:gap-3 transition-all",
                  activeFiltersCount > 0 ? "border-brand-500/50 text-brand-700 dark:text-brand-500 bg-brand-500/5" : "hover:bg-muted"
                )}
              >
                <Filter className="h-4 w-4" />
                Advanced Filter
                {activeFiltersCount > 0 && (
                  <Badge className="bg-brand-500 text-black ml-1 h-5 w-5 flex items-center justify-center p-0 rounded-full">
                    {activeFiltersCount}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[calc(100vw-1rem)] max-w-[320px] bg-background border-border p-4 sm:p-6 rounded-2xl shadow-2xl z-50">
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-border dark:border-border/50 pb-4">
                  <div className="flex items-center gap-2 text-brand-700 dark:text-brand-500">
                    <Zap className="h-4 w-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Filter Matrix</span>
                  </div>
                  <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 text-[9px] font-black uppercase tracking-widest text-red-700 dark:text-red-500/60 hover:text-red-500 hover:bg-red-500/5">
                    <RotateCcw className="h-3 w-3 mr-2" /> Reset
                  </Button>
                </div>

                <div className="grid gap-4">
                  {fields.map((field) => (
                    <div key={field.id} className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                        {field.label}
                      </label>

                      {field.type === 'select' && (
                        <Select
                          value={filters[field.id] || 'all'}
                          onValueChange={(val) => handleFilterChange(field.id, val)}
                        >
                          <SelectTrigger className="h-10 bg-muted/50 border-border rounded-xl text-[9px] font-black uppercase tracking-widest">
                            <div className="flex items-center gap-2">
                              {field.icon && <field.icon className="h-3.5 w-3.5 text-brand-700 dark:text-brand-500" />}
                              <SelectValue placeholder={`Select ${field.label}`} />
                            </div>
                          </SelectTrigger>
                          <SelectContent className="bg-background border-border">
                            <SelectItem value="all">Every {field.label}</SelectItem>
                            {field.options?.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value}>
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}

                      {field.type === 'date' && (
                        <Input
                          type="date"
                          className="h-10 bg-muted/50 border-border rounded-xl text-[9px] font-black uppercase tracking-widest outline-none"
                          value={filters[field.id] || ''}
                          onChange={(e) => handleFilterChange(field.id, e.target.value)}
                        />
                      )}

                      {field.type === 'text' && (
                        <Input
                          className="h-10 bg-muted/50 border-border rounded-xl text-[9px] font-black uppercase tracking-widest"
                          placeholder={`Enter ${field.label}...`}
                          value={filters[field.id] || ''}
                          onChange={(e) => handleFilterChange(field.id, e.target.value)}
                        />
                      )}
                    </div>
                  ))}
                </div>

                <Button
                  className="w-full bg-brand-500 hover:bg-brand-600 text-black rounded-xl h-12 text-[10px] font-black uppercase tracking-widest shadow-lg shadow-brand-500/20"
                  onClick={() => setIsAdvancedOpen(false)}
                >
                  Synchronize Matrix
                </Button>
              </div>
            </PopoverContent>
          </Popover>

          {activeFiltersCount > 0 && (
            <Button
              variant="ghost"
              onClick={clearFilters}
              className="h-11 md:h-12 rounded-xl md:rounded-2xl text-[9px] font-black uppercase tracking-widest text-red-700 dark:text-red-500/60 hover:text-red-500 hover:bg-red-500/5 px-4"
            >
              Clear All
            </Button>
          )}
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-top-2 duration-300">
          {Object.entries(filters).map(([key, value]) => {
            if (key === 'search' || !value || value === 'all' || value === '') return null;

            const field = fields.find(f => f.id === key);
            if (!field) return null;

            let displayValue = value;
            if (field.type === 'select') {
              displayValue = field.options?.find(o => o.value === value)?.label || value;
            }

            return (
              <Badge
                key={key}
                variant="outline"
                className="bg-brand-500/5 border-brand-500/20 text-brand-700 dark:text-brand-500 rounded-lg py-1 px-3 flex items-center gap-2 group transition-all hover:border-brand-500/40"
              >
                <span className="text-[8px] font-black uppercase tracking-widest opacity-40">{field.label}:</span>
                <span className="text-[9px] font-black uppercase tracking-widest">{displayValue}</span>
                <X
                  className="h-3 w-3 cursor-pointer opacity-40 group-hover:opacity-100 transition-opacity"
                  onClick={() => removeFilter(key)}
                />
              </Badge>
            );
          })}
        </div>
      )}
    </div>
  );
};
