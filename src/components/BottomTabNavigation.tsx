import { Home, Sparkles, User } from "lucide-react";

interface BottomTabNavigationProps {
  activeTab: "dashboard" | "wellbeing" | "profile";
  onTabChange: (tab: "dashboard" | "wellbeing" | "profile") => void;
}

export default function BottomTabNavigation({ activeTab, onTabChange }: BottomTabNavigationProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-md border-t border-border/30 px-6 py-3 safe-area-pb">
      <div className="max-w-md mx-auto flex justify-around">
        <button
          onClick={() => onTabChange("dashboard")}
          className={`flex flex-col items-center justify-center py-4 px-6 rounded-3xl transition-all duration-300 ${
            activeTab === "dashboard"
              ? "bg-primary/15 text-primary scale-105 animate-gentle-pulse"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/30 hover:scale-105"
          }`}
        >
          <Home className={`w-6 h-6 mb-2 ${activeTab === "dashboard" ? "text-primary" : ""}`} />
          <span className="text-xs font-medium">Hjem</span>
        </button>
        
        <button
          onClick={() => onTabChange("wellbeing")}
          className={`flex flex-col items-center justify-center py-4 px-6 rounded-3xl transition-all duration-300 ${
            activeTab === "wellbeing"
              ? "bg-primary/15 text-primary scale-105 animate-gentle-pulse"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/30 hover:scale-105"
          }`}
        >
          <Sparkles className={`w-6 h-6 mb-2 ${activeTab === "wellbeing" ? "text-primary" : ""}`} />
          <span className="text-xs font-medium">Velbefindende</span>
        </button>

        <button
          onClick={() => onTabChange("profile")}
          className={`flex flex-col items-center justify-center py-4 px-6 rounded-3xl transition-all duration-300 ${
            activeTab === "profile"
              ? "bg-primary/15 text-primary scale-105 animate-gentle-pulse"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/30 hover:scale-105"
          }`}
        >
          <User className={`w-6 h-6 mb-2 ${activeTab === "profile" ? "text-primary" : ""}`} />
          <span className="text-xs font-medium">Min profil</span>
        </button>
      </div>
    </div>
  );
}