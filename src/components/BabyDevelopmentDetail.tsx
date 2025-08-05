import { useState, useEffect } from "react";
import { differenceInWeeks, differenceInDays } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Baby, Heart, Calendar, Info } from "lucide-react";

interface BabyDevelopmentDetailProps {
  userProfile: {
    motherName: string;
    expectedDate: string;
    babyName: string;
    babyGender: string;
    isPostpartum: boolean;
  };
  onBack: () => void;
}

export default function BabyDevelopmentDetail({ 
  userProfile, 
  onBack 
}: BabyDevelopmentDetailProps) {
  const [weekData, setWeekData] = useState<any>(null);
  const [currentWeek, setCurrentWeek] = useState(0);
  const [daysLeft, setDaysLeft] = useState(0);

  // Calculate pregnancy data
  useEffect(() => {
    const calculatePregnancyData = () => {
      const expectedDate = new Date(userProfile.expectedDate);
      const today = new Date();
      
      if (userProfile.isPostpartum) {
        // Calculate weeks since birth
        const weeksSinceBirth = differenceInWeeks(today, expectedDate);
        setCurrentWeek(Math.min(12, Math.max(0, weeksSinceBirth))); // Cap at 12 weeks postpartum
        setDaysLeft(0);
      } else {
        // Calculate pregnancy weeks (from conception, which is 2 weeks after LMP)
        const pregnancyStart = new Date(expectedDate);
        pregnancyStart.setDate(pregnancyStart.getDate() - 280); // 40 weeks = 280 days
        
        const pregnancyWeeks = differenceInWeeks(today, pregnancyStart);
        const daysRemaining = differenceInDays(expectedDate, today);
        
        setCurrentWeek(Math.min(42, Math.max(0, pregnancyWeeks))); // Cap between 0-42 weeks
        setDaysLeft(Math.max(0, daysRemaining));
      }
    };

    calculatePregnancyData();
  }, [userProfile]);


  useEffect(() => {
    const loadBabyDevelopment = async () => {
      try {
        const response = await fetch('/src/data/babyDevelopment.json');
        const developmentData = await response.json();
        const data = developmentData[currentWeek.toString()];
        setWeekData(data);
      } catch (error) {
        console.error("Could not load baby development data:", error);
      }
    };

    if (currentWeek >= 0) {
      loadBabyDevelopment();
    }
  }, [currentWeek]);

  const getProgressPercentage = () => {
    if (userProfile.isPostpartum) return 100;
    return Math.min(100, (currentWeek / 40) * 100);
  };

  const getFruitSize = () => {
    if (weekData?.size) return weekData.size;
    
    // Fallback fruit sizes
    const fruitSizes = [
      "frø", "frø", "sesam", "blåbær", "ærtebælle", "linse", "blåbær",
      "hindbær", "kirsebær", "jordgulvet", "dadel", "lime", "fersken",
      "citron", "nektarin", "avocado", "løg", "paprika", "banan", 
      "grapefrugt", "broccoli", "aubergine", "majskolbe", "blomkål",
      "agurk", "rød kål", "honningdynte", "cocos", "græskar", "ananas",
      "savoy kål", "butternut squash", "honningmelon", "cantaloupe melon",
      "romaine salat", "schweizer kål", "vandmelon", "babymelon", "græskar", "vandmelon"
    ];
    
    return fruitSizes[currentWeek] || "frugt";
  };

  const getBabyVisualization = () => {
    // Scale baby size proportionally with pregnancy week
    const minSize = 150;
    const maxSize = 320;
    const sizeRange = maxSize - minSize;
    const weekProgress = Math.min(currentWeek / 40, 1);
    const scaledSize = minSize + (sizeRange * weekProgress);
    
    if (currentWeek <= 8) {
      return (
        <div className="flex items-center justify-center">
          <svg width={scaledSize} height={scaledSize} viewBox="0 0 200 200" className="animate-baby-breathe">
            <defs>
              <radialGradient id="seedGradient" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.8" />
                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.2" />
              </radialGradient>
            </defs>
            <circle cx="100" cy="100" r="16" fill="url(#seedGradient)" className="animate-pulse" />
            <circle cx="100" cy="100" r="24" fill="none" stroke="hsl(var(--primary))" strokeWidth="2" opacity="0.4" className="animate-ping" />
          </svg>
        </div>
      );
    } else {
      // Detailed 3D floating baby visualization
      return (
        <div className="flex items-center justify-center">
          <svg width={scaledSize} height={scaledSize} viewBox="0 0 200 200" className="animate-baby-breathe">
            <defs>
              <radialGradient id="babyBodyGradient" cx="40%" cy="30%" r="70%">
                <stop offset="0%" stopColor="hsl(var(--primary) / 0.9)" />
                <stop offset="40%" stopColor="hsl(var(--primary) / 0.7)" />
                <stop offset="80%" stopColor="hsl(var(--primary) / 0.4)" />
                <stop offset="100%" stopColor="hsl(var(--primary) / 0.2)" />
              </radialGradient>
              <radialGradient id="babyHeadGradient" cx="35%" cy="25%" r="65%">
                <stop offset="0%" stopColor="hsl(var(--primary) / 0.95)" />
                <stop offset="60%" stopColor="hsl(var(--primary) / 0.75)" />
                <stop offset="100%" stopColor="hsl(var(--primary) / 0.3)" />
              </radialGradient>
              <radialGradient id="limbGradient" cx="30%" cy="20%" r="80%">
                <stop offset="0%" stopColor="hsl(var(--primary) / 0.85)" />
                <stop offset="70%" stopColor="hsl(var(--primary) / 0.6)" />
                <stop offset="100%" stopColor="hsl(var(--primary) / 0.25)" />
              </radialGradient>
              <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                <feMerge> 
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>
            
            {/* Amniotic fluid effect */}
            <circle cx="100" cy="100" r="90" fill="hsl(var(--primary) / 0.08)" className="animate-pulse" />
            <circle cx="100" cy="100" r="75" fill="none" stroke="hsl(var(--primary) / 0.15)" strokeWidth="1" className="animate-ping" />
            
            {/* Baby body - positioned in fetal position */}
            <g transform="translate(100,110) rotate(-15)" filter="url(#softGlow)" className="animate-float">
              
              {/* Main body/torso */}
              <ellipse cx="0" cy="0" rx="22" ry="35" fill="url(#babyBodyGradient)" />
              
              {/* Head */}
              <ellipse cx="-2" cy="-45" rx="18" ry="20" fill="url(#babyHeadGradient)" />
              
              {/* Arms */}
              <ellipse cx="-25" cy="-15" rx="8" ry="20" fill="url(#limbGradient)" transform="rotate(-20)" />
              <ellipse cx="20" cy="-10" rx="8" ry="18" fill="url(#limbGradient)" transform="rotate(25)" />
              
              {/* Legs (bent in fetal position) */}
              <ellipse cx="-18" cy="25" rx="10" ry="22" fill="url(#limbGradient)" transform="rotate(-35)" />
              <ellipse cx="15" cy="30" rx="10" ry="20" fill="url(#limbGradient)" transform="rotate(30)" />
              
              {/* Hands/feet details */}
              <ellipse cx="-35" cy="0" rx="4" ry="6" fill="url(#limbGradient)" transform="rotate(-45)" />
              <ellipse cx="32" cy="5" rx="4" ry="6" fill="url(#limbGradient)" transform="rotate(60)" />
              <ellipse cx="-35" cy="45" rx="5" ry="7" fill="url(#limbGradient)" transform="rotate(-60)" />
              <ellipse cx="32" cy="50" rx="5" ry="7" fill="url(#limbGradient)" transform="rotate(45)" />
              
              {/* Facial features (subtle) */}
              <circle cx="-7" cy="-50" r="1.5" fill="hsl(var(--foreground) / 0.4)" />
              <circle cx="3" cy="-50" r="1.5" fill="hsl(var(--foreground) / 0.4)" />
              <ellipse cx="-2" cy="-45" rx="0.8" ry="1.2" fill="hsl(var(--foreground) / 0.3)" />
              
              {/* Umbilical cord suggestion */}
              <path d="M5 15 Q15 25 25 40 Q35 55 45 70" 
                    stroke="hsl(var(--primary) / 0.3)" 
                    strokeWidth="2" 
                    fill="none" 
                    className="animate-pulse" />
            </g>
            
            {/* Floating particles/bubbles effect */}
            <circle cx="60" cy="60" r="1.5" fill="hsl(var(--primary) / 0.3)" className="animate-ping" style={{animationDelay: "0s"}} />
            <circle cx="140" cy="80" r="1" fill="hsl(var(--primary) / 0.4)" className="animate-ping" style={{animationDelay: "1s"}} />
            <circle cx="80" cy="140" r="1.2" fill="hsl(var(--primary) / 0.25)" className="animate-ping" style={{animationDelay: "2s"}} />
            <circle cx="150" cy="130" r="0.8" fill="hsl(var(--primary) / 0.35)" className="animate-ping" style={{animationDelay: "1.5s"}} />
          </svg>
        </div>
      );
    }
  };

  const getTrimester = () => {
    if (currentWeek <= 12) return { name: "Første trimester", color: "bg-primary/20 text-primary" };
    if (currentWeek <= 27) return { name: "Andet trimester", color: "bg-success/20 text-success" };
    return { name: "Tredje trimester", color: "bg-warning/20 text-warning" };
  };

  const trimester = getTrimester();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-primary-glow/10 p-4 pb-28">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={onBack} className="p-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-playfair font-medium">
              {userProfile.isPostpartum ? `Uge ${currentWeek} efter fødslen` : `Graviditetsuge ${currentWeek}`}
            </h1>
            <p className="text-muted-foreground">
              {userProfile.isPostpartum ? 
                `${userProfile.babyName || "Baby"} er nu ${currentWeek} uger gammel` :
                `${daysLeft} dage tilbage`
              }
            </p>
          </div>
        </div>

        {/* Main visualization card */}
        <Card className="nordic-card overflow-hidden">
          <CardContent className="p-8">
            {/* Trimester badge */}
            {!userProfile.isPostpartum && (
              <div className="flex justify-center mb-6">
                <Badge className={`${trimester.color} px-4 py-2 rounded-full font-medium`}>
                  {trimester.name}
                </Badge>
              </div>
            )}

            {/* Baby visualization */}
            <div className="relative flex justify-center items-center min-h-[320px] mb-8">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/15 to-accent/25 rounded-full blur-3xl animate-baby-breathe scale-150" />
                <div className="relative drop-shadow-2xl">
                  {getBabyVisualization()}
                </div>
              </div>
            </div>

            {/* Size comparison */}
            <div className="text-center mb-8">
              <h3 className="text-xl font-playfair font-medium mb-4">Størrelse sammenligning</h3>
              <div className="bg-gradient-to-r from-muted/30 to-muted/10 rounded-2xl p-6 border border-border/20">
                <p className="text-2xl font-semibold mb-2">
                  {userProfile.babyName || "Baby"} er nu på størrelse med 
                </p>
                <p className="text-3xl font-playfair font-bold text-primary capitalize">
                  {getFruitSize()}
                </p>
              </div>
            </div>

            {/* Progress bar */}
            {!userProfile.isPostpartum && (
              <div className="mb-8">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-medium text-muted-foreground">Graviditetsforløb</span>
                  <span className="text-sm font-semibold text-foreground">{Math.round(getProgressPercentage())}%</span>
                </div>
                <Progress value={getProgressPercentage()} className="h-3 rounded-full" />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Development details */}
        {weekData && (
          <Card className="nordic-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Baby className="w-5 h-5 text-primary" />
                {weekData.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-muted-foreground leading-relaxed">
                {weekData.description}
              </p>

              {weekData.keyDevelopments && (
                <div>
                  <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Info className="w-4 h-4 text-accent" />
                    Vigtige udviklingstrin
                  </h4>
                  <div className="grid gap-3">
                    {weekData.keyDevelopments.map((development: string, index: number) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-gradient-to-r from-muted/20 to-muted/5 rounded-xl border border-border/10">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                        <p className="text-sm font-medium">{development}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Timeline info */}
        <Card className="nordic-card">
          <CardContent className="p-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Calendar className="w-6 h-6 text-primary" />
                </div>
                <p className="text-sm text-muted-foreground mb-1">Aktuel uge</p>
                <p className="text-xl font-semibold">{currentWeek}</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Heart className="w-6 h-6 text-accent-foreground" />
                </div>
                <p className="text-sm text-muted-foreground mb-1">
                  {userProfile.isPostpartum ? "Uger siden fødsel" : "Dage tilbage"}
                </p>
                <p className="text-xl font-semibold">
                  {userProfile.isPostpartum ? currentWeek : Math.max(0, daysLeft)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}