import { useState, useEffect } from "react";
import Onboarding from "@/components/Onboarding";
import Dashboard from "@/components/Dashboard";
import DailyTracking from "@/components/DailyTracking";
import AIChat from "@/components/AIChat";
import DataHistory from "@/components/DataHistory";

interface UserProfile {
  motherName: string;
  expectedDate: string;
  babyName: string;
  babyGender: string;
  isPostpartum: boolean;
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
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [trackingHistory, setTrackingHistory] = useState<TrackingData[]>([]);

  // Load user data from localStorage on mount
  useEffect(() => {
    const savedProfile = localStorage.getItem("mammatracker_profile");
    const savedHistory = localStorage.getItem("mammatracker_history");
    
    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile));
      setCurrentPage("dashboard");
    }
    
    if (savedHistory) {
      setTrackingHistory(JSON.parse(savedHistory));
    }
  }, []);

  const handleOnboardingComplete = (data: UserProfile) => {
    setUserProfile(data);
    localStorage.setItem("mammatracker_profile", JSON.stringify(data));
    setCurrentPage("dashboard");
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
    localStorage.setItem("mammatracker_history", JSON.stringify(newHistory));
  };

  const navigateToPage = (page: string) => {
    setCurrentPage(page);
  };

  // Render current page
  if (currentPage === "onboarding") {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  if (!userProfile) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  switch (currentPage) {
    case "dashboard":
      return <Dashboard userProfile={userProfile} onNavigate={navigateToPage} />;
    
    case "tracking":
      return (
        <DailyTracking 
          onBack={() => navigateToPage("dashboard")} 
          onSave={handleTrackingSave}
        />
      );
    
    case "chat":
      return (
        <AIChat 
          onBack={() => navigateToPage("dashboard")} 
          userProfile={userProfile}
        />
      );
    
    case "development":
      // Placeholder for baby development page
      return (
        <div className="min-h-screen bg-gradient-to-br from-background to-primary-glow/10 p-4">
          <div className="max-w-2xl mx-auto text-center space-y-6 pt-20">
            <h1 className="text-3xl font-bold">Baby Udvikling 👶</h1>
            <p className="text-muted-foreground">
              Denne funktion kommer snart! Her vil du kunne følge din babys uge-for-uge udvikling.
            </p>
            <button 
              onClick={() => navigateToPage("dashboard")}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:opacity-90"
            >
              Tilbage til dashboard
            </button>
          </div>
        </div>
      );
    
    case "insights":
      return (
        <DataHistory 
          onBack={() => navigateToPage("dashboard")} 
        />
      );
    
    default:
      return <Dashboard userProfile={userProfile} onNavigate={navigateToPage} />;
  }
};

export default Index;
