import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Apple } from "lucide-react";

// Import fruit images
import seedImage from "@/assets/fruits/seed.png";
import blueberryImage from "@/assets/fruits/blueberry.png";
import limeImage from "@/assets/fruits/lime.png";
import avocadoImage from "@/assets/fruits/avocado.png";
import bananaImage from "@/assets/fruits/banana.png";

// Import baby week illustrations
import baby12 from "@/assets/baby-week/12.png";
import baby16 from "@/assets/baby-week/16.png";
import baby20 from "@/assets/baby-week/20.png";
import baby24 from "@/assets/baby-week/24.png";
import baby28 from "@/assets/baby-week/28.png";
import baby32 from "@/assets/baby-week/32.png";
import baby36 from "@/assets/baby-week/36.png";
import baby40 from "@/assets/baby-week/40.png";

interface WeeklyBabyDisplayProps {
  userProfile: {
    motherName: string;
    expectedDate: string;
    babyName: string;
    babyGender: string;
    isPostpartum: boolean;
  };
  currentWeek: number;
  daysLeft: number;
  babySize: string;
}

// Map fruit names to images
const fruitImages: Record<string, string> = {
  frø: seedImage,
  blåbær: blueberryImage,
  lime: limeImage,
  avocado: avocadoImage,
  banan: bananaImage,
};

// Map weeks to baby illustrations
const babyWeekImages: Record<number, string> = {
  12: baby12,
  16: baby16,
  20: baby20,
  24: baby24,
  28: baby28,
  32: baby32,
  36: baby36,
  40: baby40,
};

export default function WeeklyBabyDisplay({ 
  userProfile, 
  currentWeek, 
  daysLeft, 
  babySize 
}: WeeklyBabyDisplayProps) {
  const [weekData, setWeekData] = useState<any>(null);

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

  const getFruitImage = () => {
    return fruitImages[babySize] || null;
  };

  const getBabyImage = () => {
    return babyWeekImages[currentWeek] || null;
  };

  const shouldShowBabyIllustration = () => {
    return currentWeek >= 12 && babyWeekImages[currentWeek];
  };

  return (
    <Card className="bg-gradient-to-r from-primary/10 to-primary-glow/20 border-0 shadow-lg overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{getWeekTitle()}</span>
          <Badge variant="secondary" className="text-lg px-3 py-1">
            {userProfile.isPostpartum ? "Efter fødsel" : `${daysLeft} dage tilbage`}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <Progress value={getProgressPercentage()} className="h-3" />
          
          {!userProfile.isPostpartum && babySize && (
            <div className="relative">
              {/* Glow background effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-pink-400/20 via-purple-400/30 to-pink-400/20 rounded-2xl blur-xl animate-pulse" />
              
              <div className="relative flex flex-col items-center space-y-4 p-6 bg-card/50 backdrop-blur-sm rounded-2xl border border-white/10">
                {/* Baby or fruit image with animations */}
                {shouldShowBabyIllustration() ? (
                  <div className="relative">
                    {/* Additional glow behind baby image */}
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/30 to-primary-glow/40 rounded-full blur-lg animate-pulse" />
                    <img 
                      src={getBabyImage()} 
                      alt={`Baby uge ${currentWeek}`}
                      className="relative w-24 h-24 md:w-32 md:h-32 object-contain drop-shadow-2xl animate-baby-breathe hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                ) : getFruitImage() ? (
                  <div className="relative">
                    {/* Additional glow behind fruit image */}
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/30 to-primary-glow/40 rounded-full blur-lg animate-pulse" />
                    <img 
                      src={getFruitImage()} 
                      alt={babySize}
                      className="relative w-24 h-24 md:w-32 md:h-32 object-contain drop-shadow-2xl animate-baby-breathe hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                ) : (
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/30 to-primary-glow/40 rounded-full blur-lg animate-pulse" />
                    <Apple className="relative w-24 h-24 md:w-32 md:h-32 text-primary drop-shadow-2xl animate-baby-breathe hover:scale-110 transition-transform duration-300" />
                  </div>
                )}
                
                <div className="text-center space-y-2">
                  {shouldShowBabyIllustration() ? (
                    <p className="text-lg font-medium text-primary">
                      Se din babys udvikling denne uge! 👶
                    </p>
                  ) : (
                    <>
                      <p className="font-medium text-muted-foreground">Din baby er nu på størrelse med</p>
                      <p className="text-3xl md:text-4xl font-bold text-primary bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
                        {babySize}
                      </p>
                    </>
                  )}
                </div>

                {/* Development description */}
                {weekData && (
                  <div className="text-center space-y-2 max-w-md">
                    <h3 className="font-semibold text-lg">{weekData.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {weekData.description}
                    </p>
                    {weekData.keyDevelopments && (
                      <div className="pt-2">
                        <p className="text-xs font-medium text-primary mb-1">Nøgleudviklinger:</p>
                        <div className="flex flex-wrap gap-1 justify-center">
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
              </div>
            </div>
          )}

          {userProfile.babyName && (
            <p className="text-center text-lg font-medium">
              {userProfile.isPostpartum ? 
                `${userProfile.babyName} er nu ${currentWeek} uger gammel! 🍼` : 
                `${userProfile.babyName} udvikler sig flot! 💕`
              }
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}