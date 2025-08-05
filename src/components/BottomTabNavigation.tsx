import { Home, Heart, User } from "lucide-react";

interface BottomTabNavigationProps {
  activeTab: "dashboard" | "wellbeing" | "profile";
  onTabChange: (tab: "dashboard" | "wellbeing" | "profile") => void;
}

export default function BottomTabNavigation({ activeTab, onTabChange }: BottomTabNavigationProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-md border-t border-border/40 px-4 py-3 safe-area-pb shadow-soft">
      <div className="max-w-md mx-auto flex justify-around">
        <button
          onClick={() => onTabChange("dashboard")}
          className={`flex flex-col items-center justify-center py-3 px-6 rounded-2xl transition-all duration-300 ${
            activeTab === "dashboard"
              ? "bg-primary/20 text-primary scale-105 shadow-gentle"
              : "text-muted-foreground hover:text-foreground hover:bg-accent/20 hover:scale-105"
          }`}
        >
          <Home className={`w-6 h-6 mb-1.5 ${activeTab === "dashboard" ? "text-primary" : ""}`} />
          <span className="text-mobile-sm font-medium">Dashboard</span>
        </button>
        
        <button
          onClick={() => onTabChange("wellbeing")}
          className={`flex flex-col items-center justify-center py-3 px-6 rounded-2xl transition-all duration-300 ${
            activeTab === "wellbeing"
              ? "bg-primary/20 text-primary scale-105 shadow-gentle"
              : "text-muted-foreground hover:text-foreground hover:bg-accent/20 hover:scale-105"
          }`}
        >
          <Heart className={`w-6 h-6 mb-1.5 ${activeTab === "wellbeing" ? "text-primary" : ""}`} />
          <span className="text-mobile-sm font-medium">Velbefindende</span>
        </button>

        <button
          onClick={() => onTabChange("profile")}
          className={`flex flex-col items-center justify-center py-3 px-6 rounded-2xl transition-all duration-300 ${
            activeTab === "profile"
              ? "bg-primary/20 text-primary scale-105 shadow-gentle"
              : "text-muted-foreground hover:text-foreground hover:bg-accent/20 hover:scale-105"
          }`}
        >
          <User className={`w-6 h-6 mb-1.5 ${activeTab === "profile" ? "text-primary" : ""}`} />
          <span className="text-mobile-sm font-medium">Profil</span>
        </button>
      </div>
    </div>
  );
}