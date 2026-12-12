'use client';

import { useState, useEffect, useId } from 'react';
import {
  Filter,
  X,
  Search,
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
  placeholder = "Search...",
  showSearch = true
}: MatrixFilterProps) => {
  const filterId = useId();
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
    ([key, value]) => key !== 'search' && value !== undefined && value !== null && value !== 'all' && value !== ''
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
              aria-label={placeholder}
              placeholder={placeholder}
              className="w-full bg-muted/50 border border-border focus:border-brand-500/40 focus-visible:ring-2 focus-visible:ring-ring rounded-lg h-11 md:h-12 pl-12 pr-6 outline-none transition-all text-sm font-normal placeholder:text-muted-foreground"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                handleFilterChange('search', e.target.value);
              }}
            />
          </div>
        )}

        <div className="flex w-full flex-wrap gap-2 md:w-auto">
          <Popover open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                className={cn(
                  "h-11 w-full md:w-auto md:h-12 rounded-lg border-border bg-muted/50 text-sm font-medium px-4 md:px-6 gap-2 md:gap-3 transition-all",
                  activeFiltersCount > 0 ? "border-brand-500/50 text-brand-700 dark:text-brand-500 bg-brand-500/5" : "hover:bg-muted"
                )}
              >
                <Filter className="h-4 w-4" />
                Filters
                {activeFiltersCount > 0 && (
                  <Badge className="bg-brand-500 text-black ml-1 h-5 w-5 flex items-center justify-center p-0 rounded-full">
                    {activeFiltersCount}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[calc(100vw-1rem)] max-w-[320px] bg-background border-border p-4 sm:p-6 rounded-xl shadow-lg z-50">
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-border dark:border-border/50 pb-4">
                  <div className="flex items-center gap-2 text-brand-700 dark:text-brand-500">
                    <Zap className="h-4 w-4" />
                    <span className="text-sm font-medium">Filters</span>
                  </div>
                  <Button type="button" variant="ghost" size="sm" onClick={clearFilters} className="h-8 text-sm font-medium text-red-700 dark:text-red-400 hover:text-red-500 hover:bg-red-500/5">
                    <RotateCcw className="h-3 w-3 mr-2" /> Reset
                  </Button>
                </div>

                <div className="grid gap-4">
                  {fields.map((field) => (
                    <div key={field.id} className="space-y-2">
                      <label htmlFor={`${filterId}-${field.id}`} className="text-sm font-medium text-muted-foreground ml-1">
                        {field.label}
                      </label>

                      {field.type === 'select' && (
                        <Select
                          value={filters[field.id] || 'all'}
                          onValueChange={(val) => handleFilterChange(field.id, val)}
                        >
                          <SelectTrigger id={`${filterId}-${field.id}`} className="h-10 bg-muted/50 border-border rounded-xl text-sm font-medium">
                            <div className="flex items-center gap-2">
                              {field.icon && <field.icon className="h-3.5 w-3.5 text-brand-700 dark:text-brand-500" />}
                              <SelectValue placeholder={`Select ${field.label}`} />
                            </div>
                          </SelectTrigger>
                          <SelectContent className="bg-background border-border">
                            <SelectItem value="all">All</SelectItem>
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
                          id={`${filterId}-${field.id}`}
                          type="date"
                          className="h-10 bg-muted/50 border-border rounded-xl text-sm font-medium outline-none"
                          value={filters[field.id] || ''}
                          onChange={(e) => handleFilterChange(field.id, e.target.value)}
                        />
                      )}

                      {field.type === 'text' && (
                        <Input
                          className="h-10 bg-muted/50 border-border rounded-xl text-sm font-medium"
                          id={`${filterId}-${field.id}`}
                          placeholder={`Enter ${field.label.toLowerCase()}...`}
                          value={filters[field.id] || ''}
                          onChange={(e) => handleFilterChange(field.id, e.target.value)}
                        />
                      )}
                    </div>
                  ))}
                </div>

                <Button
                  type="button"
                  className="w-full bg-brand-500 hover:bg-brand-600 text-black rounded-xl h-12 text-sm font-medium shadow-lg shadow-brand-500/20"
                  onClick={() => setIsAdvancedOpen(false)}
                >
                  Done
                </Button>
              </div>
            </PopoverContent>
          </Popover>

          {activeFiltersCount > 0 && (
            <Button
              type="button"
              variant="ghost"
              onClick={clearFilters}
              className="h-11 md:h-12 rounded-lg text-sm font-medium text-red-700 dark:text-red-400 hover:text-red-500 hover:bg-red-500/5 px-4"
            >
              Clear filters
            </Button>
          )}
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-top-2 duration-300">
          {Object.entries(filters).map(([key, value]) => {
            if (key === 'search' || value === null || value === undefined || value === 'all' || value === '') return null;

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
                <span className="text-xs text-muted-foreground">{field.label}:</span>
                <span className="text-sm font-medium break-all">{String(displayValue)}</span>
                <button
                  type="button"
                  aria-label={`Remove ${field.label} filter`}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() => removeFilter(key)}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </Badge>
            );
          })}
        </div>
      )}
    </div>
  );
};
