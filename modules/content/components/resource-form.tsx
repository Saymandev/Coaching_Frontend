import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import api from '@/lib/api-client';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from '@/components/ui/dialog';
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Loader2, ShieldCheck, Upload, Link as LinkIcon, FileCheck } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { CourseBatchSelector } from '@/components/shared/course-batch-selector';

const resourceSchema = z.object({
  title: z.string().trim().min(2, 'Enter a title').max(200, 'Use no more than 200 characters'),
  description: z.string().trim().min(5, 'Enter a description'),
  type: z.enum(['video', 'pdf', 'link', 'doc', 'image']),
  fileUrl: z.string().optional(),
  courseId: z.string().min(1, 'Curriculum required'),
  batchId: z.string().min(1, 'Batch target required'),
});

type ResourceFormData = z.infer<typeof resourceSchema>;

interface ResourceFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
  batches?: any[];
}

export function ResourceForm({ open, onOpenChange, onSubmit, isLoading: isSaving, batches = [] }: ResourceFormProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const form = useForm<ResourceFormData>({
    resolver: zodResolver(resourceSchema),
    defaultValues: {
      title: '',
      description: '',
      type: 'pdf',
      fileUrl: '',
      courseId: '',
      batchId: '',
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Auto-set title if empty
      if (!form.getValues('title')) {
        form.setValue('title', file.name.split('.')[0]);
      }
      // Auto-detect type
      if (file.type.includes('video')) form.setValue('type', 'video');
      else if (file.type === 'application/pdf') form.setValue('type', 'pdf');
      else form.setValue('type', 'doc');
    }
  };

  const handleSubmit = async (values: ResourceFormData) => {
    try {
    
      let finalUrl = values.fileUrl;

      if (selectedFile) {
        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', selectedFile);

        const { data } = await api.post('/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        finalUrl = data.url;
        setIsUploading(false);
        
      }

      let validUrl = false;
      try { validUrl = ['https:', 'http:'].includes(new URL(finalUrl || '').protocol); } catch { /* Validation below. */ }
      if (!validUrl) {
        toast({ 
          variant: "destructive", 
          title: "Resource link required",
          description: "Upload a file or enter a valid HTTP or HTTPS link."
        });
        return;
      }

      // Automatically link the course associated with the selected batch
      
      const submissionData = {
        ...values,
        fileUrl: finalUrl,
        batch: values.batchId,
        course: values.courseId,
      };

      // Remove the local UI field
      delete (submissionData as any).batchId;
      delete (submissionData as any).courseId;

      await Promise.resolve(onSubmit(submissionData));
      
     
      form.reset();
      setSelectedFile(null);
    } catch (error) {
      setIsUploading(false);
      console.error('[Content Flow] Synthesis Failure:', error);
      toast({ 
        variant: "destructive", 
        title: "Could not save resource",
        description: "Your resource was not saved. Check the details and try again."
      });
    }
  };

  const isLoading = isSaving || isUploading;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90dvh] overflow-y-auto border-border/50 bg-card shadow-2xl p-0 rounded-2xl">
        <DialogHeader className="p-8 pb-4">
          <div className="flex items-center gap-2 text-brand-500 mb-2">
             <ShieldCheck className="h-4 w-4" />
             <span className="text-[9px] font-black uppercase tracking-[0.3em]">Institutional Repository</span>
          </div>
          <DialogTitle className="text-3xl font-black uppercase italic tracking-tighter">
            Add <span className="text-brand-500">resource</span>
          </DialogTitle>
          <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
            Upload a file or add a link for the selected course and batch.
          </DialogDescription>
        </DialogHeader>

        <div className="px-8 pb-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-5 pt-2">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="For example, Physics revision notes" {...field} />
                    </FormControl>
                    <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                  </FormItem>
                )}
              />

              <CourseBatchSelector 
                control={form.control} 
                setValue={form.setValue} 
                courseFieldName="courseId"
                batchFieldName="batchId"
                layout="stack"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Resource type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-muted/50 border-border rounded-xl h-10 focus:border-brand-500/50">
                            <SelectValue placeholder="Select type..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-background border-border">
                          <SelectItem value="video">VIDEO TERMINAL</SelectItem>
                          <SelectItem value="pdf">DOCUMENT (PDF)</SelectItem>
                          <SelectItem value="link">EXTERNAL LINK</SelectItem>
                          <SelectItem value="doc">DOC/OTHER</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />

                <FormItem>
                  <FormLabel>Ingestion Mode</FormLabel>
                  <div className="flex gap-2">
                    <input 
                      type="file" 
                      hidden 
                      ref={fileInputRef} 
                      onChange={handleFileChange}
                    />
                    <Button 
                      type="button"
                      variant="outline"
                      className={`w-full h-10 rounded-xl border-dashed border-border hover:border-brand-500/40 hover:bg-brand-500/5 transition-all ${selectedFile ? 'border-brand-500/50 bg-brand-500/5' : ''}`}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {selectedFile ? (
                        <FileCheck className="h-4 w-4 text-brand-500" />
                      ) : (
                        <Upload className="h-4 w-4 text-muted-foreground mr-2" />
                      )}
                      <span className="text-[10px] uppercase font-black tracking-wider truncate max-w-[80px]">
                        {selectedFile ? selectedFile.name : 'UPLOAD'}
                      </span>
                    </Button>
                  </div>
                </FormItem>
              </div>

              {!selectedFile && (
                <FormField
                  control={form.control}
                  name="fileUrl"
                  render={({ field }) => (
                    <FormItem className="animate-in fade-in slide-in-from-top-2 duration-300">
                      <FormLabel className="flex items-center gap-2">
                        <LinkIcon className="h-3 w-3" /> Source URL (Secondary)
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="https://..." {...field} />
                      </FormControl>
                      <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea 
                         placeholder="Describe the educational value of this asset..." 
                         className="resize-none min-h-[80px] border-border bg-white/[0.03] focus-visible:border-brand-500/50 rounded-xl"
                         {...field} 
                      />
                    </FormControl>
                    <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                  </FormItem>
                )}
              />

              <div className="flex justify-end pt-4">
                 <Button 
                   type="submit" 
                   disabled={isLoading}
                   className="w-full h-12 rounded-xl bg-brand-500 hover:bg-brand-600 text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-brand-500/20"
                 >
                   {isLoading ? (
                     <div className="flex items-center gap-2">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>{isUploading ? 'Uploading...' : 'Saving...'}</span>
                     </div>
                   ) : 'Save resource'}
                 </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
