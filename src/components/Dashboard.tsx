import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { MessageWidget } from "@/components/ui/message-widget";
import WeeklyBabyDisplay from "./WeeklyBabyDisplay";
import WelcomeModal from "./WelcomeModal";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import { useOptimizedAuth } from "@/hooks/useOptimizedAuth";
import { calculatePregnancyInfo, getWelcomeMessage } from "@/utils/pregnancyCalculations";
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
  const { getTodayEntry, dailyEntries } = useSupabaseData();
  const { user, hasShownWelcome, markWelcomeShown } = useOptimizedAuth();
  const [pregnancyInfo, setPregnancyInfo] = useState({
    currentWeek: 0,
    daysLeft: 0,
    babySize: "",
    isPostpartum: false
  });
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [modalShownThisSession, setModalShownThisSession] = useState(false);

  // Calculate pregnancy info and welcome message
  useEffect(() => {
    if (userProfile.expectedDate) {
      const info = calculatePregnancyInfo(userProfile.expectedDate, userProfile.isPostpartum);
      setPregnancyInfo(info);
      
      const message = getWelcomeMessage(userProfile.motherName, info);
      setWelcomeMessage(message);
    }
  }, [userProfile]);

  // Show welcome modal for new users (only once per session)
  useEffect(() => {
    // Tjek direkte i localStorage for at sikre welcome ikke er vist før
    if (user && userProfile.motherName && !modalShownThisSession) {
      const welcomeKey = `babynest_welcome_shown_${user.id}`;
      const hasShownBefore = localStorage.getItem(welcomeKey) === 'true';
      
      if (!hasShownBefore) {
        console.log('Showing welcome modal for NEW user:', user.id);
        setShowWelcomeModal(true);
        setModalShownThisSession(true);
      } else {
        console.log('User has seen welcome before, skipping:', user.id);
        setModalShownThisSession(true);
      }
    }
  }, [user, userProfile.motherName, modalShownThisSession]);

  const handleWelcomeModalClose = () => {
    if (user) {
      const welcomeKey = `babynest_welcome_shown_${user.id}`;
      localStorage.setItem(welcomeKey, 'true');
      console.log('Welcome modal closed and marked as shown for user:', user.id);
    }
    setShowWelcomeModal(false);
  };

  // Load baby development data (deferred for performance)
  useEffect(() => {
    const loadBabyDevelopment = async () => {
      // Defer this to not block initial render
      setTimeout(async () => {
        try {
          const response = await fetch('/src/data/babyDevelopment.json');
          const developmentData = await response.json();
          const weekData = developmentData[pregnancyInfo.currentWeek.toString()];
          
          if (weekData && weekData.size !== pregnancyInfo.babySize) {
            setPregnancyInfo(prev => ({ ...prev, babySize: weekData.size }));
          }
        } catch (error) {
          console.error("Could not load baby development data:", error);
        }
      }, 100);
    };

    if (pregnancyInfo.currentWeek >= 0) {
      loadBabyDevelopment();
    }
  }, [pregnancyInfo.currentWeek, pregnancyInfo.babySize]);

  const getWeekTitle = () => {
    if (pregnancyInfo.isPostpartum) {
      return `Uge ${pregnancyInfo.currentWeek} efter fødslen`;
    } else {
      return `Graviditetsuge ${pregnancyInfo.currentWeek}`;
    }
  };

  const getProgressPercentage = () => {
    if (pregnancyInfo.isPostpartum) return 100;
    return Math.min(100, (pregnancyInfo.currentWeek / 40) * 100);
  };

  const quickActions = [
    { 
      title: "Daglig tracking", 
      description: "Registrer symptomer og humør",
      icon: Heart,
      color: "bg-primary",
      action: () => onNavigate("daily-tracking")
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
    const todayEntry = getTodayEntry();
    
    if (todayEntry) {
      const getMoodEmoji = (mood: number) => {
        if (mood <= 3) return "😔";
        if (mood <= 7) return "😊";
        return "😃";
      };

      setTodayStats([
        { label: "Humør", value: getMoodEmoji(todayEntry.mood || 5), icon: Heart },
        { label: "Søvn", value: `${todayEntry.sleep || 0}t`, icon: Moon },
        { label: "Aktivitet", value: todayEntry.exercise || "−", icon: Activity },
        { label: "Vægt", value: todayEntry.weight ? `${todayEntry.weight}kg` : "−", icon: Scale }
      ]);
    }
  }, [dailyEntries]); // Depend on dailyEntries instead of getTodayEntry

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-accent/10 p-4 pb-20">
      <div className="max-w-sm mx-auto space-y-4">
        {/* Today Header with date */}
        <div className="pt-2 mb-4">
          <p className="text-sm text-muted-foreground mb-3">
            {new Date().toLocaleDateString('da-DK', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>

        {/* Personalized welcome message in widget */}
        <MessageWidget 
          type="info"
          message={welcomeMessage}
          className="mb-6"
        />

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
            <h2 className="text-lg font-playfair font-medium text-warm-text">
              {userProfile.motherName || "Mor"}
            </h2>
          </div>

          {/* Baby illustration section */}
          <WeeklyBabyDisplay 
            userProfile={userProfile}
            currentWeek={pregnancyInfo.currentWeek}
            daysLeft={pregnancyInfo.daysLeft}
            babySize={pregnancyInfo.babySize}
            onNavigate={onNavigate}
          />
        </div>

        {/* Today's stats */}
        <div className="nordic-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-accent-foreground" />
            </div>
            <h2 className="text-base font-playfair font-medium text-foreground">I dag</h2>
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
            onClick={() => onNavigate("daily-tracking")}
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
            onClick={() => onNavigate("daily-tracking")}
          >
            <Plus className="w-8 h-8" />
          </Button>
        </div>
        </div>

        {/* Welcome Modal */}
        <WelcomeModal 
          isOpen={showWelcomeModal}
          onClose={handleWelcomeModalClose}
          userName={userProfile.motherName}
        />
      </div>
  );
}