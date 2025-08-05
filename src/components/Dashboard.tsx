import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Heart, 
  Baby, 
  Calendar, 
  TrendingUp, 
  MessageCircle,
  Plus,
  Apple,
  Scale,
  Moon,
  Activity
} from "lucide-react";

interface DashboardProps {
  userProfile: {
    motherName: string;
    expectedDate: string;
    babyName: string;
    babyGender: string;
    isPostpartum: boolean;
  };
  onNavigate: (page: string) => void;
}

export default function Dashboard({ userProfile, onNavigate }: DashboardProps) {
  const [currentWeek, setCurrentWeek] = useState(0);
  const [daysLeft, setDaysLeft] = useState(0);
  const [babySize, setBabySize] = useState("");

  useEffect(() => {
    const calculatePregnancyData = () => {
      const expectedDate = new Date(userProfile.expectedDate);
      const today = new Date();
      const timeDiff = expectedDate.getTime() - today.getTime();
      const daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24));
      
      if (userProfile.isPostpartum) {
        const daysSinceBirth = Math.abs(daysRemaining);
        const weeksSinceBirth = Math.floor(daysSinceBirth / 7);
        setCurrentWeek(weeksSinceBirth);
        setDaysLeft(0);
      } else {
        const pregnancyWeeks = Math.max(0, Math.floor((280 - daysRemaining) / 7));
        setCurrentWeek(pregnancyWeeks);
        setDaysLeft(Math.max(0, daysRemaining));
      }
    };

    calculatePregnancyData();
  }, [userProfile]);

  useEffect(() => {
    // Load baby development data from JSON
    const loadBabyDevelopment = async () => {
      try {
        const response = await fetch('/src/data/babyDevelopment.json');
        const developmentData = await response.json();
        const weekData = developmentData[currentWeek.toString()];
        
        if (weekData) {
          setBabySize(weekData.size);
        } else {
          // Fallback for weeks not in JSON
          const fallbackSizes = [
            "frø", "frø", "sesam", "blåbær", "ærtebælle", "linse", "blåbær",
            "hindbær", "kirsebær", "jordgulvet", "dadel", "lime", "fersken",
            "citron", "nektarin", "avocado", "løg", "paprika", "banan", 
            "grapefrugt", "broccoli", "aubergine", "majskolbe", "blomkål",
            "agurk", "rød kål", "honningdynte", "cocos", "græskar", "ananas",
            "savoy kål", "butternut squash", "honningmelon", "cantaloupe melon",
            "romaine salat", "schweizer kål", "vandmelon", "babymelon", "græskar", "vandmelon"
          ];
          
          if (currentWeek >= 0 && currentWeek < fallbackSizes.length) {
            setBabySize(fallbackSizes[currentWeek]);
          }
        }
      } catch (error) {
        console.error("Could not load baby development data:", error);
        // Use fallback data
        const fallbackSizes = [
          "frø", "frø", "sesam", "blåbær", "ærtebælle", "linse", "blåbær",
          "hindbær", "kirsebær", "jordgulvet", "dadel", "lime", "fersken",
          "citron", "nektarin", "avocado", "løg", "paprika", "banan", 
          "grapefrugt", "broccoli", "aubergine", "majskolbe", "blomkål",
          "agurk", "rød kål", "honningdynte", "cocos", "græskar", "ananas",
          "savoy kål", "butternut squash", "honningmelon", "cantaloupe melon",
          "romaine salat", "schweizer kål", "vandmelon", "babymelon", "græskar", "vandmelon"
        ];
        
        if (currentWeek >= 0 && currentWeek < fallbackSizes.length) {
          setBabySize(fallbackSizes[currentWeek]);
        }
      }
    };

    if (currentWeek >= 0) {
      loadBabyDevelopment();
    }
  }, [currentWeek]);

  const getWeekTitle = () => {
    if (userProfile.isPostpartum) {
      return `Uge ${currentWeek} efter fødslen`;
    } else {
      return `Graviditetsuge ${currentWeek}`;
    }
  };

  const getProgressPercentage = () => {
    if (userProfile.isPostpartum) return 100;
    return Math.min(100, (currentWeek / 40) * 100);
  };

  const quickActions = [
    { 
      title: "Daglig tracking", 
      description: "Registrer symptomer og humør",
      icon: Heart,
      color: "bg-primary",
      action: () => onNavigate("tracking")
    },
    { 
      title: "Baby udvikling", 
      description: "Se din babys udvikling",
      icon: Baby,
      color: "bg-accent",
      action: () => onNavigate("development")
    },
    { 
      title: "AI Rådgiver", 
      description: "Stil spørgsmål om graviditet",
      icon: MessageCircle,
      color: "bg-success",
      action: () => onNavigate("chat")
    },
    { 
      title: "Mine data", 
      description: "Se historik og indsigter",
      icon: TrendingUp,
      color: "bg-warning",
      action: () => onNavigate("insights")
    }
  ];

  const [todayStats, setTodayStats] = useState([
    { label: "Humør", value: "−", icon: Heart },
    { label: "Søvn", value: "−", icon: Moon },
    { label: "Aktivitet", value: "−", icon: Activity },
    { label: "Vægt", value: "−", icon: Scale }
  ]);

  // Load today's tracking data
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const savedHistory = localStorage.getItem("mammatracker_history");
    
    if (savedHistory) {
      const history = JSON.parse(savedHistory);
      const todayData = history.find((entry: any) => entry.date === today);
      
      if (todayData) {
        const getMoodEmoji = (mood: number) => {
          if (mood <= 3) return "😔";
          if (mood <= 7) return "😊";
          return "😃";
        };

        setTodayStats([
          { label: "Humør", value: getMoodEmoji(todayData.mood), icon: Heart },
          { label: "Søvn", value: `${todayData.sleep}t`, icon: Moon },
          { label: "Aktivitet", value: todayData.exercise || "−", icon: Activity },
          { label: "Vægt", value: todayData.weight ? `${todayData.weight}kg` : "−", icon: Scale }
        ]);
      }
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-primary-glow/10 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">Hej {userProfile.motherName}! 👋</h1>
          <p className="text-muted-foreground">
            Velkommen tilbage til din graviditetsjournal
          </p>
        </div>

        {/* Current week card */}
        <Card className="bg-gradient-to-r from-primary/10 to-primary-glow/20 border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{getWeekTitle()}</span>
              <Badge variant="secondary" className="text-lg px-3 py-1">
                {userProfile.isPostpartum ? "Efter fødsel" : `${daysLeft} dage tilbage`}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Progress value={getProgressPercentage()} className="h-3" />
              
              {!userProfile.isPostpartum && babySize && (
                <div className="flex items-center space-x-3 p-4 bg-card rounded-lg">
                  <Apple className="w-8 h-8 text-primary" />
                  <div>
                    <p className="font-medium">Din baby er nu på størrelse med</p>
                    <p className="text-2xl font-bold text-primary">{babySize}</p>
                  </div>
                </div>
              )}

              {userProfile.babyName && (
                <p className="text-center text-lg">
                  {userProfile.isPostpartum ? 
                    `${userProfile.babyName} er nu ${currentWeek} uger gammel! 🍼` : 
                    `${userProfile.babyName} udvikler sig flot! 💕`
                  }
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Today's stats */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              I dag
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {todayStats.map((stat, index) => (
                <div key={index} className="text-center p-3 bg-muted/50 rounded-lg">
                  <stat.icon className="w-6 h-6 mx-auto mb-2 text-primary" />
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quickActions.map((action, index) => (
            <Card 
              key={index} 
              className="cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105"
              onClick={action.action}
            >
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 ${action.color} rounded-full flex items-center justify-center`}>
                    <action.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{action.title}</h3>
                    <p className="text-sm text-muted-foreground">{action.description}</p>
                  </div>
                  <Plus className="w-5 h-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick add button */}
        <div className="fixed bottom-6 right-6">
          <Button 
            size="lg"
            className="rounded-full w-16 h-16 bg-gradient-to-r from-primary to-primary-glow shadow-xl hover:shadow-2xl"
            onClick={() => onNavigate("tracking")}
          >
            <Plus className="w-8 h-8" />
          </Button>
        </div>
      </div>
    </div>
  );
}