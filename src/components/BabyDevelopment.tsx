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
              {/* Baby illustration with breathing animation */}
              <div className="relative">
                {/* Glow effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-pink-400/20 via-purple-400/30 to-pink-400/20 rounded-full blur-xl animate-pulse" />
                
                <div className="relative flex justify-center">
                  <img 
                    src={babyImage} 
                    alt="Baby silhouette"
                    className="w-32 h-32 md:w-40 md:h-40 object-contain drop-shadow-2xl animate-[breathe_4s_ease-in-out_infinite] hover:scale-110 transition-transform duration-300"
                  />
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