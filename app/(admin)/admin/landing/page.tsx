'use client';

import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api-client';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Save } from 'lucide-react';

export default function LandingManagerPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await api.get('/settings');
      const settings = response.data.filter((s: any) => s.category === 'LANDING');
      
      const formattedData: any = {};
      settings.forEach((s: any) => {
        formattedData[s.key] = s.value;
      });
      
      setData(formattedData);
    } catch (error) {
      toast({ title: 'Failed to load landing settings', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (key: string, value: any) => {
    setSaving(true);
    try {
      await api.post('/settings/update-bulk', { [key]: value });
      toast({ title: 'Section updated successfully', className: 'bg-emerald-500 text-white' });
      await fetchData();
    } catch (error) {
      toast({ title: 'Failed to update section', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-brand-500" /></div>;
  }

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-black">Landing Page Manager</h1>
        <p className="text-muted-foreground mt-1">Manage all public website content dynamically.</p>
      </div>

      <Tabs defaultValue="LANDING_HERO" className="w-full">
        <TabsList className="w-full justify-start overflow-x-auto bg-card border">
          <TabsTrigger value="LANDING_HERO">Hero</TabsTrigger>
          <TabsTrigger value="LANDING_STATS">Stats</TabsTrigger>
          <TabsTrigger value="LANDING_COMPARISON">Comparison</TabsTrigger>
          <TabsTrigger value="LANDING_FEATURES">Features</TabsTrigger>
          <TabsTrigger value="LANDING_JOURNEY">Journey</TabsTrigger>
          <TabsTrigger value="LANDING_TESTIMONIALS">Testimonials</TabsTrigger>
          <TabsTrigger value="LANDING_FAQ">FAQ</TabsTrigger>
          <TabsTrigger value="LANDING_COUNTDOWN">Countdown</TabsTrigger>
          <TabsTrigger value="LANDING_CONTACT">Contact</TabsTrigger>
        </TabsList>

        {Object.keys(data).map((key) => (
          <TabsContent key={key} value={key} className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>{key.replace('LANDING_', '')} Configuration</CardTitle>
                <CardDescription>Edit the raw JSON configuration for this section. Be careful with formatting.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea 
                  defaultValue={JSON.stringify(data[key], null, 2)}
                  className="font-mono text-xs h-[400px] bg-muted/30"
                  onChange={(e) => {
                    try {
                      const parsed = JSON.parse(e.target.value);
                      data[key] = parsed;
                    } catch (err) {
                      // Invalid JSON, ignore until valid
                    }
                  }}
                />
                <Button 
                  onClick={() => handleSave(key, data[key])} 
                  disabled={saving}
                  className="w-full"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                  Save {key.replace('LANDING_', '')} Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
