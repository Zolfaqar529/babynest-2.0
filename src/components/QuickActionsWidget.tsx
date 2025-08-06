import { Heart, MessageCircle, Baby, TrendingUp } from "lucide-react";

interface QuickActionsWidgetProps {
  onNavigate: (page: string) => void;
}

export default function QuickActionsWidget({ onNavigate }: QuickActionsWidgetProps) {
  const quickActions = [
    {
      label: "Log i dag",
      icon: Heart,
      action: () => onNavigate("daily-tracking"),
      color: "bg-pink-100 hover:bg-pink-200 text-pink-700"
    },
    {
      label: "Stil AI-spørgsmål",
      icon: MessageCircle,
      action: () => onNavigate("chat"),
      color: "bg-blue-100 hover:bg-blue-200 text-blue-700"
    },
    {
      label: "Se babyudvikling",
      icon: Baby,
      action: () => onNavigate("development"),
      color: "bg-green-100 hover:bg-green-200 text-green-700"
    },
    {
      label: "Se dine grafer",
      icon: TrendingUp,
      action: () => onNavigate("insights"),
      color: "bg-purple-100 hover:bg-purple-200 text-purple-700"
    }
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-muted-foreground text-center">Hurtige handlinger</h3>
      <div className="grid grid-cols-4 gap-4">
        {quickActions.map((action, index) => (
          <button
            key={index}
            onClick={action.action}
            className="flex flex-col items-center space-y-2 group"
          >
            <div className={`w-14 h-14 rounded-full ${action.color} flex items-center justify-center transition-all duration-300 hover:scale-105 shadow-sm`}>
              <action.icon className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium text-center text-foreground leading-tight">
              {action.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}