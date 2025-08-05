import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Baby, ChevronLeft, ChevronRight, Brain, Heart, Eye, Dumbbell, Apple, Bed, Smile } from "lucide-react";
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
  const [showSupportTips, setShowSupportTips] = useState(false);
  const [weeklyFeeling, setWeeklyFeeling] = useState("");
  const [showFeelingInput, setShowFeelingInput] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);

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

  // Scroll effect for sticky header
  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 100;
      setIsScrolled(scrolled);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleWeekChange = (direction: 'prev' | 'next') => {
    if (direction === 'prev' && currentWeek > 1) {
      setCurrentWeek(currentWeek - 1);
    } else if (direction === 'next' && currentWeek < 42) {
      setCurrentWeek(currentWeek + 1);
    }
    // Force reload of week data
    setWeekData(null);
  };

  const handleSaveFeeling = () => {
    if (weeklyFeeling.trim()) {
      localStorage.setItem(`weekly_feeling_${currentWeek}`, JSON.stringify({
        week: currentWeek,
        feeling: weeklyFeeling,
        date: new Date().toISOString(),
        userProfile: userProfile.motherName
      }));
      setWeeklyFeeling("");
      setShowFeelingInput(false);
    }
  };

  const getDevelopmentIconData = () => {
    const baseData = [
      { icon: Brain, label: "Hjerne", progress: Math.min(100, (currentWeek / 36) * 100) },
      { icon: Heart, label: "Hjerte", progress: Math.min(100, (currentWeek / 8) * 100) },
      { icon: Eye, label: "Sanser", progress: Math.min(100, (currentWeek / 28) * 100) },
    ];

    if (currentWeek >= 16) {
      baseData.push({ icon: Baby, label: "Vægt", progress: Math.min(100, ((currentWeek - 16) / 24) * 100) });
    }

    return baseData;
  };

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

  const getBabyVisualization = (size = 200) => {
    // Scale fruit size proportionally with pregnancy week
    const minSize = 120;
    const maxSize = 200;
    const sizeRange = maxSize - minSize;
    const weekProgress = Math.min(currentWeek / 40, 1);
    const scaledSize = minSize + (sizeRange * weekProgress);
    
    const fruitName = getFruitSize().toLowerCase();
    
    console.log(`Week ${currentWeek}: Fruit name is "${fruitName}"`);
    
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
      
      // Add more fruit types for better coverage
      if (fruitName.includes('græskar') || fruitName.includes('græs')) {
        return (
          <svg width={scaledSize} height={scaledSize} viewBox="0 0 200 200" className="animate-float">
            <defs>
              <radialGradient id={`pumpkinGrad-${currentWeek}`} cx="35%" cy="25%" r="65%">
                <stop offset="0%" stopColor="#fb923c" />
                <stop offset="60%" stopColor="#ea580c" />
                <stop offset="100%" stopColor="#c2410c" />
              </radialGradient>
            </defs>
            <ellipse cx="100" cy="95" rx="60" ry="55" fill={`url(#pumpkinGrad-${currentWeek})`} filter="url(#fruitShadow)" />
            <path d="M70 70 Q90 65 110 70 M75 85 Q95 80 115 85 M80 100 Q100 95 120 100" stroke="#fed7aa" strokeWidth="2" fill="none" opacity="0.4" />
            <ellipse cx="100" cy="45" rx="8" ry="12" fill="#22c55e" />
            <path d="M95 40 Q100 35 105 40" stroke="#16a34a" strokeWidth="3" fill="none" />
          </svg>
        );
      }
      
      // Default fruit (generic)
      console.log(`No specific illustration found for "${fruitName}", using generic fruit`);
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
        {/* Sticky Header with Scroll Effect */}
        <div 
          ref={headerRef}
          className={`
            transition-all duration-300 ease-in-out
            ${isScrolled 
              ? 'fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-md border-b border-border/50 p-4 scale-95' 
              : 'relative p-0 scale-100'
            }
          `}
        >
          <div className="max-w-2xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={onBack} className="p-2">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className={`font-playfair font-medium ${isScrolled ? 'text-lg' : 'text-2xl'} transition-all duration-300`}>
                  Baby Udvikling
                </h1>
                {!isScrolled && (
                  <p className="text-muted-foreground">
                    Uge-for-uge udviklingsvisning
                  </p>
                )}
              </div>
            </div>
            
            {/* Week Navigation */}
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => handleWeekChange('prev')}
                disabled={currentWeek <= 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm font-medium min-w-[60px] text-center">
                Uge {currentWeek}
              </span>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => handleWeekChange('next')}
                disabled={currentWeek >= 42}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Spacer when header is sticky */}
        {isScrolled && <div className="h-20" />}

        {/* Main Development Card */}
        <Card className="nordic-card overflow-hidden">
          <CardContent className="p-8">
            {/* Week Progress */}
            <div className="text-center mb-8">
              <h2 className="text-3xl font-playfair font-bold mb-2">
                {getWeekTitle()}
              </h2>
              <div className="flex justify-center mb-4">
                <Badge variant="secondary" className="text-lg px-4 py-2">
                  {Math.round(getProgressPercentage())}% gennemført
                </Badge>
              </div>
              <Progress value={getProgressPercentage()} className="h-3 rounded-full max-w-md mx-auto" />
            </div>

            {/* Fruit Visualization */}
            <div className="text-center mb-8">
              <h3 className="text-xl font-playfair font-medium mb-6">Størrelse sammenligning</h3>
              
              <div className="space-y-4">
                <p className="text-lg">
                  {userProfile.babyName || "Baby"} er nu på størrelse med
                </p>
                <p className="text-4xl font-playfair font-bold text-primary capitalize">
                  {getFruitSize()}
                </p>
              </div>

              <div className="flex justify-center my-8">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/15 to-accent/25 rounded-full blur-2xl animate-baby-breathe scale-125" />
                  <div className="relative">
                    {getBabyVisualization()}
                  </div>
                </div>
              </div>
            </div>

            {/* Development Text */}
            {weekData && !userProfile.isPostpartum && (
              <div className="space-y-6 mb-8">
                <div className="text-center">
                  <h4 className="text-2xl font-semibold mb-4">{weekData.title}</h4>
                  <p className="text-muted-foreground leading-relaxed">
                    {AIService.generatePersonalizedDevelopmentText(currentWeek, userProfile)}
                  </p>
                </div>

                {weekData.keyDevelopments && (
                  <div>
                    <h5 className="font-semibold text-lg mb-4 text-center">Nøgleudviklinger denne uge</h5>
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
              </div>
            )}
          </CardContent>
        </Card>

        {/* Icon-illustrated Development Card */}
        {!userProfile.isPostpartum && (
          <Card className="nordic-card">
            <CardHeader>
              <CardTitle className="text-lg">Babyens udvikling</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {getDevelopmentIconData().map((item, index) => {
                  const IconComponent = item.icon;
                  return (
                    <div key={index} className="text-center space-y-3">
                      <div className="flex justify-center">
                        <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                          <IconComponent className="w-6 h-6 text-primary" />
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium">{item.label}</p>
                        <p className="text-xs text-muted-foreground">{Math.round(item.progress)}% udviklet</p>
                      </div>
                      <Progress value={item.progress} className="h-2" />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Support Development Button */}
        {!userProfile.isPostpartum && (
          <Card className="nordic-card">
            <CardContent className="p-6">
              <Button 
                onClick={() => setShowSupportTips(!showSupportTips)}
                className="w-full"
                variant="outline"
              >
                Se hvordan du kan støtte udviklingen i denne uge
              </Button>
              
              {showSupportTips && (
                <div className="mt-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center space-y-2">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                        <Dumbbell className="w-5 h-5 text-green-600" />
                      </div>
                      <p className="text-sm font-medium">Træning</p>
                      <p className="text-xs text-muted-foreground">Let motion og yoga</p>
                    </div>
                    
                    <div className="text-center space-y-2">
                      <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mx-auto">
                        <Apple className="w-5 h-5 text-orange-600" />
                      </div>
                      <p className="text-sm font-medium">Kost</p>
                      <p className="text-xs text-muted-foreground">Folsyre og omega-3</p>
                    </div>
                    
                    <div className="text-center space-y-2">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                        <Bed className="w-5 h-5 text-blue-600" />
                      </div>
                      <p className="text-sm font-medium">Søvn</p>
                      <p className="text-xs text-muted-foreground">7-9 timers hvile</p>
                    </div>
                    
                    <div className="text-center space-y-2">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
                        <Smile className="w-5 h-5 text-purple-600" />
                      </div>
                      <p className="text-sm font-medium">Stress</p>
                      <p className="text-xs text-muted-foreground">Meditation og afslapning</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Weekly Feeling Input */}
        <Card className="nordic-card">
          <CardHeader>
            <CardTitle className="text-lg">Hvordan har du det denne uge?</CardTitle>
          </CardHeader>
          <CardContent>
            {!showFeelingInput ? (
              <Button 
                onClick={() => setShowFeelingInput(true)}
                variant="outline"
                className="w-full"
              >
                Del dine tanker og følelser
              </Button>
            ) : (
              <div className="space-y-4">
                <Textarea
                  placeholder="Beskriv hvordan du har det, hvad du tænker på, eller hvad du glæder dig til..."
                  value={weeklyFeeling}
                  onChange={(e) => setWeeklyFeeling(e.target.value)}
                  className="min-h-[100px]"
                />
                <div className="flex gap-2">
                  <Button onClick={handleSaveFeeling} disabled={!weeklyFeeling.trim()}>
                    Gem følelser
                  </Button>
                  <Button variant="outline" onClick={() => setShowFeelingInput(false)}>
                    Annuller
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
