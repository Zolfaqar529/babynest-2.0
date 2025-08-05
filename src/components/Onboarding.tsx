import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Heart, Baby } from "lucide-react";

interface OnboardingData {
  motherName: string;
  expectedDate: string;
  babyName: string;
  babyGender: string;
  isPostpartum: boolean;
}

interface OnboardingProps {
  onComplete: (data: OnboardingData) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState<OnboardingData>({
    motherName: "",
    expectedDate: "",
    babyName: "",
    babyGender: "",
    isPostpartum: false,
  });

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete(data);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return data.motherName.trim() !== "";
      case 2:
        return data.expectedDate !== "";
      case 3:
        return true; // Baby details are optional
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-warm-beige/10 to-warm-sand/20 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-warm border-0 bg-gradient-to-br from-card to-warm-beige/30 rounded-3xl">
        <CardHeader className="text-center pb-8">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-gradient-to-br from-primary to-primary-glow rounded-full flex items-center justify-center shadow-soft">
              <Heart className="w-10 h-10 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-3xl font-playfair font-medium bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
            Velkommen til BabyNest+
          </CardTitle>
          <p className="text-warm-text/70 mt-3 text-mobile-base font-medium">
            Lad os sætte appen op til dig og din lille familie
          </p>
        </CardHeader>

        <CardContent className="space-y-8 px-8">
          {/* Progress indicator */}
          <div className="flex items-center justify-center space-x-3 mb-8">
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  step <= currentStep 
                    ? "bg-gradient-to-r from-primary to-primary-glow shadow-gentle" 
                    : "bg-warm-sand/50"
                }`}
              />
            ))}
          </div>

          {/* Step 1: Mother's name */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-xl font-playfair font-medium mb-3 text-warm-text">Hvad hedder du?</h3>
                <p className="text-mobile-sm text-warm-text/60">
                  Vi bruger dit navn til at personalisere din oplevelse
                </p>
              </div>
              <div className="space-y-3">
                <Label htmlFor="motherName" className="text-warm-text font-medium">Dit navn</Label>
                <Input
                  id="motherName"
                  placeholder="Indtast dit navn"
                  value={data.motherName}
                  onChange={(e) => setData({ ...data, motherName: e.target.value })}
                  className="text-center text-lg rounded-2xl border-warm-sand/40 bg-warm-beige/20 focus:border-primary/60 focus:ring-primary/20"
                />
              </div>
            </div>
          )}

          {/* Step 2: Expected/birth date */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-primary-glow/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-playfair font-medium mb-3 text-warm-text">Hvornår kommer din baby?</h3>
                <p className="text-mobile-sm text-warm-text/60">
                  Eller hvornår blev din baby født?
                </p>
              </div>
              <div className="space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="expectedDate" className="text-warm-text font-medium">Forventet fødselsdato</Label>
                  <Input
                    id="expectedDate"
                    type="date"
                    value={data.expectedDate}
                    onChange={(e) => setData({ ...data, expectedDate: e.target.value })}
                    className="rounded-2xl border-warm-sand/40 bg-warm-beige/20 focus:border-primary/60 focus:ring-primary/20"
                  />
                </div>
                <div className="flex items-center space-x-3 p-4 bg-warm-beige/20 rounded-2xl">
                  <input
                    type="checkbox"
                    id="isPostpartum"
                    checked={data.isPostpartum}
                    onChange={(e) => setData({ ...data, isPostpartum: e.target.checked })}
                    className="rounded border-primary/40 text-primary focus:ring-primary/20"
                  />
                  <Label htmlFor="isPostpartum" className="text-mobile-sm text-warm-text">
                    Min baby er allerede født
                  </Label>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Baby details */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-primary-glow/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Baby className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-playfair font-medium mb-3 text-warm-text">Fortæl os om din baby</h3>
                <p className="text-mobile-sm text-warm-text/60">
                  Disse oplysninger er valgfrie, men hjælper os med at personalisere din oplevelse
                </p>
              </div>
              <div className="space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="babyName" className="text-warm-text font-medium">Babyens navn (valgfrit)</Label>
                  <Input
                    id="babyName"
                    placeholder="Navn eller kælenavn"
                    value={data.babyName}
                    onChange={(e) => setData({ ...data, babyName: e.target.value })}
                    className="rounded-2xl border-warm-sand/40 bg-warm-beige/20 focus:border-primary/60 focus:ring-primary/20"
                  />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="babyGender" className="text-warm-text font-medium">Køn (valgfrit)</Label>
                  <Select value={data.babyGender} onValueChange={(value) => setData({ ...data, babyGender: value })}>
                    <SelectTrigger className="rounded-2xl border-warm-sand/40 bg-warm-beige/20 focus:border-primary/60 focus:ring-primary/20">
                      <SelectValue placeholder="Vælg køn" />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-warm-sand/40">
                      <SelectItem value="dreng">Dreng</SelectItem>
                      <SelectItem value="pige">Pige</SelectItem>
                      <SelectItem value="ukendt">Ved ikke endnu</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {/* Navigation buttons */}
          <div className="flex justify-between pt-8">
            <Button
              variant="outline"
              onClick={handlePrev}
              disabled={currentStep === 1}
              className="px-8 py-3 rounded-2xl border-warm-sand/40 text-warm-text hover:bg-warm-beige/30"
            >
              Tilbage
            </Button>
            <Button
              onClick={handleNext}
              disabled={!isStepValid()}
              className="px-8 py-3 rounded-2xl bg-gradient-to-r from-primary to-primary-glow hover:shadow-warm hover:scale-105 transition-all duration-300"
            >
              {currentStep === 3 ? "Kom i gang!" : "Næste"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}