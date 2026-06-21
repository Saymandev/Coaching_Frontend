'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Save, Image as ImageIcon, Type, AlignLeft, LayoutGrid } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import api from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';
import { motion, Reorder } from 'framer-motion';

interface Slide {
  image: string;
  title: string;
  description: string;
}

export default function BrandingPage() {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchSlides();
  }, []);

  const fetchSlides = async () => {
    try {
      const { data } = await api.get('/settings');
      const sliderSetting = data.find((s: any) => s.key === 'AUTH_SLIDER_SLIDES');
      if (sliderSetting) {
        setSlides(sliderSetting.value);
      }
    } catch (error) {
      console.error('Failed to fetch slides:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddSlide = () => {
    setSlides([...slides, { image: '', title: '', description: '' }]);
  };

  const handleRemoveSlide = (index: number) => {
    const newSlides = [...slides];
    newSlides.splice(index, 1);
    setSlides(newSlides);
  };

  const handleSlideChange = (index: number, field: keyof Slide, value: string) => {
    const newSlides = [...slides];
    newSlides[index][field] = value;
    setSlides(newSlides);
  };

  const handleSave = async () => {
    try {
      await api.post('/settings/update-bulk', {
        AUTH_SLIDER_SLIDES: slides
      });
      toast({
        title: "Matrix Synchronized",
        description: "Institutional branding assets have been updated across all terminals.",
      });
    } catch (error) {
      toast({
        title: "Synchronization Failure",
        description: "Failed to update branding matrix.",
        variant: "destructive"
      });
    }
  };

  const handleFileChange = async (index: number, file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
      toast({
        title: "Uploading Asset",
        description: "Transmitting cinematic data to the institutional cloud...",
      });

      const { data } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      const newSlides = [...slides];
      newSlides[index].image = data.url;
      setSlides(newSlides);

      toast({
        title: "Transmission Complete",
        description: "Asset successfully synchronized with the academy matrix.",
      });
    } catch (error) {
      toast({
        title: "Upload Failure",
        description: "Protocol interruption during cloud transmission.",
        variant: "destructive"
      });
    }
  };

  if (isLoading) return <div className="p-10 animate-pulse text-brand-500 font-black uppercase tracking-[0.5em]">Accessing Branding Core...</div>;

  return (
    <div className="max-w-4xl space-y-10 pb-20">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-black uppercase tracking-tighter italic">Branding <span className="text-brand-500 not-italic">Matrix</span></h1>
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground/40">Oversee the institutional cinematic portal assets.</p>
        </div>
        <div className="flex gap-4">
          <Button 
            variant="outline" 
            className="border-border/50 bg-muted/50 hover:bg-muted rounded-xl px-6 h-12 gap-2"
            onClick={handleAddSlide}
          >
            <Plus className="h-4 w-4 text-brand-500" />
            <span className="text-[10px] font-black uppercase tracking-widest">Add Vector</span>
          </Button>
          <Button 
            className="bg-brand-500 hover:bg-brand-600 text-black rounded-xl px-8 h-12 gap-2 shadow-lg shadow-brand-500/20"
            onClick={handleSave}
          >
            <Save className="h-4 w-4" />
            <span className="text-[10px] font-black uppercase tracking-widest">Sync Matrix</span>
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        <Reorder.Group axis="y" values={slides} onReorder={setSlides} className="space-y-6">
          {slides.map((slide, index) => (
            <Reorder.Item 
              key={index} 
              value={slide}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="group relative bg-card border border-border/50 rounded-[2rem] p-8 hover:border-brand-500/20 transition-all shadow-2xl"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                {/* Image Preview/URL */}
                <div className="md:col-span-4 space-y-4">
                  <div className="relative aspect-video rounded-2xl overflow-hidden bg-muted/50 border border-border/50 flex items-center justify-center group-hover:border-brand-500/30 transition-all cursor-pointer overflow-hidden">
                    {slide.image ? (
                      <img src={slide.image} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="h-8 w-8 text-white/5" />
                    )}
                    
                    {/* Upload Overlay */}
                    <label className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 cursor-pointer">
                      <ImageIcon className="h-6 w-6 text-brand-500" />
                      <span className="text-[8px] font-black uppercase tracking-widest text-foreground">Upload Asset</span>
                      <input 
                        type="file" 
                        className="hidden" 
                        accept="image/*"
                        onChange={(e) => e.target.files?.[0] && handleFileChange(index, e.target.files[0])}
                      />
                    </label>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50 ml-1">Asset URL</Label>
                    <Input 
                      value={slide.image}
                      onChange={(e) => handleSlideChange(index, 'image', e.target.value)}
                      placeholder="/branding/slide-x.png"
                      className="bg-white/[0.03] border-border/50 rounded-xl h-10 text-[10px] font-bold uppercase tracking-widest focus:border-brand-500/50"
                    />
                  </div>
                </div>

                {/* Content Details */}
                <div className="md:col-span-7 space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50 ml-1">Vector Title</Label>
                    <Input 
                      value={slide.title}
                      onChange={(e) => handleSlideChange(index, 'title', e.target.value)}
                      placeholder="e.g. Precision Learning"
                      className="bg-white/[0.03] border-border/50 rounded-xl h-12 text-xs font-black uppercase tracking-widest focus:border-brand-500/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50 ml-1">Operational Description</Label>
                    <Textarea 
                      value={slide.description}
                      onChange={(e) => handleSlideChange(index, 'description', e.target.value)}
                      placeholder="Describe the institutional impact..."
                      className="bg-white/[0.03] border-border/50 rounded-2xl min-h-[100px] text-[10px] font-bold uppercase tracking-widest leading-relaxed focus:border-brand-500/50"
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="md:col-span-1 flex flex-col items-center justify-center gap-4">
                   <div className="cursor-grab active:cursor-grabbing p-2 hover:bg-muted/50 rounded-lg transition-colors">
                      <LayoutGrid className="h-4 w-4 text-white/10" />
                   </div>
                   <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-red-500/40 hover:text-red-500 hover:bg-red-500/5 rounded-xl"
                    onClick={() => handleRemoveSlide(index)}
                   >
                     <Trash2 className="h-4 w-4" />
                   </Button>
                </div>
              </div>
            </Reorder.Item>
          ))}
        </Reorder.Group>

        {slides.length === 0 && (
          <div className="border-2 border-dashed border-border/50 rounded-[3rem] p-20 flex flex-col items-center justify-center text-center space-y-6">
            <div className="w-20 h-20 rounded-full bg-muted/50 flex items-center justify-center">
              <ImageIcon className="h-10 w-10 text-white/10" />
            </div>
            <div className="space-y-2">
               <h3 className="text-sm font-black uppercase tracking-widest">Branding Matrix Empty</h3>
               <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40 max-w-xs">Initialize the institutional portal by adding cinematic vectors to the slider.</p>
            </div>
            <Button 
              className="bg-brand-500 hover:bg-brand-600 text-black rounded-xl px-10 h-12"
              onClick={handleAddSlide}
            >
              <span className="text-[10px] font-black uppercase tracking-widest">Initialize Matrix</span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
