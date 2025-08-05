import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Baby } from "lucide-react";
import { AIService } from "@/lib/aiService";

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
    // Scale fruit size proportionally with pregnancy week
    const minSize = 120;
    const maxSize = 200;
    const sizeRange = maxSize - minSize;
    const weekProgress = Math.min(currentWeek / 40, 1);
    const scaledSize = minSize + (sizeRange * weekProgress);
    
    const fruitName = getFruitSize().toLowerCase();
    
    // 3D Fruit SVG illustrations with floating effect
    const renderFruit = () => {
      if (fruitName.includes('blåbær') || fruitName.includes('hindbær')) {
        return (
          <svg width={scaledSize} height={scaledSize} viewBox="0 0 200 200" className="animate-float">
            <defs>
              <radialGradient id="blueberryGrad" cx="35%" cy="25%" r="65%">
                <stop offset="0%" stopColor="#7c3aed" />
                <stop offset="60%" stopColor="#5b21b6" />
                <stop offset="100%" stopColor="#3730a3" />
              </radialGradient>
              <filter id="fruitShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="4" dy="8" stdDeviation="8" floodOpacity="0.3"/>
              </filter>
            </defs>
            <circle cx="100" cy="95" r="35" fill="url(#blueberryGrad)" filter="url(#fruitShadow)" />
            <circle cx="85" cy="80" r="3" fill="#a78bfa" opacity="0.7" />
            <circle cx="110" cy="85" r="2" fill="#a78bfa" opacity="0.7" />
            <path d="M95 65 Q100 60 105 65" stroke="#22c55e" strokeWidth="2" fill="none" />
          </svg>
        );
      }
      
      if (fruitName.includes('lime') || fruitName.includes('citron')) {
        return (
          <svg width={scaledSize} height={scaledSize} viewBox="0 0 200 200" className="animate-float">
            <defs>
              <radialGradient id="limeGrad" cx="35%" cy="25%" r="65%">
                <stop offset="0%" stopColor="#84cc16" />
                <stop offset="60%" stopColor="#65a30d" />
                <stop offset="100%" stopColor="#4d7c0f" />
              </radialGradient>
            </defs>
            <ellipse cx="100" cy="95" rx="40" ry="45" fill="url(#limeGrad)" filter="url(#fruitShadow)" />
            <ellipse cx="85" cy="75" rx="8" ry="3" fill="#a3e635" opacity="0.6" />
            <path d="M95 55 Q100 50 105 55" stroke="#22c55e" strokeWidth="3" fill="none" />
          </svg>
        );
      }
      
      if (fruitName.includes('avocado')) {
        return (
          <svg width={scaledSize} height={scaledSize} viewBox="0 0 200 200" className="animate-float">
            <defs>
              <radialGradient id="avocadoGrad" cx="35%" cy="25%" r="65%">
                <stop offset="0%" stopColor="#84cc16" />
                <stop offset="60%" stopColor="#365314" />
                <stop offset="100%" stopColor="#1a2e05" />
              </radialGradient>
              <radialGradient id="avocadoPit" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#d97706" />
              </radialGradient>
            </defs>
            <path d="M100 40 Q70 60 75 120 Q85 150 100 155 Q115 150 125 120 Q130 60 100 40" 
                  fill="url(#avocadoGrad)" filter="url(#fruitShadow)" />
            <ellipse cx="100" cy="105" rx="15" ry="20" fill="url(#avocadoPit)" />
            <ellipse cx="90" cy="65" rx="8" ry="4" fill="#a3e635" opacity="0.5" />
          </svg>
        );
      }
      
      if (fruitName.includes('banan')) {
        return (
          <svg width={scaledSize} height={scaledSize} viewBox="0 0 200 200" className="animate-float">
            <defs>
              <radialGradient id="bananaGrad" cx="35%" cy="25%" r="65%">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="60%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#d97706" />
              </radialGradient>
            </defs>
            <path d="M80 50 Q90 70 95 100 Q100 130 110 150 Q120 140 115 110 Q110 80 105 60 Q95 45 80 50" 
                  fill="url(#bananaGrad)" filter="url(#fruitShadow)" />
            <path d="M82 55 Q88 70 92 95 Q96 125 106 145" 
                  stroke="#fed7aa" strokeWidth="2" fill="none" opacity="0.6" />
            <ellipse cx="78" cy="52" rx="3" ry="6" fill="#65a30d" />
          </svg>
        );
      }
      
      if (fruitName.includes('grapefrugt')) {
        return (
          <svg width={scaledSize} height={scaledSize} viewBox="0 0 200 200" className="animate-float">
            <defs>
              <radialGradient id="grapefruitGrad" cx="35%" cy="25%" r="65%">
                <stop offset="0%" stopColor="#fb7185" />
                <stop offset="60%" stopColor="#e11d48" />
                <stop offset="100%" stopColor="#be123c" />
              </radialGradient>
            </defs>
            <circle cx="100" cy="95" r="50" fill="url(#grapefruitGrad)" filter="url(#fruitShadow)" />
            <circle cx="80" cy="75" r="8" fill="#fda4af" opacity="0.6" />
            <circle cx="115" cy="80" r="6" fill="#fda4af" opacity="0.6" />
            <path d="M95 45 Q100 40 105 45" stroke="#22c55e" strokeWidth="3" fill="none" />
          </svg>
        );
      }
      
      if (fruitName.includes('vandmelon')) {
        return (
          <svg width={scaledSize} height={scaledSize} viewBox="0 0 200 200" className="animate-float">
            <defs>
              <radialGradient id="watermelonGrad" cx="35%" cy="25%" r="65%">
                <stop offset="0%" stopColor="#22c55e" />
                <stop offset="60%" stopColor="#16a34a" />
                <stop offset="100%" stopColor="#15803d" />
              </radialGradient>
              <radialGradient id="watermelonInside" cx="50%" cy="50%" r="70%">
                <stop offset="0%" stopColor="#fb7185" />
                <stop offset="80%" stopColor="#e11d48" />
                <stop offset="100%" stopColor="#be123c" />
              </radialGradient>
            </defs>
            <ellipse cx="100" cy="95" rx="55" ry="60" fill="url(#watermelonGrad)" filter="url(#fruitShadow)" />
            <ellipse cx="100" cy="95" rx="45" ry="50" fill="url(#watermelonInside)" />
            <ellipse cx="85" cy="80" rx="2" ry="4" fill="#1f2937" />
            <ellipse cx="110" cy="75" rx="2" ry="4" fill="#1f2937" />
            <ellipse cx="95" cy="105" rx="2" ry="4" fill="#1f2937" />
            <ellipse cx="115" cy="100" rx="2" ry="4" fill="#1f2937" />
          </svg>
        );
      }
      
      // Default fruit (generic)
      return (
        <svg width={scaledSize} height={scaledSize} viewBox="0 0 200 200" className="animate-float">
          <defs>
            <radialGradient id="genericFruitGrad" cx="35%" cy="25%" r="65%">
              <stop offset="0%" stopColor="hsl(var(--primary))" />
              <stop offset="60%" stopColor="hsl(var(--primary) / 0.8)" />
              <stop offset="100%" stopColor="hsl(var(--primary) / 0.6)" />
            </radialGradient>
          </defs>
          <circle cx="100" cy="95" r="40" fill="url(#genericFruitGrad)" filter="url(#fruitShadow)" />
          <circle cx="85" cy="75" r="6" fill="hsl(var(--primary-glow))" opacity="0.6" />
          <path d="M95 55 Q100 50 105 55" stroke="#22c55e" strokeWidth="3" fill="none" />
        </svg>
      );
    };

    return (
      <div className="flex items-center justify-center">
        {renderFruit()}
      </div>
    );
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

        {/* Clean Fruit Visualization */}
        <Card className="nordic-card overflow-hidden">
          <CardContent className="p-8 text-center">
            <div className="space-y-8">
              {/* Size comparison header */}
              <h3 className="text-xl font-playfair font-medium text-muted-foreground">
                Størrelse sammenligning
              </h3>
              
              {/* Main size text */}
              <div className="space-y-2">
                <p className="text-lg text-foreground">
                  {userProfile.babyName || "Baby"} er nu på størrelse med
                </p>
                <p className="text-4xl font-playfair font-bold text-primary capitalize">
                  {getFruitSize()}
                </p>
              </div>

              {/* 3D Fruit illustration */}
              <div className="flex justify-center">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/15 to-accent/25 rounded-full blur-2xl animate-baby-breathe scale-125" />
                  <div className="relative">
                    {getBabyVisualization()}
                  </div>
                </div>
              </div>

              {weekData && !userProfile.isPostpartum && (
                <div className="space-y-4">
                  <div className="space-y-3">
                    <h4 className="text-xl font-semibold">{weekData.title}</h4>
                    <p className="text-muted-foreground leading-relaxed">
                      {AIService.generatePersonalizedDevelopmentText(currentWeek, userProfile)}
                    </p>
                  </div>

                  {weekData.keyDevelopments && (
                    <div className="space-y-2">
                      <h5 className="font-medium text-primary">Nøgleudviklinger denne uge:</h5>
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
                  <h4 className="text-xl font-semibold">
                    {userProfile.babyName || "Din baby"} vokser hver dag! 🍼
                  </h4>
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
