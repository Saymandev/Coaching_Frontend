'use client';

import { useEffect, useMemo } from 'react';
import { useWatch } from 'react-hook-form';
import { useCourses } from '@/hooks/api/use-courses';
import { useBatches } from '@/hooks/api/use-batches';
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

interface CourseBatchSelectorProps {
  control: any;
  setValue: any;
  courseFieldName?: string;
  batchFieldName?: string;
  className?: string;
  layout?: 'grid' | 'stack';
  isMultiBatch?: boolean;
}

/**
 * Tactical Shared Component: Course & Batch Filter Matrix
 * Handles dynamic filtering and auto-reset of cohorts based on curriculum selection.
 */
export function CourseBatchSelector({
  control,
  setValue,
  courseFieldName = 'course',
  batchFieldName = 'batch',
  className = '',
  layout = 'grid',
  isMultiBatch = false
}: CourseBatchSelectorProps) {
  const { courses, isLoading: isCoursesLoading } = useCourses();
  const { batches, isLoading: isBatchesLoading } = useBatches();

  // Watch the course field for reactive filtering
  const selectedCourseId = useWatch({
    control,
    name: courseFieldName,
  });

  // Derived State: Filtered cohorts based on selected framework
  const filteredBatches = useMemo(() => {
    if (!selectedCourseId) return [];
    return batches.filter((b: any) => {
       const batchCourseId = b.course?._id || b.course;
       return batchCourseId === selectedCourseId;
    });
  }, [selectedCourseId, batches]);

  // Auto-Reset: Clear batch selection if curriculum context shifts
  useEffect(() => {
    const currentBatchValue = control._formValues[batchFieldName];
    if (selectedCourseId) {
      if (isMultiBatch) {
        // For multi-batch, filter out invalid batches from the array
        if (Array.isArray(currentBatchValue)) {
          const validBatches = currentBatchValue.filter(id => filteredBatches.some((b: any) => b._id === id));
          if (validBatches.length !== currentBatchValue.length) {
            setValue(batchFieldName, validBatches);
          }
        }
      } else {
        // Single batch
        if (currentBatchValue) {
          const isValid = filteredBatches.some((b: any) => b._id === currentBatchValue);
          if (!isValid) {
            setValue(batchFieldName, '');
          }
        }
      }
    }
  }, [selectedCourseId, filteredBatches, setValue, batchFieldName, control, isMultiBatch]);

  const gridClass = layout === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-4';

  return (
    <div className={`${gridClass} ${className}`}>
      <FormField
        control={control}
        name={courseFieldName}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground dark:text-muted-foreground/60">Curriculum Course</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
              <FormControl>
                <SelectTrigger className="bg-muted/50 border-border rounded-xl h-12 focus:border-brand-500/50">
                  <SelectValue placeholder={isCoursesLoading ? "Scanning..." : "Select Course"} />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-background border-border max-h-64">
                {courses.map((course: any) => (
                  <SelectItem key={course._id} value={course._id} className="text-xs">
                    {course.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage className="text-[9px] uppercase font-bold text-red-700 dark:text-red-500" />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name={batchFieldName}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground dark:text-muted-foreground/60">Target Batch</FormLabel>
            {isMultiBatch ? (
              <FormControl>
                <div className="flex flex-wrap gap-2 p-3 bg-muted/50 border border-border rounded-xl min-h-12 max-h-48 overflow-y-auto">
                  {!selectedCourseId ? (
                    <span className="text-xs text-muted-foreground italic">Select Course First</span>
                  ) : isBatchesLoading ? (
                    <span className="text-xs text-muted-foreground italic">Scanning...</span>
                  ) : filteredBatches.length === 0 ? (
                    <span className="text-xs text-muted-foreground italic">No Batches Found</span>
                  ) : (
                    filteredBatches.map((batch: any) => {
                      const isChecked = Array.isArray(field.value) && field.value.includes(batch._id);
                      return (
                        <div
                          key={batch._id}
                          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border cursor-pointer text-xs font-bold transition-all ${isChecked ? 'bg-brand-500/20 border-brand-500 text-brand-700 dark:text-brand-500' : 'bg-background/40 border-border text-muted-foreground hover:border-white/30'}`}
                          onClick={() => {
                            const current = Array.isArray(field.value) ? field.value : [];
                            const newValue = isChecked ? current.filter(id => id !== batch._id) : [...current, batch._id];
                            field.onChange(newValue);
                          }}
                        >
                          <div className={`h-2 w-2 rounded-full ${isChecked ? 'bg-brand-500' : 'bg-accent'}`} />
                          {batch.name}
                        </div>
                      );
                    })
                  )}
                </div>
              </FormControl>
            ) : (
            <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
                value={field.value}
                disabled={!selectedCourseId || filteredBatches.length === 0}
            >
              <FormControl>
                <SelectTrigger className="bg-muted/50 border-border rounded-xl h-12 focus:border-brand-500/50">
                  <SelectValue placeholder={
                    !selectedCourseId ? "Select Course First" :
                    isBatchesLoading ? "Scanning..." :
                    filteredBatches.length === 0 ? "No Batches Found" : "Select Batch"
                  } />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-background border-border max-h-64">
                {filteredBatches.map((batch: any) => (
                  <SelectItem key={batch._id} value={batch._id} className="text-xs">
                    {batch.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            )}
            <FormMessage className="text-[9px] uppercase font-bold text-red-700 dark:text-red-500" />
          </FormItem>
        )}
      />
    </div>
  );
}
