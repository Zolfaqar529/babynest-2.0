import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import DailyReport from "./DailyReport";
import { 
  ArrowLeft,
  Heart,
  Moon,
  Activity,
  Scale,
  Calendar,
  Trash2,
  Smile,
  Frown,
  Meh,
  Brain
} from "lucide-react";

interface TrackingData {
  mood: number;
  energy: number;
  sleep: number;
  symptoms: string[];
  weight: string;
  exercise: string;
  notes: string;
  date: string;
}

interface DataHistoryProps {
  onBack: () => void;
}

export default function DataHistory({ onBack }: DataHistoryProps) {
  const [historyData, setHistoryData] = useState<TrackingData[]>([]);
  const [wellbeingHistory, setWellbeingHistory] = useState<any[]>([]);

  useEffect(() => {
    const savedHistory = localStorage.getItem("babynest_history") || localStorage.getItem("beenest_history") || localStorage.getItem("mammatracker_history");
    const savedWellbeing = localStorage.getItem("babynest_wellbeing") || localStorage.getItem("beenest_wellbeing") || localStorage.getItem("mammatracker_wellbeing");
    
    if (savedHistory) {
      const data = JSON.parse(savedHistory);
      // Sort by date descending (newest first)
      const sortedData = data.sort((a: TrackingData, b: TrackingData) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      setHistoryData(sortedData);
    }
    
    if (savedWellbeing) {
      const data = JSON.parse(savedWellbeing);
      const sortedData = data.sort((a: any, b: any) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      setWellbeingHistory(sortedData);
    }
  }, []);

  const deleteEntry = (dateToDelete: string) => {
    const updatedHistory = historyData.filter(entry => entry.date !== dateToDelete);
    setHistoryData(updatedHistory);
    localStorage.setItem("babynest_history", JSON.stringify(updatedHistory));
  };

  const getMoodIcon = (mood: number) => {
    if (mood <= 3) return <Frown className="w-4 h-4 text-destructive" />;
    if (mood <= 7) return <Meh className="w-4 h-4 text-warning" />;
    return <Smile className="w-4 h-4 text-success" />;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("da-DK", { 
      weekday: "long", 
      year: "numeric", 
      month: "long", 
      day: "numeric" 
    });
  };

  const getDaysAgo = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const diffTime = today.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "I dag";
    if (diffDays === 1) return "I går";
    return `${diffDays} dage siden`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-primary-glow/10 p-4 pb-20">
      <div className="max-w-sm mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-6">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Tilbage
          </Button>
          <div>
            <h1 className="text-lg font-bold">Mine Data & Historik</h1>
            <p className="text-muted-foreground">
              {historyData.length + wellbeingHistory.length} registreringer i alt
            </p>
          </div>
        </div>

        {/* Daily Report Component */}
        <DailyReport userProfile={{
          motherName: "Sara",
          expectedDate: "2024-12-15",
          babyName: "Luna",
          babyGender: "pige",
          isPostpartum: false
        }} />

        {/* History list */}
        {historyData.length === 0 && wellbeingHistory.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium mb-2">Ingen data endnu</h3>
              <p className="text-muted-foreground mb-4">
                Start med at registrere dine daglige data for at se din historik her.
              </p>
              <Button onClick={onBack}>
                Begynd at tracke
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {/* Tracking Data */}
            {historyData.map((entry, index) => (
              <Card key={`tracking-${entry.date}`} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg flex items-center">
                        <Activity className="w-5 h-5 mr-2 text-primary" />
                        Daglig tracking - {formatDate(entry.date)}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">{getDaysAgo(entry.date)}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteEntry(entry.date)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {/* Main metrics */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center space-x-2 p-3 bg-muted/50 rounded-lg">
                      {getMoodIcon(entry.mood)}
                      <div>
                        <p className="text-sm text-muted-foreground">Humør</p>
                        <p className="font-medium">{entry.mood}/10</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 p-3 bg-muted/50 rounded-lg">
                      <Activity className="w-4 h-4 text-success" />
                      <div>
                        <p className="text-sm text-muted-foreground">Energi</p>
                        <p className="font-medium">{entry.energy}/10</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 p-3 bg-muted/50 rounded-lg">
                      <Moon className="w-4 h-4 text-accent" />
                      <div>
                        <p className="text-sm text-muted-foreground">Søvn</p>
                        <p className="font-medium">{entry.sleep}t</p>
                      </div>
                    </div>
                    
                    {entry.weight && (
                      <div className="flex items-center space-x-2 p-3 bg-muted/50 rounded-lg">
                        <Scale className="w-4 h-4 text-warning" />
                        <div>
                          <p className="text-sm text-muted-foreground">Vægt</p>
                          <p className="font-medium">{entry.weight}kg</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Symptoms */}
                  {entry.symptoms.length > 0 && (
                    <div>
                      <p className="font-medium mb-2">Symptomer:</p>
                      <div className="flex flex-wrap gap-2">
                        {entry.symptoms.map((symptom, idx) => (
                          <Badge key={idx} variant="secondary">
                            {symptom}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Exercise */}
                  {entry.exercise && (
                    <div>
                      <p className="font-medium mb-1">Aktivitet:</p>
                      <p className="text-muted-foreground">{entry.exercise}</p>
                    </div>
                  )}

                  {/* Notes */}
                  {entry.notes && (
                    <div>
                      <p className="font-medium mb-1">Noter:</p>
                      <p className="text-muted-foreground bg-muted/30 p-3 rounded-lg">
                        {entry.notes}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}

            {/* Wellbeing Data */}
            {wellbeingHistory.map((entry, index) => (
              <Card key={`wellbeing-${entry.date}`} className="overflow-hidden border-success/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg flex items-center">
                        <Heart className="w-5 h-5 mr-2 text-success" />
                        Mit velbefindende - {formatDate(entry.date)}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">{getDaysAgo(entry.date)}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const newHistory = wellbeingHistory.filter((_, i) => i !== index);
                        setWellbeingHistory(newHistory);
                        localStorage.setItem("babynest_wellbeing", JSON.stringify(newHistory));
                      }}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {/* Physical symptoms */}
                  {entry.physicalSymptoms && entry.physicalSymptoms.length > 0 && (
                    <div>
                      <p className="font-medium mb-2 flex items-center">
                        <Heart className="w-4 h-4 mr-1 text-primary" />
                        Kropsfornemmelser:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {entry.physicalSymptoms.map((symptom: string, idx: number) => (
                          <Badge key={idx} variant="outline" className="border-primary/20 text-primary">
                            {symptom}
                          </Badge>
                        ))}
                      </div>
                      {entry.otherPhysical && (
                        <p className="text-sm text-muted-foreground mt-2 italic">
                          Andet: {entry.otherPhysical}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Emotional state */}
                  {entry.emotionalState && entry.emotionalState.length > 0 && (
                    <div>
                      <p className="font-medium mb-2 flex items-center">
                        <Brain className="w-4 h-4 mr-1 text-accent" />
                        Følelsesmæssigt:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {entry.emotionalState.map((emotion: string, idx: number) => (
                          <Badge key={idx} variant="outline" className="border-accent/20 text-accent">
                            {emotion}
                          </Badge>
                        ))}
                      </div>
                      {entry.otherEmotional && (
                        <p className="text-sm text-muted-foreground mt-2 italic">
                          Andet: {entry.otherEmotional}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Comment */}
                  {entry.comment && (
                    <div>
                      <p className="font-medium mb-1">Dine tanker:</p>
                      <p className="text-muted-foreground bg-muted/30 p-3 rounded-lg">
                        {entry.comment}
                      </p>
                    </div>
                  )}

                  {/* AI Response */}
                  {entry.aiResponse && (
                    <div className="p-3 bg-gradient-to-r from-success/5 to-accent/5 rounded-lg border border-success/20">
                      <p className="font-medium mb-1 text-success flex items-center">
                        <Heart className="w-4 h-4 mr-1" />
                        AI Rådgiver:
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {entry.aiResponse}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}