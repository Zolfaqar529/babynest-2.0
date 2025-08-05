import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Baby, ChevronLeft, ChevronRight, Brain, Heart, Eye, Dumbbell, Apple, Bed, Smile, Activity, Lightbulb } from "lucide-react";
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-primary-glow/10">
      <div className="max-w-md mx-auto">
        
        {/* Top Section - Pregnancy Tracker Style */}
        <div className="bg-gradient-to-br from-primary to-primary-glow text-white relative overflow-hidden">
          {/* Header with back button */}
          <div className="flex items-center justify-between p-4 pt-8">
            <Button variant="ghost" size="sm" onClick={onBack} className="text-white/80 hover:text-white hover:bg-white/10">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-lg font-medium">Baby Udvikling</h1>
            <div className="w-8" /> {/* Spacer */}
          </div>

          {/* Week Navigation */}
          <div className="flex items-center justify-between px-4 mb-2">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => handleWeekChange('prev')}
              disabled={currentWeek <= 4}
              className="text-white/60 hover:text-white hover:bg-white/10 disabled:opacity-30"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            
            <div className="text-center">
              <div className="text-2xl font-bold">Uge {currentWeek}</div>
              <div className="text-sm text-white/80">Graviditetsuge</div>
            </div>
            
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => handleWeekChange('next')}
              disabled={currentWeek >= 42}
              className="text-white/60 hover:text-white hover:bg-white/10 disabled:opacity-30"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          {/* Progress and Info */}
          <div className="px-4 pb-8">
            <div className="text-center mb-4">
              <div className="text-sm text-white/80 mb-2">{Math.round(getProgressPercentage())}% gennemført</div>
              <div className="w-full bg-white/20 rounded-full h-2 mb-2">
                <div 
                  className="bg-white rounded-full h-2 transition-all duration-300" 
                  style={{ width: `${getProgressPercentage()}%` }}
                />
              </div>
              <div className="text-xs text-white/70">{daysLeft} dage tilbage</div>
            </div>

            {/* Size Comparison */}
            <div className="text-center">
              <div className="text-sm text-white/80 mb-1">Størrelse sammenligning</div>
              <div className="text-lg">
                <span className="text-white/90">{userProfile.babyName} er nu på størrelse med</span>
              </div>
              <div className="text-2xl font-bold text-white capitalize mt-1">
                {getFruitSize()}
              </div>
            </div>
          </div>

          {/* Decorative background elements */}
          <div className="absolute top-4 right-4 opacity-10">
            <Baby className="w-16 h-16" />
          </div>
          <div className="absolute bottom-4 left-4 opacity-10">
            <Heart className="w-12 h-12" />
          </div>
        </div>

        {/* Cards Section - Following structure from image 2 */}
        <div className="bg-white rounded-t-3xl -mt-4 relative z-10 p-4 space-y-4 min-h-screen">
          
          {/* Development Status Card */}
          <Card className="overflow-hidden border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <Baby className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-foreground">Din baby denne uge</h3>
                  <p className="text-sm text-muted-foreground">Se udvikling og milepæle</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
              
              {/* Development Content */}
              <div className="mt-4 p-3 bg-muted/30 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  {AIService.generatePersonalizedDevelopmentText(currentWeek, userProfile)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Development Icons Card */}
          <Card className="overflow-hidden border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-success/10 rounded-full flex items-center justify-center">
                  <Activity className="w-5 h-5 text-success" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-foreground">Nøgleudviklingstrin</h3>
                  <p className="text-sm text-muted-foreground">Hvad sker der nu</p>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                {getDevelopmentIconData().map((item, index) => (
                  <div key={index} className="text-center">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                      <item.icon className="w-6 h-6 text-primary" />
                    </div>
                    <div className="text-xs text-muted-foreground mb-1">{item.label}</div>
                    <div className="w-full bg-muted rounded-full h-1">
                      <div 
                        className="bg-primary rounded-full h-1 transition-all duration-300" 
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">{Math.round(item.progress)}%</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Support Tips Card */}
          <Card className="overflow-hidden border-0 shadow-sm">
            <CardContent className="p-4">
              <div 
                className="flex items-center space-x-3 cursor-pointer" 
                onClick={() => setShowSupportTips(!showSupportTips)}
              >
                <div className="w-10 h-10 bg-warning/10 rounded-full flex items-center justify-center">
                  <Lightbulb className="w-5 h-5 text-warning" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-foreground">Støtte denne uge</h3>
                  <p className="text-sm text-muted-foreground">Tips til din sundhed</p>
                </div>
                <ChevronRight className={`w-5 h-5 text-muted-foreground transition-transform ${showSupportTips ? 'rotate-90' : ''}`} />
              </div>
              
              {showSupportTips && (
                <div className="mt-4 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-green-50 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <Apple className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-medium text-green-800">Kost</span>
                      </div>
                      <p className="text-xs text-green-700">Spis proteinrige fødevarer og få folsyre</p>
                    </div>
                    
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <Dumbbell className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-medium text-blue-800">Motion</span>
                      </div>
                      <p className="text-xs text-blue-700">Let motion som gåture og svømning</p>
                    </div>
                    
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <Bed className="w-4 h-4 text-purple-600" />
                        <span className="text-sm font-medium text-purple-800">Hvile</span>
                      </div>
                      <p className="text-xs text-purple-700">7-9 timers søvn med ekstra puder</p>
                    </div>
                    
                    <div className="p-3 bg-pink-50 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <Smile className="w-4 h-4 text-pink-600" />
                        <span className="text-sm font-medium text-pink-800">Velvære</span>
                      </div>
                      <p className="text-xs text-pink-700">Mindfulness og stress-reduktion</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Weekly Feeling Card */}
          <Card className="overflow-hidden border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-accent/10 rounded-full flex items-center justify-center">
                  <Heart className="w-5 h-5 text-accent" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-foreground">Hvordan har du det?</h3>
                  <p className="text-sm text-muted-foreground">Del dine følelser denne uge</p>
                </div>
              </div>
              
              {!showFeelingInput ? (
                <Button 
                  variant="outline" 
                  onClick={() => setShowFeelingInput(true)}
                  className="w-full"
                >
                  Tilføj ugentligt notat
                </Button>
              ) : (
                <div className="space-y-3">
                  <Textarea
                    placeholder="Hvordan har du det denne uge?"
                    value={weeklyFeeling}
                    onChange={(e) => setWeeklyFeeling(e.target.value)}
                    rows={3}
                  />
                  <div className="flex space-x-2">
                    <Button onClick={handleSaveFeeling} className="flex-1">
                      Gem
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setShowFeelingInput(false);
                        setWeeklyFeeling("");
                      }}
                    >
                      Annuller
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Weekly Message Card */}
          <Card className="overflow-hidden border-0 shadow-sm bg-gradient-to-r from-primary/5 to-primary-glow/10 border border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <Brain className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-foreground">AI besked til dig</h3>
                  <p className="text-sm text-muted-foreground">Personlig støtte denne uge</p>
                </div>
              </div>
              
              <div className="p-3 bg-white rounded-lg">
                <p className="text-sm text-muted-foreground italic">
                  "{AIService.generateWeeklyMessage(currentWeek, userProfile)}"
                </p>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}