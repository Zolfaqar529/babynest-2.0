import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area
} from 'recharts';
import { ArrowLeft, TrendingUp, Heart, Brain, Zap } from 'lucide-react';
import { useSupabaseData } from '@/hooks/useSupabaseData';
import { format, parseISO, subDays } from 'date-fns';

interface AnalyticsProps {
  onBack: () => void;
}

export default function Analytics({ onBack }: AnalyticsProps) {
  const { dailyEntries, loading, refreshData } = useSupabaseData();
  
  // Refresh data when component mounts to ensure latest data
  React.useEffect(() => {
    refreshData();
  }, []);

  // Prepare data for charts
  const prepareChartData = () => {
    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const date = subDays(new Date(), 29 - i);
      const dateStr = format(date, 'yyyy-MM-dd');
      const entry = dailyEntries.find(e => e.date === dateStr);
      
      return {
        date: format(date, 'dd/MM'),
        fullDate: dateStr,
        energy: entry?.energy_level || null,
        mood: entry?.mood || null,
        sleep: entry?.sleep || null,
        sleep_quality: entry?.sleep_quality || null,
        stress: entry?.stress_level || null,
        nausea: entry?.nausea_level || null,
        weight: entry?.weight ? parseFloat(entry.weight) : null,
        hasData: !!entry,
        symptoms_count: entry?.symptoms?.length || 0
      };
    });

    return last30Days;
  };

  const prepareSymptomData = () => {
    const symptomCounts: { [key: string]: number } = {};
    
    dailyEntries.forEach(entry => {
      if (entry.symptoms) {
        entry.symptoms.forEach(symptom => {
          symptomCounts[symptom] = (symptomCounts[symptom] || 0) + 1;
        });
      }
    });

    return Object.entries(symptomCounts)
      .map(([symptom, count]) => ({ symptom, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  };

  const chartData = prepareChartData();
  const symptomData = prepareSymptomData();

  // Calculate averages
  const calculateAverage = (field: keyof typeof chartData[0]) => {
    const values = chartData
      .map(d => d[field])
      .filter(v => v !== null && typeof v === 'number') as number[];
    
    if (values.length === 0) return 0;
    return Math.round((values.reduce((sum, v) => sum + v, 0) / values.length) * 10) / 10;
  };

  const avgEnergy = calculateAverage('energy');
  const avgMood = calculateAverage('mood');
  const avgSleep = calculateAverage('sleep');
  const avgSleepQuality = calculateAverage('sleep_quality');
  const avgStress = calculateAverage('stress');
  const avgNausea = calculateAverage('nausea');
  
  // Calculate trends
  const recentData = chartData.slice(-7); // Last 7 days
  const olderData = chartData.slice(-14, -7); // Previous 7 days
  
  const getMoodTrend = () => {
    const recentAvg = recentData.filter(d => d.mood).reduce((sum, d) => sum + (d.mood || 0), 0) / recentData.filter(d => d.mood).length;
    const olderAvg = olderData.filter(d => d.mood).reduce((sum, d) => sum + (d.mood || 0), 0) / olderData.filter(d => d.mood).length;
    return recentAvg > olderAvg ? "forbedret" : recentAvg < olderAvg ? "forværret" : "stabilt";
  };
  
  const moodTrend = getMoodTrend();

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" onClick={onBack}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div className="h-8 w-32 bg-muted animate-pulse rounded"></div>
          </div>
          <div className="grid gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-64 bg-muted animate-pulse rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-lg font-semibold">Visuelle indsigter</h1>
            <p className="text-sm text-muted-foreground">Dine mønstre og udvikling over tid</p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Zap className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Gennemsnitlig energi</p>
                  <p className="text-lg font-semibold">{avgEnergy}/10</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-accent/10 rounded-lg">
                  <Brain className="w-4 h-4 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Gennemsnitlig humør</p>
                  <p className="text-lg font-semibold">{avgMood}/10</p>
                  <p className="text-xs text-muted-foreground">Trend: {moodTrend}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-success/10 rounded-lg">
                  <Heart className="w-4 h-4 text-success" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Gennemsnitlig søvn</p>
                  <p className="text-lg font-semibold">{avgSleep}t</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-warning/10 rounded-lg">
                  <TrendingUp className="w-4 h-4 text-warning" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Stress niveau</p>
                  <p className="text-lg font-semibold">{avgStress}/10</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Energy & Mood Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-sm">
              <TrendingUp className="w-4 h-4 mr-2 text-primary" />
              Energi og humør over tid
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="date" 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <YAxis 
                    domain={[0, 10]}
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="energy" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    name="Energi"
                    connectNulls={false}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="mood" 
                    stroke="hsl(var(--accent))" 
                    strokeWidth={2}
                    name="Humør"
                    connectNulls={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Sleep Quality Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-sm">
              <Heart className="w-4 h-4 mr-2 text-success" />
              Søvn timer vs kvalitet over tid
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="date" 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <YAxis 
                    domain={[0, 12]}
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="sleep" 
                    stroke="hsl(var(--success))" 
                    fill="hsl(var(--success) / 0.2)"
                    strokeWidth={2}
                    name="Søvn timer"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="sleep_quality" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    name="Søvnkvalitet"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Stress & Nausea Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-sm">
              <TrendingUp className="w-4 h-4 mr-2 text-warning" />
              Stress og kvalme niveau
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="date" 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <YAxis 
                    domain={[0, 10]}
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="stress" 
                    stroke="hsl(var(--warning))" 
                    strokeWidth={2}
                    name="Stress"
                    connectNulls={false}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="nausea" 
                    stroke="hsl(var(--destructive))" 
                    strokeWidth={2}
                    name="Kvalme"
                    connectNulls={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Symptoms Frequency */}
        {symptomData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-sm">
                <Heart className="w-4 h-4 mr-2 text-primary" />
                Hyppigste symptomer
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={symptomData} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      type="number"
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                    />
                    <YAxis 
                      type="category"
                      dataKey="symptom"
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                      width={100}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Bar 
                      dataKey="count" 
                      fill="hsl(var(--primary) / 0.8)"
                      name="Antal gange"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}

        {dailyEntries.length === 0 && !loading && (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">
                Ingen data tilgængelig endnu. Start med at logge dine daglige oplevelser for at se indsigter.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}