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

const resourceSchema = z.object({
  title: z.string().min(2, 'Designation required'),
  description: z.string().min(5, 'Operational summary required'),
  type: z.enum(['video', 'pdf', 'link', 'doc', 'image']),
  fileUrl: z.string().optional(),
  batchId: z.string().min(1, 'Cohort target required'),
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
      console.log('[Content Flow] Initiating Asset Injection Protocol:', values);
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
        console.log('[Content Flow] Cloud Synchronization Successful:', finalUrl);
      }

      if (!finalUrl && values.type !== 'link') {
        toast({ 
          variant: "destructive", 
          title: "Incomplete Protocol", 
          description: "Source link or file upload is mandatory" 
        });
        return;
      }

      // Automatically link the course associated with the selected batch
      const selectedBatch = batches.find(b => b._id === values.batchId);
      
      const submissionData = {
        ...values,
        fileUrl: finalUrl,
        batch: values.batchId,
        course: selectedBatch?.course?._id || selectedBatch?.course // Handle both populated/unpopulated
      };

      // Remove the local UI field
      delete (submissionData as any).batchId;

      await Promise.resolve(onSubmit(submissionData));
      
      console.log('[Content Flow] Curriculum Matrix Synchronized Successfully.');
      form.reset();
      setSelectedFile(null);
    } catch (error) {
      setIsUploading(false);
      console.error('[Content Flow] Synthesis Failure:', error);
      toast({ 
        variant: "destructive", 
        title: "Projection Failed", 
        description: "Asset projection failed during upload sequence." 
      });
    }
  };

  const isLoading = isSaving || isUploading;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] border-white/5 bg-[#0a0a0a] shadow-2xl p-0 overflow-hidden rounded-[2.5rem]">
        <DialogHeader className="p-8 pb-4">
          <div className="flex items-center gap-2 text-emerald-500 mb-2">
             <ShieldCheck className="h-4 w-4" />
             <span className="text-[9px] font-black uppercase tracking-[0.3em]">Institutional Repository</span>
          </div>
          <DialogTitle className="text-3xl font-black uppercase italic tracking-tighter">
            Append <span className="text-emerald-500">Asset</span>
          </DialogTitle>
          <DialogDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
            Inject new digital curriculum metadata into the cohort matrix.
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
                    <FormLabel>Asset Designation (Title)</FormLabel>
                    <FormControl>
                      <Input placeholder="E.g., Batch Logic Synchronization..." {...field} />
                    </FormControl>
                    <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="batchId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Cohort Matrix</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-white/5 border-white/10 rounded-xl h-12 focus:border-emerald-500/50">
                          <SelectValue placeholder="DESIGNATE TARGET BATCH..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-black border-white/10">
                        {batches.map((batch) => (
                          <SelectItem key={batch._id} value={batch._id}>
                             {batch.name} — {batch.course?.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-[9px] uppercase font-bold text-red-400" />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Asset Protocol</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-white/5 border-white/10 rounded-xl h-10 focus:border-emerald-500/50">
                            <SelectValue placeholder="Select type..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-black border-white/10">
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
                      className={`w-full h-10 rounded-xl border-dashed border-white/20 hover:border-emerald-500/40 hover:bg-emerald-500/5 transition-all ${selectedFile ? 'border-emerald-500/50 bg-emerald-500/5' : ''}`}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {selectedFile ? (
                        <FileCheck className="h-4 w-4 text-emerald-500" />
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
                    <FormLabel>Operational Summary</FormLabel>
                    <FormControl>
                      <Textarea 
                         placeholder="Describe the educational value of this asset..." 
                         className="resize-none min-h-[80px] border-white/10 bg-white/[0.03] focus-visible:border-emerald-500/50 rounded-xl"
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
                   className="w-full h-12 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-emerald-500/20"
                 >
                   {isLoading ? (
                     <div className="flex items-center gap-2">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>{isUploading ? 'SYNCHRONIZING CLOUD...' : 'INJECTING ASSET...'}</span>
                     </div>
                   ) : 'Authorize Asset Injection'}
                 </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
