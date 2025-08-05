import { Home, Heart, User, Baby, BarChart3 } from "lucide-react";

interface BottomTabNavigationProps {
  activeTab: "dashboard" | "wellbeing" | "profile" | "development" | "insights";
  onTabChange: (tab: "dashboard" | "wellbeing" | "profile" | "development" | "insights") => void;
}

export default function BottomTabNavigation({ activeTab, onTabChange }: BottomTabNavigationProps) {
  const tabs = [
    { id: "dashboard", icon: Home, label: "Hjem" },
    { id: "wellbeing", icon: Heart, label: "Velbefindende" },
    { id: "development", icon: Baby, label: "Baby" },
    { id: "insights", icon: BarChart3, label: "Data" },
    { id: "profile", icon: User, label: "Profil" }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-lg border-t border-border/20 px-2 py-2 shadow-soft">
      <div className="max-w-md mx-auto flex justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id as any)}
              className={`flex flex-col items-center justify-center py-2 px-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <div className={`w-8 h-8 mb-1 flex items-center justify-center rounded-lg transition-all duration-200 ${
                isActive ? "bg-primary/15" : ""
              }`}>
                <Icon className={`w-5 h-5 ${isActive ? "fill-current" : ""}`} />
              </div>
              <span className="text-xs font-medium">{tab.label}</span>
              {isActive && (
                <div className="w-1 h-1 bg-primary rounded-full mt-1" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}