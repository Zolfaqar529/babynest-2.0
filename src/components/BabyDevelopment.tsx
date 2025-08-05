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

        {/* Clean Size Comparison - inspired by reference image */}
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

              {/* Simple baby illustration placeholder */}
              <div className="flex justify-center">
                <div className="w-32 h-32 bg-gradient-to-br from-primary/20 to-primary/5 rounded-full flex items-center justify-center">
                  <Baby className="w-16 h-16 text-primary/60" />
                </div>
              </div>

              {weekData && !userProfile.isPostpartum && (
                <div className="space-y-4">
                  <div className="space-y-3">
                    <h4 className="text-xl font-semibold">{weekData.title}</h4>
                    <p className="text-muted-foreground leading-relaxed">
                      {weekData.description}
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
