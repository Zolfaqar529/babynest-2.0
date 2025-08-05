import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Calendar, Heart, Baby, User, Camera, ArrowLeft, ArrowRight, Mail, Lock } from "lucide-react";

interface OnboardingData {
  motherName: string;
  expectedDate: string;
  babyName: string;
  babyGender: string;
  isPostpartum: boolean;
  birthDate?: string;
  lastMenstruation?: string;
  babyHeight?: string;
  babyWeight?: string;
  email?: string;
  password?: string;
  newsletter?: boolean;
  dataConsent?: boolean;
}

interface OnboardingProps {
  onComplete: (data: OnboardingData) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [currentFlow, setCurrentFlow] = useState<"initial" | "hasChild" | "expecting">("initial");
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState<OnboardingData>({
    motherName: "",
    expectedDate: "",
    babyName: "",
    babyGender: "",
    isPostpartum: false,
  });

  const handleFlowSelection = (flow: "hasChild" | "expecting") => {
    setCurrentFlow(flow);
    setCurrentStep(1);
    if (flow === "hasChild") {
      setData(prev => ({ ...prev, isPostpartum: true }));
    }
  };

  const handleNext = () => {
    const maxSteps = currentFlow === "hasChild" ? 4 : 2;
    if (currentStep < maxSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      // Auto-calculate expected date if from last menstruation
      if (data.lastMenstruation) {
        const lastMens = new Date(data.lastMenstruation);
        const expectedDate = new Date(lastMens.getTime() + 280 * 24 * 60 * 60 * 1000);
        setData(prev => ({ ...prev, expectedDate: expectedDate.toISOString().split('T')[0] }));
      }
      onComplete(data);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      setCurrentFlow("initial");
    }
  };

  const handleSkipAccount = () => {
    if (data.lastMenstruation) {
      const lastMens = new Date(data.lastMenstruation);
      const expectedDate = new Date(lastMens.getTime() + 280 * 24 * 60 * 60 * 1000);
      setData(prev => ({ ...prev, expectedDate: expectedDate.toISOString().split('T')[0] }));
    }
    onComplete(data);
  };

  const isStepValid = () => {
    if (currentFlow === "hasChild") {
      switch (currentStep) {
        case 1: return !!data.birthDate;
        case 2: return true; // Expected date is optional
        case 3: return true; // Baby details are optional
        case 4: return !data.email || (data.email && data.password && data.dataConsent);
        default: return false;
      }
    } else if (currentFlow === "expecting") {
      switch (currentStep) {
        case 1: return !!data.lastMenstruation || !!data.expectedDate;
        case 2: return !data.email || (data.email && data.password && data.dataConsent);
        default: return false;
      }
    }
    return false;
  };

  const getProgress = () => {
    const maxSteps = currentFlow === "hasChild" ? 4 : 2;
    return (currentStep / maxSteps) * 100;
  };

  // Initial screen
  if (currentFlow === "initial") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-orange-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-xl border-0 bg-white/90 backdrop-blur-sm rounded-3xl">
          <CardHeader className="text-center pb-8 pt-12">
            <div className="flex justify-center mb-8">
              <div className="w-24 h-24 bg-gradient-to-br from-rose-400 to-pink-500 rounded-full flex items-center justify-center shadow-lg">
                <Heart className="w-12 h-12 text-white" />
              </div>
            </div>
            <CardTitle className="text-4xl font-playfair font-medium text-slate-800 mb-4">
              BabyNest+
            </CardTitle>
            <p className="text-slate-600 text-lg leading-relaxed px-4">
              Din personlige følgesvend gennem moderrejsen
            </p>
          </CardHeader>

          <CardContent className="space-y-6 px-8 pb-12">
            <div className="space-y-4">
              <Button
                onClick={() => handleFlowSelection("expecting")}
                className="w-full py-6 rounded-2xl bg-gradient-to-r from-rose-400 to-pink-500 hover:from-rose-500 hover:to-pink-600 text-white text-lg font-medium shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
              >
                <Baby className="w-6 h-6 mr-3" />
                Jeg venter barn
              </Button>
              
              <Button
                onClick={() => handleFlowSelection("hasChild")}
                variant="outline"
                className="w-full py-6 rounded-2xl border-2 border-rose-200 text-rose-600 text-lg font-medium hover:bg-rose-50 hover:border-rose-300 transition-all duration-300 hover:scale-[1.02]"
              >
                <Heart className="w-6 h-6 mr-3" />
                Jeg har et barn
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-orange-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-xl border-0 bg-white/90 backdrop-blur-sm rounded-3xl">
        <CardHeader className="text-center pb-6">
          <div className="flex items-center justify-between mb-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={handlePrev}
              className="p-2 rounded-full hover:bg-rose-100"
            >
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </Button>
            <div className="text-sm font-medium text-slate-500">
              Trin {currentStep}/{currentFlow === "hasChild" ? 4 : 2}
            </div>
            <div className="w-9 h-9" /> {/* Spacer */}
          </div>
          
          <Progress value={getProgress()} className="h-2 mb-6" />
          
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-rose-400 to-pink-500 rounded-full flex items-center justify-center shadow-lg">
              <Heart className="w-8 h-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl font-playfair font-medium text-slate-800">
            BabyNest+
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-8 px-8 pb-8">
          {/* Flow: Jeg har et barn */}
          {currentFlow === "hasChild" && (
            <>
              {/* Step 1: Barnets fødselsdato */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div className="text-center">
                    <h3 className="text-xl font-playfair font-medium mb-3 text-slate-800">
                      Angiv dit barns fødselsdato
                    </h3>
                    <p className="text-slate-600 text-sm">
                      Dette hjælper os med at følge dit barns udvikling
                    </p>
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="birthDate" className="text-slate-700 font-medium">Fødselsdato</Label>
                    <Input
                      id="birthDate"
                      type="date"
                      value={data.birthDate || ""}
                      onChange={(e) => setData({ ...data, birthDate: e.target.value })}
                      className="rounded-2xl border-rose-200 bg-rose-50/50 focus:border-rose-400 focus:ring-rose-300"
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Beregnet termin */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div className="text-center">
                    <h3 className="text-xl font-playfair font-medium mb-3 text-slate-800">
                      Beregnet termin
                    </h3>
                    <p className="text-slate-600 text-sm">
                      Den beregnede termin bruges til at give mere præcis indsigt i barnets mentale udvikling.
                    </p>
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="expectedDateBorn" className="text-slate-700 font-medium">Forventet termin (valgfri)</Label>
                    <Input
                      id="expectedDateBorn"
                      type="date"
                      value={data.expectedDate}
                      onChange={(e) => setData({ ...data, expectedDate: e.target.value })}
                      className="rounded-2xl border-rose-200 bg-rose-50/50 focus:border-rose-400 focus:ring-rose-300"
                    />
                  </div>
                </div>
              )}

              {/* Step 3: Barnets oplysninger */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <div className="text-center">
                    <h3 className="text-xl font-playfair font-medium mb-3 text-slate-800">
                      Barnets oplysninger
                    </h3>
                    <p className="text-slate-600 text-sm">
                      Disse oplysninger hjælper med at personalisere din oplevelse
                    </p>
                  </div>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <Label className="text-slate-700 font-medium">Navn</Label>
                        <Input
                          placeholder="Navn"
                          value={data.babyName}
                          onChange={(e) => setData({ ...data, babyName: e.target.value })}
                          className="rounded-2xl border-rose-200 bg-rose-50/50 focus:border-rose-400 focus:ring-rose-300"
                        />
                      </div>
                      <div className="space-y-3">
                        <Label className="text-slate-700 font-medium">Køn</Label>
                        <RadioGroup 
                          value={data.babyGender} 
                          onValueChange={(value) => setData({ ...data, babyGender: value })}
                          className="flex gap-4"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="pige" id="pige" />
                            <Label htmlFor="pige" className="text-sm">Pige</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="dreng" id="dreng" />
                            <Label htmlFor="dreng" className="text-sm">Dreng</Label>
                          </div>
                        </RadioGroup>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <Label className="text-slate-700 font-medium">Fødselshøjde (cm)</Label>
                        <Input
                          type="number"
                          placeholder="cm"
                          value={data.babyHeight || ""}
                          onChange={(e) => setData({ ...data, babyHeight: e.target.value })}
                          className="rounded-2xl border-rose-200 bg-rose-50/50 focus:border-rose-400 focus:ring-rose-300"
                        />
                      </div>
                      <div className="space-y-3">
                        <Label className="text-slate-700 font-medium">Fødselsvægt (g)</Label>
                        <Input
                          type="number"
                          placeholder="gram"
                          value={data.babyWeight || ""}
                          onChange={(e) => setData({ ...data, babyWeight: e.target.value })}
                          className="rounded-2xl border-rose-200 bg-rose-50/50 focus:border-rose-400 focus:ring-rose-300"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label className="text-slate-700 font-medium">Billede (valgfrit)</Label>
                      <div className="border-2 border-dashed border-rose-200 rounded-2xl p-8 text-center bg-rose-50/50">
                        <Camera className="w-8 h-8 text-rose-400 mx-auto mb-2" />
                        <p className="text-sm text-slate-600">Upload billede af din baby</p>
                        <Button variant="link" className="text-rose-500 text-sm mt-2">
                          Angiv senere
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4: Kontooprettelse */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <div className="text-center">
                    <h3 className="text-xl font-playfair font-medium mb-3 text-slate-800">
                      Opret din konto
                    </h3>
                    <p className="text-slate-600 text-sm">
                      Gem dine data sikkert og få adgang overalt
                    </p>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <Label className="text-slate-700 font-medium">E-mail</Label>
                      <Input
                        type="email"
                        placeholder="din@email.dk"
                        value={data.email || ""}
                        onChange={(e) => setData({ ...data, email: e.target.value })}
                        className="rounded-2xl border-rose-200 bg-rose-50/50 focus:border-rose-400 focus:ring-rose-300"
                      />
                    </div>
                    <div className="space-y-3">
                      <Label className="text-slate-700 font-medium">Adgangskode</Label>
                      <Input
                        type="password"
                        placeholder="••••••••"
                        value={data.password || ""}
                        onChange={(e) => setData({ ...data, password: e.target.value })}
                        className="rounded-2xl border-rose-200 bg-rose-50/50 focus:border-rose-400 focus:ring-rose-300"
                      />
                    </div>
                    
                    <div className="space-y-4 pt-4">
                      <div className="flex items-start space-x-3">
                        <Checkbox 
                          id="dataConsent"
                          checked={data.dataConsent || false}
                          onCheckedChange={(checked) => setData({ ...data, dataConsent: checked as boolean })}
                        />
                        <Label htmlFor="dataConsent" className="text-sm text-slate-600 leading-relaxed">
                          Jeg accepterer vilkårene for databehandling
                        </Label>
                      </div>
                      <div className="flex items-start space-x-3">
                        <Checkbox 
                          id="newsletter"
                          checked={data.newsletter || false}
                          onCheckedChange={(checked) => setData({ ...data, newsletter: checked as boolean })}
                        />
                        <Label htmlFor="newsletter" className="text-sm text-slate-600 leading-relaxed">
                          Jeg ønsker at modtage nyhedsbrev med tips og råd
                        </Label>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Flow: Jeg venter barn */}
          {currentFlow === "expecting" && (
            <>
              {/* Step 1: Beregn termin */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div className="text-center">
                    <h3 className="text-xl font-playfair font-medium mb-3 text-slate-800">
                      Beregn din termin
                    </h3>
                    <p className="text-slate-600 text-sm">
                      Vi beregner automatisk din forventede fødselsdato
                    </p>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <Label className="text-slate-700 font-medium">Dato for sidste menstruation</Label>
                      <Input
                        type="date"
                        value={data.lastMenstruation || ""}
                        onChange={(e) => setData({ ...data, lastMenstruation: e.target.value })}
                        className="rounded-2xl border-rose-200 bg-rose-50/50 focus:border-rose-400 focus:ring-rose-300"
                      />
                    </div>
                    
                    <div className="text-center">
                      <p className="text-slate-500 text-sm">eller</p>
                    </div>
                    
                    <div className="space-y-3">
                      <Button 
                        variant="link" 
                        className="text-rose-500 text-sm w-full"
                        onClick={() => {
                          const today = new Date();
                          today.setDate(today.getDate() + 280);
                          setData({ ...data, expectedDate: today.toISOString().split('T')[0], lastMenstruation: "" });
                        }}
                      >
                        Ved du allerede hvornår du har termin?
                      </Button>
                      {data.expectedDate && !data.lastMenstruation && (
                        <div className="space-y-3">
                          <Label className="text-slate-700 font-medium">Forventet fødselsdato</Label>
                          <Input
                            type="date"
                            value={data.expectedDate}
                            onChange={(e) => setData({ ...data, expectedDate: e.target.value })}
                            className="rounded-2xl border-rose-200 bg-rose-50/50 focus:border-rose-400 focus:ring-rose-300"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Kontooprettelse */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div className="text-center">
                    <h3 className="text-xl font-playfair font-medium mb-3 text-slate-800">
                      Opret din konto
                    </h3>
                    <p className="text-slate-600 text-sm">
                      Gem dine data sikkert og få adgang overalt
                    </p>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <Label className="text-slate-700 font-medium">E-mail</Label>
                      <Input
                        type="email"
                        placeholder="din@email.dk"
                        value={data.email || ""}
                        onChange={(e) => setData({ ...data, email: e.target.value })}
                        className="rounded-2xl border-rose-200 bg-rose-50/50 focus:border-rose-400 focus:ring-rose-300"
                      />
                    </div>
                    <div className="space-y-3">
                      <Label className="text-slate-700 font-medium">Adgangskode</Label>
                      <Input
                        type="password"
                        placeholder="••••••••"
                        value={data.password || ""}
                        onChange={(e) => setData({ ...data, password: e.target.value })}
                        className="rounded-2xl border-rose-200 bg-rose-50/50 focus:border-rose-400 focus:ring-rose-300"
                      />
                    </div>
                    
                    <div className="space-y-4 pt-4">
                      <div className="flex items-start space-x-3">
                        <Checkbox 
                          id="dataConsentExpecting"
                          checked={data.dataConsent || false}
                          onCheckedChange={(checked) => setData({ ...data, dataConsent: checked as boolean })}
                        />
                        <Label htmlFor="dataConsentExpecting" className="text-sm text-slate-600 leading-relaxed">
                          Jeg accepterer vilkårene for databehandling
                        </Label>
                      </div>
                      <div className="flex items-start space-x-3">
                        <Checkbox 
                          id="newsletterExpecting"
                          checked={data.newsletter || false}
                          onCheckedChange={(checked) => setData({ ...data, newsletter: checked as boolean })}
                        />
                        <Label htmlFor="newsletterExpecting" className="text-sm text-slate-600 leading-relaxed">
                          Jeg ønsker at modtage nyhedsbrev med tips og råd
                        </Label>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Navigation buttons */}
          <div className="flex justify-between gap-4 pt-6">
            <Button
              variant="outline"
              onClick={handlePrev}
              className="px-6 py-3 rounded-2xl border-rose-200 text-rose-600 hover:bg-rose-50"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Tilbage
            </Button>
            
            <div className="flex gap-3">
              {((currentFlow === "hasChild" && currentStep === 4) || (currentFlow === "expecting" && currentStep === 2)) && (
                <Button
                  variant="ghost"
                  onClick={handleSkipAccount}
                  className="px-6 py-3 rounded-2xl text-slate-600 hover:bg-slate-100"
                >
                  Fortsæt uden konto
                </Button>
              )}
              
              <Button
                onClick={handleNext}
                disabled={!isStepValid()}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-400 to-pink-500 hover:from-rose-500 hover:to-pink-600 text-white shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {((currentFlow === "hasChild" && currentStep === 4) || (currentFlow === "expecting" && currentStep === 2)) ? "Kom i gang!" : "Næste"}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}