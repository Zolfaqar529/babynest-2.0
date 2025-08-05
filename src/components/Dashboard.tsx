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
    const savedHistory = localStorage.getItem("babynest_history") || localStorage.getItem("beenest_history") || localStorage.getItem("mammatracker_history");
    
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
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-accent/10 p-4 pb-20">
      <div className="max-w-sm mx-auto space-y-4">
        {/* Today Header */}
        <div className="pt-2 mb-6">
          <h1 className="text-2xl font-playfair font-medium text-foreground mb-1">I dag</h1>
        </div>

        {/* Main greeting card with baby display */}
        <div className="nordic-card bg-gradient-to-br from-warm-beige to-warm-sand overflow-hidden relative">
          {/* Profile picture in top right */}
          <div className="absolute top-4 right-4 z-10">
            <Avatar 
              className="w-12 h-12 cursor-pointer ring-2 ring-white/50 hover:ring-white/80 transition-all duration-300 hover:scale-105 shadow-warm"
              onClick={() => onNavigate("profile")}
            >
              <AvatarImage src={userProfile.profileImage} alt="Profilbillede" />
              <AvatarFallback className="bg-primary/10 text-sm font-medium">
                {userProfile.motherName ? userProfile.motherName.charAt(0).toUpperCase() : <User className="w-5 h-5" />}
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Greeting text */}
          <div className="pt-6 pb-4 px-2">
            <p className="text-warm-text/80 font-medium mb-1">
              {new Date().getHours() < 12 ? "God morgen," : 
               new Date().getHours() < 17 ? "God dag," : "God aften,"}
            </p>
            <h2 className="text-2xl font-playfair font-medium text-warm-text">
              {userProfile.motherName || "Mor"}
            </h2>
          </div>

          {/* Baby illustration section */}
          <WeeklyBabyDisplay 
            userProfile={userProfile}
            currentWeek={currentWeek}
            daysLeft={daysLeft}
            babySize={babySize}
            onNavigate={onNavigate}
          />
        </div>

        {/* Today's stats */}
        <div className="nordic-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-accent-foreground" />
            </div>
            <h2 className="text-xl font-playfair font-medium text-foreground">I dag</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {todayStats.map((stat, index) => (
              <div key={index} className="text-center p-4 bg-gradient-to-br from-muted/30 to-muted/10 rounded-2xl border border-border/20 hover:shadow-gentle transition-all duration-300 hover:scale-105">
                <div className="w-10 h-10 mx-auto mb-3 bg-primary/15 rounded-full flex items-center justify-center">
                  <stat.icon className="w-4 h-4 text-primary" />
                </div>
                <p className="text-lg font-semibold mb-1">{stat.value}</p>
                <p className="text-xs text-muted-foreground font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Main widgets */}
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => onNavigate("tracking")}
            className="nordic-card hover:scale-105 transition-all duration-300 text-center py-6 group"
          >
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-3 group-hover:bg-primary/30 transition-colors">
              <Heart className="w-6 h-6 text-primary" />
            </div>
            <p className="text-sm font-medium text-foreground">Daglig tracking</p>
          </button>

          <button
            onClick={() => onNavigate("chat")}
            className="nordic-card hover:scale-105 transition-all duration-300 text-center py-6 group"
          >
            <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-3 group-hover:bg-accent/30 transition-colors">
              <MessageCircle className="w-6 h-6 text-accent-foreground" />
            </div>
            <p className="text-sm font-medium text-foreground">AI Rådgiver</p>
          </button>

          <button
            onClick={() => onNavigate("development")}
            className="nordic-card hover:scale-105 transition-all duration-300 text-center py-6 group"
          >
            <div className="w-12 h-12 rounded-full bg-success/20 flex items-center justify-center mx-auto mb-3 group-hover:bg-success/30 transition-colors">
              <Baby className="w-6 h-6 text-success-foreground" />
            </div>
            <p className="text-sm font-medium text-foreground">Baby udvikling</p>
          </button>

          <button
            onClick={() => onNavigate("insights")}
            className="nordic-card hover:scale-105 transition-all duration-300 text-center py-6 group"
          >
            <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center mx-auto mb-3 group-hover:bg-secondary/30 transition-colors">
              <TrendingUp className="w-6 h-6 text-secondary-foreground" />
            </div>
            <p className="text-sm font-medium text-foreground">Mine data</p>
          </button>
        </div>

        {/* Quick access button */}
        <div className="fixed bottom-32 right-6">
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