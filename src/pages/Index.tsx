import { useState, useEffect } from "react";
import OnboardingWelcome from "@/components/OnboardingWelcome";
import OnboardingFlow from "@/components/onboarding/OnboardingFlow";
import LoginPage from "@/components/auth/LoginPage";
import { AuthProvider, useAuth } from "@/components/auth/AuthProvider";
import { useSupabaseData } from "@/hooks/useSupabaseData";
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
  const { user, loading } = useAuth();
  const { profile, baby, loading: dataLoading } = useSupabaseData();
  const [currentPage, setCurrentPage] = useState<string>("dashboard");
  const [activeTab, setActiveTab] = useState<"dashboard" | "wellbeing" | "profile" | "development" | "insights">("dashboard");
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [onboardingStep, setOnboardingStep] = useState<'welcome' | 'flow' | 'login' | null>(null);
  const [selectedUserType, setSelectedUserType] = useState<'expecting' | 'hasChild' | null>(null);

  // Update user profile when Supabase data loads
  useEffect(() => {
    if (user && !dataLoading) {
      if (profile && baby) {
        // User has completed profile setup
        setUserProfile({
          motherName: profile.user_name,
          expectedDate: baby.due_date || baby.birth_date || "",
          babyName: baby.baby_name,
          babyGender: baby.gender || "",
          isPostpartum: !baby.is_expecting,
          profileImage: "",
          language: "da"
        });
        setOnboardingStep(null);
      } else {
        // User is authenticated but has no profile/baby data - show onboarding
        setOnboardingStep('welcome');
      }
    } else if (!user) {
      // No user authenticated - show welcome
      setOnboardingStep('welcome');
      setUserProfile(null);
    }
  }, [user, profile, baby, dataLoading]);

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
    // Data is now handled by Supabase in the DailyTracking component
    // This callback is optional now
  };

  const navigateToPage = (page: string) => {
    setCurrentPage(page);
  };

  const handleTabChange = (tab: "dashboard" | "wellbeing" | "profile" | "development" | "insights") => {
    setActiveTab(tab);
    setCurrentPage(tab);
  };

  // Show loading while checking authentication
  if (loading || (user && dataLoading)) {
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

  // Show onboarding flow based on current step and user authentication status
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
  
  if (onboardingStep === 'welcome') {
    return (
      <OnboardingWelcome 
        onUserChoice={handleUserChoice}
        onLoginRequest={handleLoginRequest}
      />
    );
  }

  // Must have a valid user profile to proceed to the app
  if (!userProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-accent/10 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-primary to-primary-glow flex items-center justify-center shadow-warm animate-pulse">
            <Heart className="w-8 h-8 text-primary-foreground fill-primary-foreground" />
          </div>
          <p className="text-muted-foreground">Forbereder din profil...</p>
        </div>
      </div>
    );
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