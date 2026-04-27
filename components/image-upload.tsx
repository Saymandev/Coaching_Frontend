'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { ImageIcon, Loader2, UploadCloud, X } from 'lucide-react';
import api from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  className?: string;
}

export function ImageUpload({ value, onChange, className }: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        variant: "destructive",
        title: "Protocol Error",
        description: "Only image assets are accepted for identity synthesis."
      });
      return;
    }

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append('file', file);

      const { data } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      onChange(data.url);
      toast({
        title: "Identity Signal Uploaded",
        description: "The image asset has been successfully transmitted."
      });
    } catch (error) {
      console.error('Upload failed:', error);
      toast({
        variant: "destructive",
        title: "Link Interrupted",
        description: "Failed to transmit the image asset through the matrix."
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className={cn("space-y-4 w-full", className)}>
      <div 
        onClick={() => !isUploading && fileInputRef.current?.click()}
        className={cn(
          "relative group cursor-pointer border-2 border-dashed border-white/5 rounded-[2rem] h-52 flex flex-col items-center justify-center transition-all hover:border-emerald-500/30 hover:bg-emerald-500/[0.02] overflow-hidden bg-white/[0.01]",
          value && "border-none shadow-2xl shadow-emerald-500/5"
        )}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleUpload} 
          className="hidden" 
          accept="image/*"
        />

        {value ? (
          <>
            <img src={value} alt="Upload" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center gap-3">
               <div className="h-14 w-14 rounded-full bg-emerald-500 flex items-center justify-center shadow-2xl shadow-emerald-500/40">
                  <UploadCloud className="h-7 w-7 text-black" />
               </div>
               <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white drop-shadow-md">Update Identity Matrix</span>
            </div>
            <button 
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              className="absolute top-4 right-4 h-10 w-10 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white flex items-center justify-center hover:bg-red-500 hover:border-red-500 transition-all shadow-xl z-20"
            >
              <X className="h-5 w-5" />
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-4 text-muted-foreground group-hover:text-emerald-500 transition-all duration-500">
            {isUploading ? (
              <div className="relative">
                 <div className="absolute inset-0 bg-emerald-500/20 blur-xl animate-pulse rounded-full" />
                 <Loader2 className="h-12 w-12 animate-spin text-emerald-500 relative" />
              </div>
            ) : (
              <div className="h-20 w-20 rounded-[1.5rem] bg-white/[0.03] border border-white/5 flex items-center justify-center mb-1 group-hover:scale-110 group-hover:border-emerald-500/20 transition-all duration-500 shadow-inner">
                 <ImageIcon className="h-10 w-10 opacity-40 group-hover:opacity-100 transition-opacity" />
              </div>
            )}
            <div className="text-center space-y-1">
              <p className="text-[11px] font-black uppercase tracking-[0.2em] group-hover:tracking-[0.3em] transition-all">
                {isUploading ? "Transmitting Signal..." : "Initialize Asset Upload"}
              </p>
              <p className="text-[9px] font-bold opacity-30 uppercase tracking-widest">
                Support: JPG • PNG • WebP
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
