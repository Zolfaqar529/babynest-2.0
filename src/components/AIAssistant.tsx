import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAIResponses } from "@/hooks/useAIResponses";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, Send, Loader2, Heart, AlertCircle, CheckCircle } from "lucide-react";

interface AIAssistantProps {
  context: {
    currentWeek: number;
    isPostpartum: boolean;
    symptoms?: string[];
    mood?: number;
    userQuestion?: string;
  };
  onResponse?: (response: string) => void;
}

export default function AIAssistant({ context, onResponse }: AIAssistantProps) {
  const { saveAIResponse } = useAIResponses();
  const { dailyEntries, getTodayEntry } = useSupabaseData();
  const { toast } = useToast();
  const [userInput, setUserInput] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showResponse, setShowResponse] = useState(false);

  const generateAIResponse = async (input: string) => {
    setIsLoading(true);
    setShowResponse(false);

    try {
      // Get user's recent data for more context
      const todayEntry = getTodayEntry();
      const recentEntries = dailyEntries.slice(0, 7); // Last 7 entries
      
      // Enhanced context with user's tracking data
      const enhancedContext = {
        ...context,
        todayData: todayEntry,
        recentTrends: recentEntries.map(entry => ({
          date: entry.date,
          mood: entry.mood,
          energy: entry.energy_level,
          stress: entry.stress_level,
          sleep_quality: entry.sleep_quality,
          symptoms: entry.symptoms
        }))
      };
      
      const systemPrompt = `Du er en venlig og professionel AI-assistent specialiseret i graviditet og postpartum sundhed. 
      Du giver omsigtsfulde råd baseret på medicinsk viden, men understreger altid at brugeren skal konsultere deres læge eller jordemoder for personlig vejledning.
      
      Brugerens kontext:
      - ${context.isPostpartum ? `${context.currentWeek} uger efter fødsel` : `Graviditetsuge ${context.currentWeek}`}
      - Humør i dag: ${todayEntry?.mood ? `${todayEntry.mood}/10` : 'Ikke registreret'}
      - Energi i dag: ${todayEntry?.energy_level ? `${todayEntry.energy_level}/10` : 'Ikke registreret'}
      - Stress i dag: ${todayEntry?.stress_level ? `${todayEntry.stress_level}/10` : 'Ikke registreret'}
      - Søvnkvalitet: ${todayEntry?.sleep_quality ? `${todayEntry.sleep_quality}/10` : 'Ikke registreret'}
      - Kvalme: ${todayEntry?.nausea_level ? `${todayEntry.nausea_level}/10` : 'Ikke registreret'}
      - Symptomer i dag: ${todayEntry?.symptoms?.join(', ') || 'Ingen registreret'}
      
      Giv et venligt, omsigtsfuldt og informativt svar på dansk der tager højde for brugerens aktuelle tilstand.`;

      // Generate empathetic and contextual AI response
      let response = "";
      const userName = "søde"; // Can be personalized later
      const input_lower = input.toLowerCase().trim();

      // Check for greetings - keep it simple and short
      if (input_lower.match(/^(hej|hallo|hi|godmorgen|godaften|god dag)$/)) {
        response = `Hej! 😊 Hvordan har du det i dag?`;

      // More elaborate greeting if they say more
      } else if (input_lower.includes("hej") && input.length > 10) {
        response = `Hej ${userName}! 🌸 Dejligt at høre fra dig. Hvordan går det i ${context.isPostpartum ? `uge ${context.currentWeek} efter fødslen` : `graviditetsuge ${context.currentWeek}`}?`;

      // Pain and discomfort responses - shorter and more direct
      } else if (input_lower.includes("ondt") || input_lower.includes("smerter") || input_lower.includes("gør ondt")) {
        const painArea = input_lower.includes("ryg") ? "rygsmerter" : 
                         input_lower.includes("hoved") ? "hovedpine" :
                         input_lower.includes("mave") ? "mavesmerter" : "smerter";
        
        response = `Det lyder ubehageligt 😔 ${painArea.charAt(0).toUpperCase() + painArea.slice(1)} er ret almindelige ${context.isPostpartum ? 'efter fødslen' : 'under graviditeten'}.

**Prøv:**
- Tag pauser og hvil
- ${painArea.includes("ryg") ? "Støt din lænd" : "Drik vand og få frisk luft"}
- Kontakt jordemoder hvis det bliver værre

💡 Du kan logge det i "Daglig tracking" så du kan følge med.`;

      // Emotional support responses - shorter  
      } else if (input_lower.includes("alene") || input_lower.includes("ked af") || input_lower.includes("trist") || input_lower.includes("bange")) {
        response = `Jeg forstår godt at du har det sådan 💙 ${context.isPostpartum ? 'Tiden efter fødslen' : 'Graviditeten'} kan være følelsesmæssigt udfordrende.

Det er helt normalt at have op- og nedture. Du er ikke alene! 

💕 Overvej at kontakte din jordemoder eller en ven. Du kan også logge dine følelser i "Mit velbefindende".`;

      // Food and nutrition - shorter
      } else if (input_lower.includes("spise") || input_lower.includes("mad") || input_lower.includes("tun") || input_lower.includes("kaffe")) {
        const foodItem = input_lower.includes("tun") ? "tun" :
                         input_lower.includes("kaffe") ? "kaffe" : "mad";
        
        response = `God idé at spørge! 🥗 

${foodItem === "tun" ? "Tun i dåse er ok i begrænsede mængder (1-2 gange om ugen)." :
  foodItem === "kaffe" ? "Kaffe er ok i moderate mængder (max 1-2 kopper om dagen)." :
  "Spis varieret kost med frugt, grønt og protein."}

Ved tvivl spørg din jordemoder! 💡`;

      // Sleep issues - shorter
      } else if (input_lower.includes("sov") || input_lower.includes("søvn") || input_lower.includes("træt")) {
        response = `Dårlig søvn er hårdt! 😴 ${context.isPostpartum ? 'Søvnmangel er almindeligt efter fødslen' : 'Søvnproblemer er normale under graviditet'}.

**Prøv:**
- Fast rutine før sengetid
- ${context.isPostpartum ? 'Sov når baby sover' : 'Brug puder til støtte'}
- Undgå skærme før sove

${todayEntry?.sleep_quality ? `Din søvnkvalitet i dag: ${todayEntry.sleep_quality}/10` : '💡 Log din søvn i appen for at spotte mønstre!'}`;

      // General support - much shorter
      } else {
        response = `${context.isPostpartum ? 'Som nybagt mor' : 'Under graviditeten'} er det vigtigt at lytte til din krop 🌸

${todayEntry?.mood && todayEntry.mood <= 5 ? 
  `Dit humør i dag: ${todayEntry.mood}/10 - det er ok at have svære dage! ` : ''
}

Du gør det godt! Stil gerne flere spørgsmål 💕`;
      }

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Save AI response to database
      try {
        await saveAIResponse(input, response);
        toast({
          title: "Svar gemt",
          description: "Dit AI-svar er gemt i din historik",
        });
      } catch (error) {
        console.error('Error saving AI response:', error);
        // Don't show error to user, just log it
      }
      
      setAiResponse(response);
      setShowResponse(true);
      onResponse?.(response);
      
    } catch (error) {
      setAiResponse("Beklager, jeg kan ikke svare lige nu. Prøv igen senere eller kontakt din sundhedsperson ved presserende spørgsmål.");
      setShowResponse(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = () => {
    if (userInput.trim()) {
      generateAIResponse(userInput);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="space-y-6">
      <Card className="nordic-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-playfair font-medium">AI Rådgiver</h3>
              <p className="text-sm text-muted-foreground font-normal">
                Specialiseret i graviditet og postpartum sundhed
              </p>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <label htmlFor="ai-input" className="text-sm font-medium">
              Hvordan kan jeg hjælpe dig i dag?
            </label>
            <Textarea
              id="ai-input"
              placeholder="F.eks. 'Jeg føler mig træt hele tiden' eller 'Er det normalt at have rygsmerter?'"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyPress={handleKeyPress}
              className="nordic-input min-h-[100px] resize-none"
              disabled={isLoading}
            />
          </div>

          <Button
            onClick={handleSubmit}
            disabled={!userInput.trim() || isLoading}
            className="w-full nordic-button"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Tænker...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Få AI råd
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {showResponse && aiResponse && (
        <Card className="nordic-card bg-gradient-to-br from-primary/5 to-primary-glow/10 border-primary/20 animate-fade-in">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <Heart className="w-5 h-5" />
              Mit råd til dig
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none">
              <div className="whitespace-pre-wrap text-foreground leading-relaxed">
                {aiResponse}
              </div>
            </div>
            <div className="mt-4 p-3 bg-muted/30 rounded-2xl border border-border/40">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <p className="text-xs text-muted-foreground">
                  <strong>Vigtigt:</strong> Dette er generelle råd. Kontakt altid din jordemoder, læge eller sundhedsperson ved bekymringer eller presserende spørgsmål.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}