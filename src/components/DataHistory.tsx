import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  Meh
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

  useEffect(() => {
    const savedHistory = localStorage.getItem("mammatracker_history");
    if (savedHistory) {
      const data = JSON.parse(savedHistory);
      // Sort by date descending (newest first)
      const sortedData = data.sort((a: TrackingData, b: TrackingData) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      setHistoryData(sortedData);
    }
  }, []);

  const deleteEntry = (dateToDelete: string) => {
    const updatedHistory = historyData.filter(entry => entry.date !== dateToDelete);
    setHistoryData(updatedHistory);
    localStorage.setItem("mammatracker_history", JSON.stringify(updatedHistory));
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
    <div className="min-h-screen bg-gradient-to-br from-background to-primary-glow/10 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-6">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Tilbage
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Mine Data & Historik</h1>
            <p className="text-muted-foreground">
              {historyData.length} dage registreret
            </p>
          </div>
        </div>

        {/* History list */}
        {historyData.length === 0 ? (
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
            {historyData.map((entry, index) => (
              <Card key={entry.date} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{formatDate(entry.date)}</CardTitle>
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
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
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
          </div>
        )}
      </div>
    </div>
  );
}