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
    <div className="relative">
      {/* Week info at bottom */}
      <div className="absolute bottom-4 left-4 z-10">
        <div className="bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-gentle">
          <span className="text-sm font-semibold text-warm-text">
            {userProfile.isPostpartum ? `Uge ${currentWeek}` : `Dag ${Math.max(0, currentWeek * 7)}`}
          </span>
        </div>
      </div>

      {/* Open button */}
      <div className="absolute bottom-4 right-4 z-10">
        <button className="bg-white/90 backdrop-blur-sm rounded-full px-6 py-2 shadow-gentle hover:bg-white transition-colors duration-200 flex items-center gap-2">
          <span className="text-sm font-medium text-warm-text">Åbn</span>
          <svg className="w-4 h-4 text-warm-text" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
        
      {/* Main fruit illustration */}
      {!userProfile.isPostpartum && babySize && (
        <div className="relative pt-4 pb-20 px-8">
          {/* Central fruit image */}
          <div className="flex justify-center items-center min-h-[280px]">
            {getFruitImage() ? (
              <div className="relative">
                {/* Enhanced breathing glow */}
                <div className="absolute inset-0 bg-gradient-to-r from-warm-glow/30 to-warm-accent/40 rounded-full blur-2xl animate-baby-breathe" />
                <img 
                  src={getFruitImage()} 
                  alt={babySize}
                  className="relative w-48 h-48 md:w-56 md:h-56 object-contain drop-shadow-2xl animate-baby-breathe hover:scale-105 transition-transform duration-500"
                  style={{ filter: 'drop-shadow(0 10px 30px rgba(0,0,0,0.2))' }}
                />
              </div>
            ) : (
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-warm-glow/30 to-warm-accent/40 rounded-full blur-xl animate-pulse" />
                <Apple className="relative w-48 h-48 md:w-56 md:h-56 text-warm-accent drop-shadow-2xl animate-baby-breathe hover:scale-105 transition-transform duration-300" />
              </div>
            )}
          </div>
        </div>
      )}

      {userProfile.babyName && (
        <div className="absolute top-16 left-4 right-16">
          <p className="text-mobile-sm text-warm-text/80 font-medium">
            {userProfile.isPostpartum ? 
              `${userProfile.babyName} er nu ${currentWeek} uger gammel! 🍼` : 
              `Se ${userProfile.babyName}s udvikling`
            }
          </p>
        </div>
      )}
    </div>
  );
}