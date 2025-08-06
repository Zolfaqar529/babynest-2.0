import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import { 
  Heart, 
  Moon, 
  Activity, 
  Scale, 
  Smile,
  Frown,
  Meh,
  Check,
  ArrowLeft,
  Save
} from "lucide-react";
import { AnimatedButton } from '@/components/ui/animated-button';

interface TrackingData {
  mood: number;
  energy: number;
  sleep: number;
  symptoms: string[];
  weight: string;
  exercise: string;
  notes: string;
  stress_level: number;
  sleep_quality: number;
  nausea_level: number;
  date?: string;
}

interface DailyTrackingProps {
  onBack: () => void;
  onSave?: (data: TrackingData) => void;
}

export default function DailyTracking({ onBack, onSave }: DailyTrackingProps) {
  const { saveDailyEntry, getTodayEntry, refreshData } = useSupabaseData();
  const { toast } = useToast();
  
  const [trackingData, setTrackingData] = useState<TrackingData>({
    mood: 5,
    energy: 5,
    sleep: 7,
    symptoms: [],
    weight: "",
    exercise: "",
    notes: "",
    stress_level: 5,
    sleep_quality: 7,
    nausea_level: 1
  });

  // Load existing data for today if it exists
  useEffect(() => {
    const todayEntry = getTodayEntry();
    
    if (todayEntry) {
      setTrackingData({
        mood: todayEntry.mood || 5,
        energy: todayEntry.energy_level || 5,
        sleep: todayEntry.sleep || 7,
        symptoms: todayEntry.symptoms || [],
        weight: todayEntry.weight || "",
        exercise: todayEntry.exercise || "",
        notes: todayEntry.notes || "",
        stress_level: todayEntry.stress_level || 5,
        sleep_quality: todayEntry.sleep_quality || 7,
        nausea_level: todayEntry.nausea_level || 1
      });
    }
  }, [getTodayEntry]);

  const commonSymptoms = [
    "Kvalme", "Hovedpine", "Træthed", "Rygsmerter", 
    "Hævede fødder", "Heartburn", "Forstoppelse", "Søvnløshed",
    "Kramper", "Svimmelhed", "Åndedrætsbesvær", "Hyppig vandladning"
  ];

  const handleSymptomToggle = (symptom: string) => {
    console.log('Symptom clicked:', symptom);
    setTrackingData(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(symptom)
        ? prev.symptoms.filter(s => s !== symptom)
        : [...prev.symptoms, symptom]
    }));
  };

  const getMoodIcon = (mood: number) => {
    if (mood <= 3) return <Frown className="w-6 h-6 text-destructive" />;
    if (mood <= 7) return <Meh className="w-6 h-6 text-warning" />;
    return <Smile className="w-6 h-6 text-success" />;
  };

  const getMoodLabel = (mood: number) => {
    if (mood <= 3) return "Dårligt";
    if (mood <= 7) return "Okay";
    return "Godt";
  };

  const handleSave = async () => {
    const today = new Date().toISOString().split('T')[0];
    
    await saveDailyEntry({
      date: today,
      mood: trackingData.mood,
      energy_level: trackingData.energy,
      sleep: trackingData.sleep,
      symptoms: trackingData.symptoms,
      weight: trackingData.weight,
      exercise: trackingData.exercise,
      notes: trackingData.notes,
      stress_level: trackingData.stress_level,
      sleep_quality: trackingData.sleep_quality,
      nausea_level: trackingData.nausea_level,
      source_tab: 'tracking'
    });

    if (onSave) {
      onSave({ ...trackingData, date: today });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-primary-glow/10 p-4 pb-20" style={{ userSelect: 'none' }}>
      <div className="max-w-sm mx-auto space-y-4">
        {/* Debug info */}
        <div className="bg-red-100 p-2 rounded">
          <p>Debug: Mood = {trackingData.mood}</p>
          <p>Symptoms: {trackingData.symptoms.join(', ')}</p>
        </div>
        
        {/* Header */}
        <div className="flex items-center space-x-3 mb-4">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Tilbage
          </Button>
          <div>
            <h1 className="text-lg font-bold">Daglig tracking</h1>
            <p className="text-sm text-muted-foreground">Registrer hvordan du har det i dag</p>
          </div>
        </div>

        {/* Mood */}
        <div className="nordic-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Heart className="w-5 h-5 text-primary" />
            </div>
            <h3 className="text-base font-playfair font-medium text-foreground">Humør</h3>
          </div>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground font-light">Meget dårligt</span>
              <span className="text-sm text-muted-foreground font-light">Fantastisk</span>
            </div>
            <Slider
              value={[trackingData.mood]}
              onValueChange={([value]) => {
                console.log('Mood slider changed:', value);
                setTrackingData(prev => ({ ...prev, mood: value }));
              }}
              max={10}
              min={1}
              step={1}
              className="w-full touch-manipulation"
              style={{ 
                zIndex: 10,
                pointerEvents: 'auto',
                touchAction: 'none'
              }}
            />
            <div className="flex items-center justify-center space-x-3 p-4 rounded-2xl bg-muted/30">
              {getMoodIcon(trackingData.mood)}
              <span className="font-medium">{getMoodLabel(trackingData.mood)} ({trackingData.mood}/10)</span>
            </div>
          </div>
        </div>

        {/* Energy & Sleep Section */}
        <div className="nordic-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Activity className="w-5 h-5 text-primary" />
            </div>
            <h3 className="text-base font-playfair font-medium text-foreground">Energi og søvn</h3>
          </div>
          
          <div className="space-y-6">
            {/* Energy */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Energiniveau</Label>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Meget træt</span>
                <span>Fuld af energi</span>
              </div>
              <Slider
                value={[trackingData.energy]}
                onValueChange={([value]) => setTrackingData(prev => ({ ...prev, energy: value }))}
                max={10}
                min={1}
                step={1}
                className="w-full touch-manipulation"
                style={{ 
                  zIndex: 10,
                  pointerEvents: 'auto',
                  touchAction: 'none'
                }}
              />
              <div className="text-center">
                <span className="text-sm font-medium">{trackingData.energy}/10</span>
              </div>
            </div>

            {/* Sleep */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Søvn i nat (timer)</Label>
              <Slider
                value={[trackingData.sleep]}
                onValueChange={([value]) => setTrackingData(prev => ({ ...prev, sleep: value }))}
                max={12}
                min={1}
                step={0.5}
                className="w-full touch-manipulation"
                style={{ 
                  zIndex: 10,
                  pointerEvents: 'auto',
                  touchAction: 'none'
                }}
              />
              <div className="text-center">
                <span className="text-sm font-medium">{trackingData.sleep} timer</span>
              </div>
            </div>
          </div>
        </div>

        {/* Symptoms */}
        <div className="nordic-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Heart className="w-5 h-5 text-primary" />
            </div>
            <h3 className="text-base font-playfair font-medium text-foreground">Symptomer i dag</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-4">Vælg alle der passer</p>
          
          <div className="grid grid-cols-2 gap-3">
            {commonSymptoms.map((symptom, index) => (
              <Badge
                key={index}
                variant={trackingData.symptoms.includes(symptom) ? "default" : "outline"}
                className="cursor-pointer text-center py-3 px-4 hover:bg-primary hover:text-primary-foreground transition-all duration-200 pointer-events-auto touch-manipulation min-h-[44px] flex items-center justify-center"
                onClick={() => handleSymptomToggle(symptom)}
              >
                {trackingData.symptoms.includes(symptom) && (
                  <Check className="w-3 h-3 mr-1" />
                )}
                {symptom}
              </Badge>
            ))}
          </div>
        </div>

        {/* Weight & Exercise */}
        <div className="nordic-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Scale className="w-5 h-5 text-primary" />
            </div>
            <h3 className="text-base font-playfair font-medium text-foreground">Vægt og motion</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="weight" className="text-sm font-medium">Vægt i kg (valgfrit)</Label>
              <Input
                id="weight"
                type="number"
                placeholder="68.5"
                value={trackingData.weight}
                onChange={(e) => setTrackingData(prev => ({ ...prev, weight: e.target.value }))}
                className="mt-2"
              />
            </div>
            
            <div>
              <Label htmlFor="exercise" className="text-sm font-medium">Aktivitet i dag</Label>
              <Input
                id="exercise"
                placeholder="Gåtur 30 min"
                value={trackingData.exercise}
                onChange={(e) => setTrackingData(prev => ({ ...prev, exercise: e.target.value }))}
                className="mt-2"
              />
            </div>
          </div>
        </div>

        {/* Stress, Sleep Quality, Nausea */}
        <div className="nordic-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Moon className="w-5 h-5 text-primary" />
            </div>
            <h3 className="text-base font-playfair font-medium text-foreground">Følelsesmæssigt velbefindende</h3>
          </div>
          
          <div className="space-y-6">
            {/* Stress */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Stressniveau</Label>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Ingen stress</span>
                <span>Meget stresset</span>
              </div>
              <Slider
                value={[trackingData.stress_level]}
                onValueChange={([value]) => setTrackingData(prev => ({ ...prev, stress_level: value }))}
                max={10}
                min={1}
                step={1}
                className="w-full touch-manipulation"
                style={{ 
                  zIndex: 10,
                  pointerEvents: 'auto',
                  touchAction: 'none'
                }}
              />
              <div className="text-center">
                <span className="text-sm font-medium">{trackingData.stress_level}/10</span>
              </div>
            </div>

            {/* Sleep Quality */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Søvnkvalitet</Label>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Meget dårlig</span>
                <span>Fantastisk</span>
              </div>
              <Slider
                value={[trackingData.sleep_quality]}
                onValueChange={([value]) => setTrackingData(prev => ({ ...prev, sleep_quality: value }))}
                max={10}
                min={1}
                step={1}
                className="w-full touch-manipulation"
                style={{ 
                  zIndex: 10,
                  pointerEvents: 'auto',
                  touchAction: 'none'
                }}
              />
              <div className="text-center">
                <span className="text-sm font-medium">{trackingData.sleep_quality}/10</span>
              </div>
            </div>

            {/* Nausea */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Kvalme niveau</Label>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Ingen kvalme</span>
                <span>Meget kvalm</span>
              </div>
              <Slider
                value={[trackingData.nausea_level]}
                onValueChange={([value]) => setTrackingData(prev => ({ ...prev, nausea_level: value }))}
                max={10}
                min={1}
                step={1}
                className="w-full touch-manipulation"
                style={{ 
                  zIndex: 10,
                  pointerEvents: 'auto',
                  touchAction: 'none'
                }}
              />
              <div className="text-center">
                <span className="text-sm font-medium">{trackingData.nausea_level}/10</span>
              </div>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="nordic-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Heart className="w-5 h-5 text-primary" />
            </div>
            <h3 className="text-base font-playfair font-medium text-foreground">Dagbog</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-4">Hvordan har din dag været?</p>
          
          <Textarea
            placeholder="Skriv dine tanker og oplevelser fra i dag..."
            value={trackingData.notes}
            onChange={(e) => setTrackingData(prev => ({ ...prev, notes: e.target.value }))}
            rows={4}
          />
        </div>

        {/* Save button */}
        <AnimatedButton 
          onSave={handleSave}
          className="w-full bg-gradient-to-r from-primary to-primary-glow hover:opacity-90 text-lg py-6"
          successMessage="Dine daglige data er gemt!"
        >
          <Save className="w-5 h-5 mr-2" />
          Gem dagens data
        </AnimatedButton>
      </div>
    </div>
  );
}