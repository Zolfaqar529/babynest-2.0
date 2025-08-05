import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { 
  Heart, 
  Moon, 
  Activity, 
  Scale, 
  Smile,
  Frown,
  Meh,
  Check,
  ArrowLeft
} from "lucide-react";

interface TrackingData {
  mood: number;
  energy: number;
  sleep: number;
  symptoms: string[];
  weight: string;
  exercise: string;
  notes: string;
}

interface DailyTrackingProps {
  onBack: () => void;
  onSave: (data: TrackingData) => void;
}

export default function DailyTracking({ onBack, onSave }: DailyTrackingProps) {
  const [trackingData, setTrackingData] = useState<TrackingData>({
    mood: 5,
    energy: 5,
    sleep: 7,
    symptoms: [],
    weight: "",
    exercise: "",
    notes: ""
  });

  // Load existing data for today if it exists
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const existingHistory = localStorage.getItem("babynest_history") || localStorage.getItem("beenest_history") || localStorage.getItem("mammatracker_history");
    
    if (existingHistory) {
      const history = JSON.parse(existingHistory);
      const todayData = history.find((entry: any) => entry.date === today);
      
      if (todayData) {
        setTrackingData({
          mood: todayData.mood || 5,
          energy: todayData.energy || 5,
          sleep: todayData.sleep || 7,
          symptoms: todayData.symptoms || [],
          weight: todayData.weight || "",
          exercise: todayData.exercise || "",
          notes: todayData.notes || ""
        });
      }
    }
  }, []);

  const commonSymptoms = [
    "Kvalme", "Hovedpine", "Træthed", "Rygsmerter", 
    "Hævede fødder", "Heartburn", "Forstoppelse", "Søvnløshed",
    "Kramper", "Svimmelhed", "Åndedrætsbesvær", "Hyppig vandladning"
  ];

  const handleSymptomToggle = (symptom: string) => {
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

  const handleSave = () => {
    const dataWithDate = {
      ...trackingData,
      date: new Date().toISOString().split('T')[0] // Store as YYYY-MM-DD
    };
    
    // Save to localStorage directly for immediate persistence
    const today = new Date().toISOString().split('T')[0];
    const existingHistory = localStorage.getItem("babynest_history") || localStorage.getItem("beenest_history") || localStorage.getItem("mammatracker_history") || "[]";
    let history = JSON.parse(existingHistory);
    
    // Remove existing entry for today if it exists
    history = history.filter((entry: any) => entry.date !== today);
    
    // Add new entry
    history.push(dataWithDate);
    
    // Save to the primary storage key
    localStorage.setItem("babynest_history", JSON.stringify(history));
    
    onSave(dataWithDate);
    // Show success toast
    alert("Dine data er gemt! 📊");
    onBack();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-primary-glow/10 p-4 pb-28">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-6">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Tilbage
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Daglig tracking</h1>
            <p className="text-muted-foreground">Registrer hvordan du har det i dag</p>
          </div>
        </div>

        {/* Mood */}
        <div className="nordic-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Heart className="w-5 h-5 text-primary" />
            </div>
            <h3 className="text-lg font-playfair font-medium text-foreground">Humør</h3>
          </div>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground font-light">Meget dårligt</span>
              <span className="text-sm text-muted-foreground font-light">Fantastisk</span>
            </div>
            <Slider
              value={[trackingData.mood]}
              onValueChange={([value]) => setTrackingData(prev => ({ ...prev, mood: value }))}
              max={10}
              min={1}
              step={1}
              className="w-full"
            />
            <div className="flex items-center justify-center space-x-3 p-4 rounded-2xl bg-muted/30">
              {getMoodIcon(trackingData.mood)}
              <span className="font-medium">{getMoodLabel(trackingData.mood)} ({trackingData.mood}/10)</span>
            </div>
          </div>
        </div>

        {/* Energy */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="w-5 h-5 mr-2 text-success" />
              Energiniveau
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Meget træt</span>
              <span className="text-sm text-muted-foreground">Fuld af energi</span>
            </div>
            <Slider
              value={[trackingData.energy]}
              onValueChange={([value]) => setTrackingData(prev => ({ ...prev, energy: value }))}
              max={10}
              min={1}
              step={1}
              className="w-full"
            />
            <div className="text-center">
              <span className="font-medium">{trackingData.energy}/10</span>
            </div>
          </CardContent>
        </Card>

        {/* Sleep */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Moon className="w-5 h-5 mr-2 text-accent" />
              Søvn i nat
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sleep">Antal timer</Label>
              <Slider
                value={[trackingData.sleep]}
                onValueChange={([value]) => setTrackingData(prev => ({ ...prev, sleep: value }))}
                max={12}
                min={1}
                step={0.5}
                className="w-full"
              />
              <div className="text-center">
                <span className="font-medium">{trackingData.sleep} timer</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Symptoms */}
        <Card>
          <CardHeader>
            <CardTitle>Symptomer i dag</CardTitle>
            <p className="text-sm text-muted-foreground">Vælg alle der passer</p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {commonSymptoms.map((symptom, index) => (
                <Badge
                  key={index}
                  variant={trackingData.symptoms.includes(symptom) ? "default" : "outline"}
                  className="cursor-pointer text-center py-2 px-3 hover:bg-primary hover:text-primary-foreground transition-all"
                  onClick={() => handleSymptomToggle(symptom)}
                >
                  {trackingData.symptoms.includes(symptom) && (
                    <Check className="w-3 h-3 mr-1" />
                  )}
                  {symptom}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Weight & Exercise */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Scale className="w-5 h-5 mr-2 text-warning" />
                Vægt
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="weight">Vægt i kg (valgfrit)</Label>
                <Input
                  id="weight"
                  type="number"
                  placeholder="68.5"
                  value={trackingData.weight}
                  onChange={(e) => setTrackingData(prev => ({ ...prev, weight: e.target.value }))}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="w-5 h-5 mr-2 text-success" />
                Motion
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="exercise">Aktivitet i dag</Label>
                <Input
                  id="exercise"
                  placeholder="Gåtur 30 min"
                  value={trackingData.exercise}
                  onChange={(e) => setTrackingData(prev => ({ ...prev, exercise: e.target.value }))}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Notes */}
        <Card>
          <CardHeader>
            <CardTitle>Dagbog</CardTitle>
            <p className="text-sm text-muted-foreground">Hvordan har din dag været?</p>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Skriv dine tanker og oplevelser fra i dag..."
              value={trackingData.notes}
              onChange={(e) => setTrackingData(prev => ({ ...prev, notes: e.target.value }))}
              rows={4}
            />
          </CardContent>
        </Card>

        {/* Save button */}
        <Button 
          onClick={handleSave}
          className="w-full bg-gradient-to-r from-primary to-primary-glow hover:opacity-90 text-lg py-6"
        >
          <Check className="w-5 h-5 mr-2" />
          Gem dagens data
        </Button>
      </div>
    </div>
  );
}