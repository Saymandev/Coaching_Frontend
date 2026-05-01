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
  layout = 'grid'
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
    const currentBatchId = control._formValues[batchFieldName];
    if (currentBatchId && selectedCourseId) {
      const isValid = filteredBatches.some((b: any) => b._id === currentBatchId);
      if (!isValid) {
        setValue(batchFieldName, '');
      }
    }
  }, [selectedCourseId, filteredBatches, setValue, batchFieldName, control]);

  const gridClass = layout === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-4';

  return (
    <div className={`${gridClass} ${className}`}>
      <FormField
        control={control}
        name={courseFieldName}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/60">Curriculum Framework</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
              <FormControl>
                <SelectTrigger className="bg-white/5 border-white/10 rounded-xl h-12 focus:border-emerald-500/50">
                  <SelectValue placeholder={isCoursesLoading ? "Scanning..." : "Select Course"} />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-black border-white/10 max-h-64">
                {courses.map((course: any) => (
                  <SelectItem key={course._id} value={course._id} className="text-xs">
                    {course.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage className="text-[9px] uppercase font-bold text-red-500" />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name={batchFieldName}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/60">Target Cohort</FormLabel>
            <Select 
                onValueChange={field.onChange} 
                defaultValue={field.value} 
                value={field.value}
                disabled={!selectedCourseId || filteredBatches.length === 0}
            >
              <FormControl>
                <SelectTrigger className="bg-white/5 border-white/10 rounded-xl h-12 focus:border-emerald-500/50">
                  <SelectValue placeholder={
                    !selectedCourseId ? "Select Course First" :
                    isBatchesLoading ? "Scanning..." : 
                    filteredBatches.length === 0 ? "No Batches Found" : "Select Batch"
                  } />
                </SelectTrigger>
              </FormControl>
              <SelectContent className="bg-black border-white/10 max-h-64">
                {filteredBatches.map((batch: any) => (
                  <SelectItem key={batch._id} value={batch._id} className="text-xs">
                    {batch.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage className="text-[9px] uppercase font-bold text-red-500" />
          </FormItem>
        )}
      />
    </div>
  );
}
