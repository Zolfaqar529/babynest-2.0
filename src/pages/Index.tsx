import { useState, useEffect } from "react";
import OnboardingWelcome from "@/components/OnboardingWelcome";
import OnboardingFlow from "@/components/onboarding/OnboardingFlow";
import LoginPage from "@/components/auth/LoginPage";
import { AuthProvider, useAuth } from "@/components/auth/AuthProvider";
import Dashboard from "@/components/Dashboard";
import DailyTracking from "@/components/DailyTracking";
import AIChat from "@/components/AIChat";
import DataHistory from "@/components/DataHistory";
import BabyDevelopment from "@/components/BabyDevelopment";
import BabyDevelopmentDetail from "@/components/BabyDevelopmentDetail";
import Wellbeing from "@/components/Wellbeing";
import Profile from "@/components/Profile";
import BottomTabNavigation from "@/components/BottomTabNavigation";
import { Heart } from "lucide-react";

interface UserProfile {
  motherName: string;
  expectedDate: string;
  babyName: string;
  babyGender: string;
  isPostpartum: boolean;
  profileImage?: string;
  language?: string;
}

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

function AppContent() {
  const [currentPage, setCurrentPage] = useState<string>("dashboard");
  const [activeTab, setActiveTab] = useState<"dashboard" | "wellbeing" | "profile" | "development" | "insights">("dashboard");
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [trackingHistory, setTrackingHistory] = useState<TrackingData[]>([]);
  const [onboardingStep, setOnboardingStep] = useState<'welcome' | 'flow' | 'login' | null>('welcome');
  const [selectedUserType, setSelectedUserType] = useState<'expecting' | 'hasChild' | null>(null);
  const { user, loading } = useAuth();

  // Reset onboarding when user is authenticated
  useEffect(() => {
    if (user && onboardingStep) {
      setOnboardingStep(null);
    }
  }, [user, onboardingStep]);

  const handleUserChoice = (choice: 'expecting' | 'hasChild') => {
    setSelectedUserType(choice);
    setOnboardingStep('flow');
  };

  const handleLoginRequest = () => {
    setOnboardingStep('login');
  };

  const handleOnboardingComplete = () => {
    setOnboardingStep(null);
    setCurrentPage("dashboard");
  };

  const handleBackToWelcome = () => {
    setOnboardingStep('welcome');
    setSelectedUserType(null);
  };

  const handleProfileUpdate = (data: UserProfile) => {
    setUserProfile(data);
  };

  const handleTrackingSave = (data: TrackingData & { date: string }) => {
    // Check if data for this date already exists
    const existingIndex = trackingHistory.findIndex(entry => entry.date === data.date);
    
    let newHistory;
    if (existingIndex >= 0) {
      // Update existing entry
      newHistory = [...trackingHistory];
      newHistory[existingIndex] = data;
    } else {
      // Add new entry
      newHistory = [...trackingHistory, data];
    }
    
    setTrackingHistory(newHistory);
  };

  const navigateToPage = (page: string) => {
    setCurrentPage(page);
  };

  const handleTabChange = (tab: "dashboard" | "wellbeing" | "profile" | "development" | "insights") => {
    setActiveTab(tab);
    setCurrentPage(tab);
  };

  // Show loading while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-accent/10 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-primary to-primary-glow flex items-center justify-center shadow-warm animate-pulse">
            <Heart className="w-8 h-8 text-primary-foreground fill-primary-foreground" />
          </div>
          <p className="text-muted-foreground">Indlæser...</p>
        </div>
      </div>
    );
  }

  // If no user is authenticated, show onboarding flow
  if (!user) {
    if (onboardingStep === 'login') {
      return <LoginPage onBack={handleBackToWelcome} />;
    }
    
    if (onboardingStep === 'flow' && selectedUserType) {
      return (
        <OnboardingFlow 
          userType={selectedUserType}
          onComplete={handleOnboardingComplete}
          onBack={handleBackToWelcome}
        />
      );
    }
    
    return (
      <OnboardingWelcome 
        onUserChoice={handleUserChoice}
        onLoginRequest={handleLoginRequest}
      />
    );
  }

  // Create a default user profile if none exists (for authenticated users)
  if (!userProfile) {
    const defaultProfile: UserProfile = {
      motherName: "Bruger",
      expectedDate: new Date().toISOString().split('T')[0],
      babyName: "Baby",
      babyGender: "",
      isPostpartum: false
    };
    setUserProfile(defaultProfile);
    return null; // Will re-render with profile
  }

  // Main tab pages show bottom navigation
  const isMainTabPage = ["dashboard", "wellbeing", "development", "insights", "profile"].includes(currentPage);

  switch (currentPage) {
    case "dashboard":
      return (
        <div className="pb-20">
          <Dashboard userProfile={userProfile} onNavigate={navigateToPage} />
          <BottomTabNavigation activeTab={activeTab} onTabChange={handleTabChange} />
        </div>
      );
    
    case "wellbeing":
      return (
        <div className="pb-20">
          <Wellbeing onBack={() => handleTabChange("dashboard")} />
          <BottomTabNavigation activeTab={activeTab} onTabChange={handleTabChange} />
        </div>
      );
    
    case "development":
      return (
        <div className="pb-20">
          <BabyDevelopment 
            userProfile={userProfile}
            onBack={() => handleTabChange("dashboard")}
          />
          <BottomTabNavigation activeTab={activeTab} onTabChange={handleTabChange} />
        </div>
      );
    
    case "insights":
      return (
        <div className="pb-20">
          <DataHistory 
            onBack={() => handleTabChange("dashboard")} 
          />
          <BottomTabNavigation activeTab={activeTab} onTabChange={handleTabChange} />
        </div>
      );
    
    case "profile":
      return (
        <div className="pb-20">
          <Profile 
            userProfile={userProfile!} 
            onBack={() => handleTabChange("dashboard")} 
            onProfileUpdate={handleProfileUpdate}
          />
          <BottomTabNavigation activeTab={activeTab} onTabChange={handleTabChange} />
        </div>
      );
    
    case "tracking":
      return (
        <DailyTracking 
          onBack={() => handleTabChange("dashboard")} 
          onSave={handleTrackingSave}
        />
      );
    
    case "chat":
      return (
        <AIChat 
          onBack={() => handleTabChange("dashboard")} 
          userProfile={userProfile}
        />
      );
    
    case "baby-detail":
      return (
        <BabyDevelopmentDetail 
          userProfile={userProfile}
          onBack={() => handleTabChange("dashboard")}
        />
      );
    
    default:
      return (
        <div className="pb-20">
          <Dashboard userProfile={userProfile} onNavigate={navigateToPage} />
          <BottomTabNavigation activeTab={activeTab} onTabChange={handleTabChange} />
        </div>
      );
  }
}

export default function Index() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}