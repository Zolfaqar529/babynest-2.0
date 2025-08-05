import { Home, Sparkles, User, Baby, BarChart3 } from "lucide-react";

interface BottomTabNavigationProps {
  activeTab: "dashboard" | "wellbeing" | "development" | "data" | "profile";
  onTabChange: (tab: "dashboard" | "wellbeing" | "development" | "data" | "profile") => void;
}

export default function BottomTabNavigation({ activeTab, onTabChange }: BottomTabNavigationProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-md border-t border-border/30 px-4 py-2 safe-area-pb">
      <div className="max-w-md mx-auto flex justify-around">
        <button
          onClick={() => onTabChange("dashboard")}
          className={`flex flex-col items-center justify-center py-3 px-3 rounded-3xl transition-all duration-300 ${
            activeTab === "dashboard"
              ? "bg-primary/15 text-primary scale-105 animate-gentle-pulse"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/30 hover:scale-105"
          }`}
        >
          <Home className={`w-5 h-5 mb-1 ${activeTab === "dashboard" ? "text-primary" : ""}`} />
          <span className="text-mobile-sm font-medium">Dashboard</span>
        </button>
        
        <button
          onClick={() => onTabChange("wellbeing")}
          className={`flex flex-col items-center justify-center py-3 px-3 rounded-3xl transition-all duration-300 ${
            activeTab === "wellbeing"
              ? "bg-primary/15 text-primary scale-105 animate-gentle-pulse"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/30 hover:scale-105"
          }`}
        >
          <Sparkles className={`w-5 h-5 mb-1 ${activeTab === "wellbeing" ? "text-primary" : ""}`} />
          <span className="text-mobile-sm font-medium">Velbefindende</span>
        </button>

        <button
          onClick={() => onTabChange("development")}
          className={`flex flex-col items-center justify-center py-3 px-3 rounded-3xl transition-all duration-300 ${
            activeTab === "development"
              ? "bg-primary/15 text-primary scale-105 animate-gentle-pulse"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/30 hover:scale-105"
          }`}
        >
          <Baby className={`w-5 h-5 mb-1 ${activeTab === "development" ? "text-primary" : ""}`} />
          <span className="text-mobile-sm font-medium">Baby udvikling</span>
        </button>

        <button
          onClick={() => onTabChange("data")}
          className={`flex flex-col items-center justify-center py-3 px-3 rounded-3xl transition-all duration-300 ${
            activeTab === "data"
              ? "bg-primary/15 text-primary scale-105 animate-gentle-pulse"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/30 hover:scale-105"
          }`}
        >
          <BarChart3 className={`w-5 h-5 mb-1 ${activeTab === "data" ? "text-primary" : ""}`} />
          <span className="text-mobile-sm font-medium">Mine data</span>
        </button>

        <button
          onClick={() => onTabChange("profile")}
          className={`flex flex-col items-center justify-center py-3 px-3 rounded-3xl transition-all duration-300 ${
            activeTab === "profile"
              ? "bg-primary/15 text-primary scale-105 animate-gentle-pulse"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/30 hover:scale-105"
          }`}
        >
          <User className={`w-5 h-5 mb-1 ${activeTab === "profile" ? "text-primary" : ""}`} />
          <span className="text-mobile-sm font-medium">Profil</span>
        </button>
      </div>
    </div>
  );
}