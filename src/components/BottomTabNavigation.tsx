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
    <div className="fixed bottom-4 left-0 right-0 bg-background/98 backdrop-blur-xl border-t border-border/10 px-4 py-3 shadow-soft rounded-t-3xl mx-2">
      <div className="max-w-md mx-auto flex justify-around items-end">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id as any)}
              className={`flex flex-col items-center justify-center transition-all duration-300 ease-out ${
                isActive
                  ? "transform scale-110" 
                  : "hover:scale-105"
              }`}
            >
              <div className={`relative flex items-center justify-center rounded-2xl transition-all duration-300 ${
                isActive 
                  ? "w-14 h-14 bg-primary/10 shadow-[0_0_20px_rgba(var(--primary),0.3)]" 
                  : "w-12 h-12 hover:bg-muted/50"
              }`}>
                <Icon className={`transition-all duration-300 ${
                  isActive 
                    ? "w-7 h-7 text-primary" 
                    : "w-6 h-6 text-muted-foreground hover:text-foreground"
                }`} />
                {isActive && (
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-primary/5 to-primary/10 animate-gentle-pulse" />
                )}
              </div>
              <span className={`text-xs font-medium mt-1 transition-all duration-300 ${
                isActive ? "text-primary" : "text-muted-foreground"
              }`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}