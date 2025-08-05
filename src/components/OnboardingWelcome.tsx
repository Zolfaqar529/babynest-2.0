import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Heart, Smile } from "lucide-react";

interface OnboardingWelcomeProps {
  onUserChoice: (choice: 'expecting' | 'hasChild') => void;
  onLoginRequest: () => void;
}

export default function OnboardingWelcome({ onUserChoice, onLoginRequest }: OnboardingWelcomeProps) {
  const [selectedChoice, setSelectedChoice] = useState<'expecting' | 'hasChild' | null>(null);

  const handleChoiceSelect = (choice: 'expecting' | 'hasChild') => {
    setSelectedChoice(choice);
    // Small delay for visual feedback before proceeding
    setTimeout(() => {
      onUserChoice(choice);
    }, 150);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-accent/10 p-4">
      <div className="max-w-sm mx-auto min-h-screen flex flex-col justify-between">
        
        {/* Main Content */}
        <div className="flex-1 flex flex-col justify-center space-y-12">
          
          {/* App Logo and Subtitle */}
          <div className="text-center space-y-4">
            <div className="animate-float">
              <h1 className="text-4xl font-playfair font-bold text-foreground tracking-tight">
                BabyNest<span className="text-primary">+</span>
              </h1>
            </div>
            <p className="text-lg text-muted-foreground font-nunito leading-relaxed">
              Din personlige følgesvend gennem moderrejsen
            </p>
          </div>

          {/* Main Question */}
          <div className="text-center space-y-8">
            <h2 className="text-2xl font-playfair font-medium text-foreground">
              Hvilket udsagn passer bedst?
            </h2>

            {/* Choice Buttons */}
            <div className="space-y-4">
              {/* Primary Choice - Expecting */}
              <Button
                size="lg"
                className={`w-full h-16 text-left justify-start gap-4 text-lg font-medium transition-all duration-300 rounded-2xl bg-gradient-to-r from-primary to-primary-glow hover:scale-105 hover:shadow-warm active:scale-95 ${
                  selectedChoice === 'expecting' ? 'ring-2 ring-primary/50 scale-105' : ''
                }`}
                onClick={() => handleChoiceSelect('expecting')}
              >
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <Smile className="w-5 h-5 text-primary-foreground" />
                </div>
                <span>Jeg venter barn</span>
              </Button>

              {/* Secondary Choice - Has Child */}
              <Button
                variant="outline"
                size="lg" 
                className={`w-full h-16 text-left justify-start gap-4 text-lg font-medium transition-all duration-300 rounded-2xl border-border/40 hover:scale-105 hover:shadow-gentle active:scale-95 ${
                  selectedChoice === 'hasChild' ? 'ring-2 ring-primary/50 scale-105' : ''
                }`}
                onClick={() => handleChoiceSelect('hasChild')}
              >
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Heart className="w-5 h-5 text-foreground" />
                </div>
                <span>Jeg har et barn</span>
              </Button>
            </div>
          </div>

          {/* Login Section */}
          <div className="text-center space-y-3">
            <p className="text-sm text-muted-foreground font-nunito">
              Har du allerede en konto?
            </p>
            <button
              onClick={onLoginRequest}
              className="text-primary font-medium hover:text-primary-glow transition-colors duration-200 underline underline-offset-4"
            >
              Log ind her
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="pb-6">
          <p className="text-center text-xs text-muted-foreground/70 font-nunito leading-relaxed">
            Ved at anvende BabyNest+ godkender du vores{" "}
            <button className="text-primary hover:text-primary-glow transition-colors underline underline-offset-2">
              brugervilkår
            </button>
            {" "}og{" "}
            <button className="text-primary hover:text-primary-glow transition-colors underline underline-offset-2">
              privatlivspolitik
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}