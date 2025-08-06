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

      // Check for greetings
      if (input_lower.match(/^(hej|hallo|hi|godmorgen|godaften|god dag)/)) {
        response = `Hej ${userName}! 🌸 Dejligt at høre fra dig. Jeg er her for at hjælpe og støtte dig ${context.isPostpartum ? `i tiden efter fødslen` : `gennem din graviditet`}. 

${context.isPostpartum ? 
  `Hvordan har du det i dag i uge ${context.currentWeek} efter fødslen?` :
  `Hvordan går det i graviditetsuge ${context.currentWeek}?`
}

Fortæl mig gerne hvordan du har det, eller stil et spørgsmål - jeg er her for dig! 💕`;

      // Pain and discomfort responses
      } else if (input_lower.includes("ondt") || input_lower.includes("smerter") || input_lower.includes("gør ondt")) {
        const painArea = input_lower.includes("ryg") ? "rygsmerter" : 
                         input_lower.includes("hoved") ? "hovedpine" :
                         input_lower.includes("mave") ? "mavesmerter" : "smerter";
        
        response = `Det lyder ubehageligt, ${userName} 😔 ${painArea.charAt(0).toUpperCase() + painArea.slice(1)} ${context.isPostpartum ? 'efter fødslen' : 'under graviditeten'} er ret almindelige.

**Mine forslag:**
- Tag pauser og hvil når du kan
- ${painArea.includes("ryg") ? "Støt din lænd og undgå tungt løft" : "Sørg for at drikke vand og få frisk luft"}
- Kontakt din jordemoder hvis det bliver værre

💡 **Tip:** Du kan logge dine symptomer under "Daglig tracking" så du kan følge med over tid og vise det til din sundhedsperson.`;

      // Emotional support responses  
      } else if (input_lower.includes("alene") || input_lower.includes("ked af") || input_lower.includes("trist") || input_lower.includes("bange")) {
        response = `Jeg forstår godt at du har det sådan, ${userName} 💙 ${context.isPostpartum ? 'Tiden efter fødslen' : 'Graviditeten'} kan være følelsesmæssigt udfordrende, og det er helt normalt at have både op- og nedture.

**Husk på:**
- Dine følelser er gyldige og naturlige
- Du er ikke alene - mange oplever det samme
- Det er okay at søge hjælp og støtte
- Din krop og sind gennemgår store forandringer

💕 **Støtte:** Overvej at kontakte din jordemoder, en ven eller familie. Du kan også logge dine følelser i appen under "Mit velbefindende" for at holde øje med mønstre.`;

      // Food and nutrition  
      } else if (input_lower.includes("spise") || input_lower.includes("mad") || input_lower.includes("tun") || input_lower.includes("kaffe")) {
        const foodItem = input_lower.includes("tun") ? "tun" :
                         input_lower.includes("kaffe") ? "kaffe" :
                         input_lower.includes("ost") ? "ost" : "den mad";
        
        response = `Det er rigtig godt at du tænker over din kost, ${userName}! 🥗 ${context.isPostpartum ? 'Efter fødslen' : 'Under graviditeten'} er god ernæring super vigtig.

**Om ${foodItem}:**
${foodItem === "tun" ? "Tun i dåse/glas kan spises i begrænsede mængder (max 1-2 gange om ugen). Vælg tun i vand frem for olie." :
  foodItem === "kaffe" ? "Kaffe er okay i moderate mængder (max 1-2 kopper om dagen). Husk at drikke masser af vand også." :
  "Sørg for varieret kost med frugt, grønt, fuldkorn og protein."}

💡 **Råd:** Ved tvivl om specifikke fødevarer, så spørg din jordemoder. De har de seneste retningslinjer!`;

      // Sleep issues
      } else if (input_lower.includes("sov") || input_lower.includes("søvn") || input_lower.includes("træt") || input_lower.includes("sovede")) {
        response = `Åh nej, dårlig søvn er så hårdt! 😴 ${context.isPostpartum ? 'Søvnmangel er en af de største udfordringer efter fødslen' : 'Søvnproblemer er meget almindelige under graviditet'}.

**Forslag til bedre søvn:**
- Fast rutine før sengetid
- Undgå skærme 1 time før sove
- ${context.isPostpartum ? 'Sov når baby sover - også midt på dagen' : 'Brug puder til støtte under maven'}
- Lav aktivitet om dagen kan hjælpe

${todayEntry?.sleep_quality ? `Jeg kan se du har vurderet din søvnkvalitet til ${todayEntry.sleep_quality}/10 i dag.` : '💡 **Tip:** Log din søvn i "Daglig tracking" for at spotte mønstre og finde ud af hvad der hjælper.'}`;

      // General support and catch-all
      } else {
        response = `Tak for at du deler det med mig, ${userName} 🌸 ${context.isPostpartum ? 'Som nybagt mor' : 'Under graviditeten'} er det vigtigt at lytte til din krop og dine følelser.

${context.isPostpartum ? 
  `I uge ${context.currentWeek} efter fødslen er det normalt at opleve mange forskellige ting - både fysisk og følelsesmæssigt.` :
  `I graviditetsuge ${context.currentWeek} sker der så meget spændende med din baby, men din krop arbejder også hårdt.`
}

${todayEntry?.mood && todayEntry.mood <= 5 ? 
  `Jeg kan se at dit humør er ${todayEntry.mood}/10 i dag - det er okay at have svære dage. ` : ''
}

**Husk altid:**
- Du gør det fantastisk, selvom det ikke altid føles sådan
- Det er okay at have både gode og dårlige dage  
- Søg hjælp når du har brug for det
- Din sundhed og velbefindende er vigtig

💕 Jeg er her for at støtte dig! Stil gerne flere spørgsmål eller fortæl mig hvordan du har det.`;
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