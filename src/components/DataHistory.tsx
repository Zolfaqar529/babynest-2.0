import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import DailyReportComplete from "./DailyReportComplete";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import { useAIResponses } from "@/hooks/useAIResponses";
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
  const { dailyEntries, loading } = useSupabaseData();
  const { aiResponses } = useAIResponses();
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Group entries by date for better overview
  const entriesByDate = dailyEntries.reduce((acc, entry) => {
    if (!acc[entry.date]) {
      acc[entry.date] = [];
    }
    acc[entry.date].push(entry);
    return acc;
  }, {} as Record<string, typeof dailyEntries>);

  const dates = Object.keys(entriesByDate).sort((a, b) => 
    new Date(b).getTime() - new Date(a).getTime()
  );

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
            <h1 className="text-base font-bold">Mine Data & Historik</h1>
            <p className="text-xs text-muted-foreground">
              {dailyEntries.length} registreringer + {aiResponses.length} AI samtaler
            </p>
          </div>
        </div>

        {/* Complete Daily Report Component */}
        <DailyReportComplete selectedDate={selectedDate || undefined} />

        {/* History list */}
        {loading ? (
          <Card>
            <CardContent className="p-12 text-center">
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-muted rounded w-3/4 mx-auto"></div>
                <div className="h-4 bg-muted rounded w-1/2 mx-auto"></div>
              </div>
            </CardContent>
          </Card>
        ) : dates.length === 0 ? (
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
            {/* Date-grouped entries */}
            {dates.map((date) => {
              const dateEntries = entriesByDate[date];
              const mainEntry = dateEntries[0]; // Use first entry for main display
              
              return (
              <Card 
                key={`entry-${date}`} 
                className={`overflow-hidden cursor-pointer transition-all hover:shadow-md ${
                  selectedDate === date ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => setSelectedDate(selectedDate === date ? null : date)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg flex items-center">
                        <Activity className="w-5 h-5 mr-2 text-primary" />
                        {formatDate(date)}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {getDaysAgo(date)} • {dateEntries.length} registrering{dateEntries.length !== 1 ? 'er' : ''}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {/* Quick overview metrics */}
                  <div className="grid grid-cols-3 gap-3">
                    {mainEntry.mood && (
                      <div className="flex items-center space-x-2 p-2 bg-muted/30 rounded-lg">
                        {getMoodIcon(mainEntry.mood)}
                        <div>
                          <p className="text-xs text-muted-foreground">Humør</p>
                          <p className="font-medium text-sm">{mainEntry.mood}/10</p>
                        </div>
                      </div>
                    )}
                    
                    {mainEntry.energy_level && (
                      <div className="flex items-center space-x-2 p-2 bg-muted/30 rounded-lg">
                        <Activity className="w-4 h-4 text-success" />
                        <div>
                          <p className="text-xs text-muted-foreground">Energi</p>
                          <p className="font-medium text-sm">{mainEntry.energy_level}/10</p>
                        </div>
                      </div>
                    )}
                    
                    {mainEntry.sleep && (
                      <div className="flex items-center space-x-2 p-2 bg-muted/30 rounded-lg">
                        <Moon className="w-4 h-4 text-accent" />
                        <div>
                          <p className="text-xs text-muted-foreground">Søvn</p>
                          <p className="font-medium text-sm">{mainEntry.sleep}t</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Quick symptoms preview */}
                  {mainEntry.symptoms && mainEntry.symptoms.length > 0 && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {mainEntry.symptoms.length} symptom{mainEntry.symptoms.length !== 1 ? 'er' : ''} registreret
                      </p>
                    </div>
                  )}

                  <p className="text-xs text-muted-foreground">
                    Klik for at se fuld rapport →
                  </p>
                </CardContent>
              </Card>
            );
            })}

            {/* Legacy wellbeing data from localStorage - gradually phase out */}
            {/* This section can be removed once all users have migrated to Supabase */}
          </div>
        )}
      </div>
    </div>
  );
}