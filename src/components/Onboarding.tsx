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
    <div className="min-h-screen bg-gradient-to-br from-background to-primary-glow/20 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-xl border-0 bg-gradient-to-br from-card to-secondary/50">
        <CardHeader className="text-center pb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
              <Heart className="w-8 h-8 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
            Velkommen til MammaTracker
          </CardTitle>
          <p className="text-muted-foreground mt-2">
            Lad os sætte appen op til dig og din lille familie
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Progress indicator */}
          <div className="flex items-center justify-center space-x-2 mb-8">
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                className={`w-3 h-3 rounded-full transition-all duration-200 ${
                  step <= currentStep ? "bg-primary" : "bg-muted"
                }`}
              />
            ))}
          </div>

          {/* Step 1: Mother's name */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-2">Hvad hedder du?</h3>
                <p className="text-sm text-muted-foreground">
                  Vi bruger dit navn til at personalisere din oplevelse
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="motherName">Dit navn</Label>
                <Input
                  id="motherName"
                  placeholder="Indtast dit navn"
                  value={data.motherName}
                  onChange={(e) => setData({ ...data, motherName: e.target.value })}
                  className="text-center text-lg"
                />
              </div>
            </div>
          )}

          {/* Step 2: Expected/birth date */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="text-center">
                <Calendar className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Hvornår kommer din baby?</h3>
                <p className="text-sm text-muted-foreground">
                  Eller hvornår blev din baby født?
                </p>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="expectedDate">Forventet fødselsdato</Label>
                  <Input
                    id="expectedDate"
                    type="date"
                    value={data.expectedDate}
                    onChange={(e) => setData({ ...data, expectedDate: e.target.value })}
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isPostpartum"
                    checked={data.isPostpartum}
                    onChange={(e) => setData({ ...data, isPostpartum: e.target.checked })}
                    className="rounded border-primary"
                  />
                  <Label htmlFor="isPostpartum" className="text-sm">
                    Min baby er allerede født
                  </Label>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Baby details */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="text-center">
                <Baby className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Fortæl os om din baby</h3>
                <p className="text-sm text-muted-foreground">
                  Disse oplysninger er valgfrie, men hjælper os med at personalisere din oplevelse
                </p>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="babyName">Babyens navn (valgfrit)</Label>
                  <Input
                    id="babyName"
                    placeholder="Navn eller kælenavn"
                    value={data.babyName}
                    onChange={(e) => setData({ ...data, babyName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="babyGender">Køn (valgfrit)</Label>
                  <Select value={data.babyGender} onValueChange={(value) => setData({ ...data, babyGender: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Vælg køn" />
                    </SelectTrigger>
                    <SelectContent>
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
          <div className="flex justify-between pt-6">
            <Button
              variant="outline"
              onClick={handlePrev}
              disabled={currentStep === 1}
              className="w-24"
            >
              Tilbage
            </Button>
            <Button
              onClick={handleNext}
              disabled={!isStepValid()}
              className="w-32 bg-gradient-to-r from-primary to-primary-glow hover:opacity-90"
            >
              {currentStep === 3 ? "Kom i gang!" : "Næste"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}