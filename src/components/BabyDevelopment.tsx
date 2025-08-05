import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Baby } from "lucide-react";
import babyImage from "@/assets/baby/baby-silhouette.png";

interface BabyDevelopmentProps {
  userProfile: {
    motherName: string;
    expectedDate: string;
    babyName: string;
    babyGender: string;
    isPostpartum: boolean;
  };
  onBack: () => void;
}

export default function BabyDevelopment({ userProfile, onBack }: BabyDevelopmentProps) {
  const [currentWeek, setCurrentWeek] = useState(0);
  const [daysLeft, setDaysLeft] = useState(0);
  const [weekData, setWeekData] = useState<any>(null);

  useEffect(() => {
    const calculatePregnancyData = () => {
      const expectedDate = new Date(userProfile.expectedDate);
      const today = new Date();
      const timeDiff = expectedDate.getTime() - today.getTime();
      const daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24));
      
      if (userProfile.isPostpartum) {
        const daysSinceBirth = Math.abs(daysRemaining);
        const weeksSinceBirth = Math.floor(daysSinceBirth / 7);
        setCurrentWeek(weeksSinceBirth);
        setDaysLeft(0);
      } else {
        // Calculate pregnancy weeks from conception (280 days total pregnancy)
        const pregnancyWeeks = Math.max(0, Math.floor((280 - daysRemaining) / 7));
        setCurrentWeek(pregnancyWeeks);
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

  const getWeekTitle = () => {
    if (userProfile.isPostpartum) {
      return `Uge ${currentWeek} efter fødslen`;
    } else {
      return `Graviditetsuge ${currentWeek}`;
    }
  };

  const getProgressPercentage = () => {
    if (userProfile.isPostpartum) return 100;
    return Math.min(100, (currentWeek / 40) * 100);
  };

  const getBabyVisualization = () => {
    // Scale baby size proportionally with pregnancy week
    const minSize = 180;
    const maxSize = 280;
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-primary-glow/10 p-4 pb-28">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="rounded-full"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold">Baby Udvikling</h1>
        </div>

        {/* Week Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center">
                <Baby className="w-5 h-5 mr-2" />
                {getWeekTitle()}
              </span>
              <Badge variant="secondary" className="text-lg px-3 py-1">
                {userProfile.isPostpartum ? "Efter fødsel" : `${daysLeft} dage tilbage`}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={getProgressPercentage()} className="h-3 mb-4" />
            <p className="text-center text-sm text-muted-foreground">
              {userProfile.isPostpartum ? 
                `${userProfile.babyName || "Din baby"} har været her i ${currentWeek} uger` :
                `${Math.round(getProgressPercentage())}% gennem graviditeten`
              }
            </p>
          </CardContent>
        </Card>

        {/* Baby Visualization */}
        <Card className="bg-gradient-to-r from-primary/10 to-primary-glow/20 border-0 shadow-lg overflow-hidden">
          <CardContent className="p-8">
            <div className="text-center space-y-6">
              {/* 3D Baby visualization */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/15 to-accent/25 rounded-full blur-3xl animate-baby-breathe scale-150" />
                <div className="relative drop-shadow-2xl">
                  {getBabyVisualization()}
                </div>
              </div>

              {weekData && !userProfile.isPostpartum && (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Din baby er nu på størrelse med</p>
                    <p className="text-2xl md:text-3xl font-bold text-primary bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
                      {weekData.size}
                    </p>
                  </div>
                  
                  <div className="space-y-3">
                    <h3 className="text-xl font-semibold">{weekData.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {weekData.description}
                    </p>
                  </div>

                  {weekData.keyDevelopments && (
                    <div className="space-y-2">
                      <h4 className="font-medium text-primary">Nøgleudviklinger denne uge:</h4>
                      <div className="flex flex-wrap gap-2 justify-center">
                        {weekData.keyDevelopments.map((development: string, index: number) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {development}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {userProfile.isPostpartum && (
                <div className="space-y-3">
                  <h3 className="text-xl font-semibold">
                    {userProfile.babyName || "Din baby"} vokser hver dag! 🍼
                  </h3>
                  <p className="text-muted-foreground">
                    I uge {currentWeek} efter fødslen udvikler din baby sig hurtigt. 
                    Hver dag bringer nye milepæle og øjeblikke at fejre.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick tips */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Tips til denne uge</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              {userProfile.isPostpartum ? (
                <>
                  <p>• Hold øje med babyens søvnmønstre og fodring</p>
                  <p>• Husk selv-omsorg og hvile når muligt</p>
                  <p>• Tag billeder - de vokser så hurtigt!</p>
                </>
              ) : (
                <>
                  <p>• Spis folsyre-rige fødevarer for optimal udvikling</p>
                  <p>• Hold dig hydreret og få nok hvile</p>
                  <p>• Tal til din baby - de kan høre din stemme</p>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}