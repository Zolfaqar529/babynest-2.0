import { Home, Sparkles, User } from "lucide-react";

interface BottomTabNavigationProps {
  activeTab: "dashboard" | "wellbeing" | "profile";
  onTabChange: (tab: "dashboard" | "wellbeing" | "profile") => void;
}

export default function BottomTabNavigation({ activeTab, onTabChange }: BottomTabNavigationProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-sm border-t border-border/50 px-4 py-2 safe-area-pb">
      <div className="max-w-md mx-auto flex justify-around">
        <button
          onClick={() => onTabChange("dashboard")}
          className={`flex flex-col items-center justify-center py-3 px-4 rounded-2xl transition-all duration-300 ${
            activeTab === "dashboard"
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Home className={`w-6 h-6 mb-1 ${activeTab === "dashboard" ? "text-primary" : ""}`} />
          <span className="text-xs font-medium">Dashboard</span>
        </button>
        
        <button
          onClick={() => onTabChange("wellbeing")}
          className={`flex flex-col items-center justify-center py-3 px-4 rounded-2xl transition-all duration-300 ${
            activeTab === "wellbeing"
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Sparkles className={`w-6 h-6 mb-1 ${activeTab === "wellbeing" ? "text-primary" : ""}`} />
          <span className="text-xs font-medium">Velbefindende</span>
        </button>

        <button
          onClick={() => onTabChange("profile")}
          className={`flex flex-col items-center justify-center py-3 px-4 rounded-2xl transition-all duration-300 ${
            activeTab === "profile"
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <User className={`w-6 h-6 mb-1 ${activeTab === "profile" ? "text-primary" : ""}`} />
          <span className="text-xs font-medium">Min profil</span>
        </button>
      </div>
    </div>
  );
}