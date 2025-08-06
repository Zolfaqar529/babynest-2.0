import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import WeeklyBabyDisplay from "./WeeklyBabyDisplay";
import WelcomeModal from "./WelcomeModal";
import WeekInfoWidget from "./WeekInfoWidget";
import DailyReminderWidget from "./DailyReminderWidget";
import TodayWidget from "./TodayWidget";
import QuickActionsWidget from "./QuickActionsWidget";
import DailyHealthGoalsWidget from "./DailyHealthGoalsWidget";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import { useOptimizedAuth } from "@/hooks/useOptimizedAuth";
import { calculatePregnancyInfo } from "@/utils/pregnancyCalculations";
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
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [modalShownThisSession, setModalShownThisSession] = useState(false);

  // Calculate pregnancy info
  useEffect(() => {
    if (userProfile.expectedDate) {
      const info = calculatePregnancyInfo(userProfile.expectedDate, userProfile.isPostpartum);
      setPregnancyInfo(info);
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
  }, [dailyEntries]);

  const hasLoggedToday = !!getTodayEntry();
  const todayEntry = getTodayEntry();
  const hasLoggedMood = todayEntry?.mood !== undefined;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-accent/10 p-4 pb-20">
      <div className="max-w-sm mx-auto space-y-6">
        {/* Date */}
        <div className="pt-2">
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString('da-DK', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>

        {/* Greeting */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-medium text-foreground">
              {new Date().getHours() < 12 ? "God morgen, " : 
               new Date().getHours() < 17 ? "God dag, " : "God aften, "}
              {userProfile.motherName || "Mor"}
            </h1>
          </div>
          <Avatar 
            className="w-10 h-10 cursor-pointer ring-2 ring-border hover:ring-primary/50 transition-all duration-300"
            onClick={() => onNavigate("profile")}
          >
            <AvatarImage src={userProfile.profileImage} alt="Profilbillede" />
            <AvatarFallback className="bg-primary/10 text-sm font-medium">
              {userProfile.motherName ? userProfile.motherName.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
            </AvatarFallback>
          </Avatar>
        </div>

        {/* Week Info Widget */}
        <WeekInfoWidget 
          currentWeek={pregnancyInfo.currentWeek}
          babySize={pregnancyInfo.babySize}
          isPostpartum={pregnancyInfo.isPostpartum}
        />

        {/* Daily Reminder Widget */}
        <DailyReminderWidget 
          hasLoggedMood={hasLoggedMood}
          hasLoggedToday={hasLoggedToday}
        />

        {/* Today Widget */}
        <TodayWidget 
          todayStats={todayStats}
          onNavigateToTracking={() => onNavigate("daily-tracking")}
        />

        {/* Baby Development Widget with dynamic greeting */}
        <div className="nordic-card bg-gradient-to-br from-warm-beige to-warm-sand overflow-hidden">
          <WeeklyBabyDisplay 
            userProfile={userProfile}
            currentWeek={pregnancyInfo.currentWeek}
            daysLeft={pregnancyInfo.daysLeft}
            babySize={pregnancyInfo.babySize}
            todayEntry={todayEntry}
            onNavigate={onNavigate}
          />
        </div>

        {/* Quick Actions */}
        <QuickActionsWidget onNavigate={onNavigate} />

        {/* Daily Health Goals */}
        <DailyHealthGoalsWidget todayEntry={todayEntry} />

        {/* Main action widgets */}
        <div className="grid grid-cols-2 gap-4">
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

          <button
            onClick={() => onNavigate("wellbeing")}
            className="nordic-card hover:scale-105 transition-all duration-300 text-center py-6 group"
          >
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-3 group-hover:bg-primary/30 transition-colors">
              <Heart className="w-6 h-6 text-primary" />
            </div>
            <p className="text-sm font-medium text-foreground">Velbefindende</p>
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