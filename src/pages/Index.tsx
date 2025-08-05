import { useState, useEffect } from "react";
import Onboarding from "@/components/Onboarding";
import Dashboard from "@/components/Dashboard";
import DailyTracking from "@/components/DailyTracking";
import AIChat from "@/components/AIChat";
import DataHistory from "@/components/DataHistory";
import BabyDevelopment from "@/components/BabyDevelopment";
import Wellbeing from "@/components/Wellbeing";
import Profile from "@/components/Profile";
import BottomTabNavigation from "@/components/BottomTabNavigation";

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

const Index = () => {
  const [currentPage, setCurrentPage] = useState<string>("onboarding");
  const [activeTab, setActiveTab] = useState<"dashboard" | "wellbeing" | "development" | "data" | "profile">("dashboard");
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [trackingHistory, setTrackingHistory] = useState<TrackingData[]>([]);

  // Load user data from localStorage on mount
  useEffect(() => {
    // Check for new BabyNest storage first, then fallback to old BeeNest/MammaTracker storage
    const savedProfile = localStorage.getItem("babynest_profile") || localStorage.getItem("beenest_profile") || localStorage.getItem("mammatracker_profile");
    const savedHistory = localStorage.getItem("babynest_history") || localStorage.getItem("beenest_history") || localStorage.getItem("mammatracker_history");
    
    if (savedProfile) {
      const profile = JSON.parse(savedProfile);
      setUserProfile(profile);
      setCurrentPage("dashboard");
      
      // Migrate old data to new storage if needed
      if (!localStorage.getItem("babynest_profile")) {
        localStorage.setItem("babynest_profile", savedProfile);
      }
    }
    
    if (savedHistory) {
      setTrackingHistory(JSON.parse(savedHistory));
      
      // Migrate old data to new storage if needed
      if (!localStorage.getItem("babynest_history")) {
        localStorage.setItem("babynest_history", savedHistory);
      }
    }
  }, []);

  const handleOnboardingComplete = (data: UserProfile) => {
    setUserProfile(data);
    localStorage.setItem("babynest_profile", JSON.stringify(data));
    setCurrentPage("dashboard");
  };

  const handleProfileUpdate = (data: UserProfile) => {
    setUserProfile(data);
    localStorage.setItem("babynest_profile", JSON.stringify(data));
    if (!data.motherName) {
      // Profile reset - go to onboarding
      setCurrentPage("onboarding");
    }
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
    localStorage.setItem("babynest_history", JSON.stringify(newHistory));
  };

  const navigateToPage = (page: string) => {
    setCurrentPage(page);
  };

  const handleTabChange = (tab: "dashboard" | "wellbeing" | "development" | "data" | "profile") => {
    setActiveTab(tab);
    if (tab === "dashboard") {
      setCurrentPage("dashboard");
    } else if (tab === "wellbeing") {
      setCurrentPage("wellbeing");
    } else if (tab === "development") {
      setCurrentPage("development");
    } else if (tab === "data") {
      setCurrentPage("insights");
    } else if (tab === "profile") {
      setCurrentPage("profile");
    }
  };

  // Render current page
  if (currentPage === "onboarding") {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  if (!userProfile) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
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
            userProfile={userProfile!}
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
    
    case "baby-development":
      return (
        <BabyDevelopment 
          userProfile={userProfile}
          onBack={() => handleTabChange("dashboard")}
        />
      );
    
    case "data-history":
      return (
        <DataHistory 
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
};

export default Index;
