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

// Import new baby illustrations
import babyWeek12 from "@/assets/baby-illustrations/week-12.png";
import babyWeek16 from "@/assets/baby-illustrations/week-16.png";
import babyWeek20 from "@/assets/baby-illustrations/week-20.png";
import babyWeek24 from "@/assets/baby-illustrations/week-24.png";
import babyWeek28 from "@/assets/baby-illustrations/week-28.png";
import babyWeek32 from "@/assets/baby-illustrations/week-32.png";
import babyWeek36 from "@/assets/baby-illustrations/week-36.png";
import babyWeek40 from "@/assets/baby-illustrations/week-40.png";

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

// Map weeks to new baby illustrations
const babyWeekIllustrations: Record<number, string> = {
  12: babyWeek12,
  16: babyWeek16,
  20: babyWeek20,
  24: babyWeek24,
  28: babyWeek28,
  32: babyWeek32,
  36: babyWeek36,
  40: babyWeek40,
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

  const getBabyIllustration = () => {
    return babyWeekIllustrations[currentWeek] || null;
  };

  const shouldShowBabyIllustration = () => {
    return currentWeek >= 12 && babyWeekIllustrations[currentWeek];
  };

  return (
    <div className="nordic-card bg-gradient-to-br from-primary/5 to-primary-glow/15 border-primary/20 overflow-hidden">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-mobile-lg font-playfair font-medium">{getWeekTitle()}</h2>
          <div className="px-3 py-1 rounded-full bg-primary/15 border border-primary/30">
            <span className="text-mobile-sm font-medium text-primary">
              {userProfile.isPostpartum ? "Efter fødsel" : `${daysLeft} dage tilbage`}
            </span>
          </div>
        </div>
        
        <Progress value={getProgressPercentage()} className="h-2 rounded-full" />
        
        {!userProfile.isPostpartum && babySize && (
          <div className="relative">
            {/* Glow background effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-primary-glow/20 to-primary/10 rounded-3xl blur-2xl animate-soft-glow" />
            
            <div className="relative flex flex-col items-center space-y-6 p-8 bg-card/40 backdrop-blur-sm rounded-3xl border border-primary/10">
              {/* Baby or fruit illustration with enhanced animations */}
              {shouldShowBabyIllustration() ? (
                <div className="relative">
                  {/* Enhanced breathing glow */}
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-primary-glow/30 rounded-full blur-xl animate-baby-breathe" />
                  <img 
                    src={getBabyIllustration()} 
                    alt={`Baby udvikling uge ${currentWeek}`}
                    className="relative w-44 h-44 md:w-56 md:h-56 object-contain drop-shadow-2xl animate-baby-breathe hover:scale-105 transition-transform duration-500 max-w-[90%] max-h-[90%]"
                    style={{ filter: 'drop-shadow(0 0 20px rgba(var(--primary), 0.3))' }}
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
                  <p className="text-mobile-lg font-medium text-primary">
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
                  <h3 className="font-semibold text-mobile-lg">{weekData.title}</h3>
                  <p className="text-mobile-sm text-muted-foreground leading-relaxed">
                    {weekData.description}
                  </p>
                  {weekData.keyDevelopments && (
                    <div className="pt-2">
                      <p className="text-mobile-sm font-medium text-primary mb-1">Nøgleudviklinger:</p>
                      <div className="flex flex-wrap gap-1 justify-center">
                        {weekData.keyDevelopments.map((development: string, index: number) => (
                          <Badge key={index} variant="outline" className="text-mobile-sm">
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
          <p className="text-center text-mobile-lg font-medium">
            {userProfile.isPostpartum ? 
              `${userProfile.babyName} er nu ${currentWeek} uger gammel! 🍼` : 
              `${userProfile.babyName} udvikler sig flot! 💕`
            }
          </p>
        )}
      </div>
    </div>
  );
}