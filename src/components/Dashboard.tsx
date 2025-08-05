import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import WeeklyBabyDisplay from "./WeeklyBabyDisplay";
import { differenceInWeeks, differenceInDays } from "date-fns";
import { 
  Heart, 
  Baby,
  Calendar, 
  TrendingUp, 
  MessageCircle,
  Plus,
  Scale,
  Moon,
  Activity,
  User
} from "lucide-react";

interface DashboardProps {
  userProfile: {
    motherName: string;
    expectedDate: string;
    babyName: string;
    babyGender: string;
    isPostpartum: boolean;
    profileImage?: string;
    language?: string;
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
      
      if (userProfile.isPostpartum) {
        // Calculate weeks since birth
        const weeksSinceBirth = differenceInWeeks(today, expectedDate);
        setCurrentWeek(Math.min(12, Math.max(0, weeksSinceBirth))); // Cap at 12 weeks postpartum
        setDaysLeft(0);
      } else {
        // Calculate pregnancy weeks (from conception, which is 2 weeks after LMP)
        const pregnancyStart = new Date(expectedDate);
        pregnancyStart.setDate(pregnancyStart.getDate() - 280); // 40 weeks = 280 days
        
        const pregnancyWeeks = differenceInWeeks(today, pregnancyStart);
        const daysRemaining = differenceInDays(expectedDate, today);
        
        setCurrentWeek(Math.min(42, Math.max(0, pregnancyWeeks))); // Cap between 0-42 weeks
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
      title: "Mit velbefindende", 
      description: "Hvordan har du det i dag?",
      icon: Heart,
      color: "bg-success",
      action: () => onNavigate("wellbeing")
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
      color: "bg-warning",
      action: () => onNavigate("chat")
    },
    { 
      title: "Mine data", 
      description: "Se historik og indsigter",
      icon: TrendingUp,
      color: "bg-secondary",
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
    const savedHistory = localStorage.getItem("beenest_history") || localStorage.getItem("mammatracker_history");
    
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
        <div className="flex items-center justify-between">
          <div className="flex-1 text-center">
            <h1 className="text-3xl font-bold mb-2">Hej {userProfile.motherName}! 👋</h1>
            <p className="text-muted-foreground">
              Velkommen tilbage til BeeNest+
            </p>
          </div>
          <div className="flex-shrink-0">
            <Avatar 
              className="w-16 h-16 cursor-pointer ring-2 ring-primary/20 hover:ring-primary/40 transition-all duration-200"
              onClick={() => onNavigate("profile")}
            >
              <AvatarImage src={userProfile.profileImage} alt="Profilbillede" />
              <AvatarFallback className="bg-primary/10 text-lg">
                {userProfile.motherName ? userProfile.motherName.charAt(0).toUpperCase() : <User className="w-6 h-6" />}
              </AvatarFallback>
            </Avatar>
          </div>
        </div>

        {/* Enhanced weekly display */}
        <WeeklyBabyDisplay 
          userProfile={userProfile}
          currentWeek={currentWeek}
          daysLeft={daysLeft}
          babySize={babySize}
        />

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
                <div key={index} className="text-center p-4 bg-gradient-to-br from-card to-card/80 rounded-xl border border-primary/10 shadow-sm hover:shadow-md transition-all duration-200">
                  <div className="w-10 h-10 mx-auto mb-3 bg-primary/10 rounded-full flex items-center justify-center">
                    <stat.icon className="w-5 h-5 text-primary" />
                  </div>
                  <p className="text-xl font-bold mb-1">{stat.value}</p>
                  <p className="text-xs text-muted-foreground font-medium">{stat.label}</p>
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

        {/* Quick access button */}
        <div className="fixed bottom-24 right-6">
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