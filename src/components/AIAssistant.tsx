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

      // Simulate AI response with context-aware logic
      let response = "";

      if (input.toLowerCase().includes("bekymret") || input.toLowerCase().includes("ondt") || input.toLowerCase().includes("smerter")) {
        response = `💛 Jeg forstår din bekymring. ${context.isPostpartum ? 'I tiden efter fødslen' : 'Under graviditeten'} er det normalt at opleve forskellige forandringer i kroppen.

${context.isPostpartum ? 
  `I uge ${context.currentWeek} efter fødslen er det almindeligt at opleve hormonelle forandringer, træthed og fysisk genopretning. ` :
  `I uge ${context.currentWeek} er din baby i fuld udvikling, og din krop tilpasser sig løbende.`
}

**Mine anbefalinger:**
- Hold øje med dine symptomer og noter ændringer
- Sørg for at få nok hvile og næring
- Kontakt din jordemoder eller læge hvis du er bekymret

Husk: Du kender din krop bedst. Hvis noget føles forkert, så kontakt altid din sundhedsperson.

Er der noget specifikt du gerne vil vide mere om? 🤗`;
      } else if (input.toLowerCase().includes("normal") || input.toLowerCase().includes("almindelig")) {
        response = `✨ Det er en helt naturlig bekymring! ${context.isPostpartum ? 'Efter fødslen' : 'Under graviditeten'} er kroppen i en fantastisk, men også udfordrende periode.

${context.isPostpartum ?
  `Uge ${context.currentWeek} efter fødslen: Din krop helper stadig efter den utrolige præstation at bringe dit barn til verden. Hormonelle forandringer, søvnmangel og fysisk genopretning er helt normale.` :
  `Graviditetsuge ${context.currentWeek}: Din baby vokser og udvikler sig, og din krop arbejder utroligt hårdt for at støtte denne proces.`
}

**Hvad er normalt i denne periode:**
- Træthed og energisvingninger
- Følelsesmæssige op- og nedture
- Fysiske forandringer og ubehag
- Bekymringer og tanker om fremtiden

Du gør det fantastisk! 💕 Tag det dag for dag og vær mild ved dig selv.`;
      } else if (input.toLowerCase().includes("baby") || input.toLowerCase().includes("udvikling")) {
        response = `👶 Hvor spændende! ${context.isPostpartum ? `Dit barn er nu ${context.currentWeek} uger gammel` : `I uge ${context.currentWeek} sker der så meget spændende`}!

${context.isPostpartum ? 
  `**Babyens udvikling nu:**
- Begynder at genkende ansigter og stemmer
- Udvikler dag-nat rytme gradvist
- Vokser hurtigt og lærer dagligt

**Din rolle som mor:**
- Bonding og tilknytning fortsætter
- Din intuition som mor styrkes
- Kropslig og følelsesmæssig genopretning` :
  `**Din babys udvikling:**
- Organer og systemer udvikler sig hurtigt
- Bevægelser bliver mere koordinerede
- Sanser begynder at fungere
- Forberedelse til livet uden for livmoderen

**Det kan du gøre:**
- Spis nærende mad og tag dine vitaminer
- Tal og syng til din baby
- Få masser af hvile`
}

Hver dag er et lille mirakel i denne utrolige rejse! ✨`;
      } else {
        response = `🌸 Tak for dit spørgsmål! ${context.isPostpartum ? 'Som nybagt mor' : 'Som gravid'} er det vigtigt at lytte til din krop og dine følelser.

I ${context.isPostpartum ? `uge ${context.currentWeek} efter fødslen` : `graviditetsuge ${context.currentWeek}`} er du midt i en utrolig periode af forandring og vækst.

**Mine generelle råd:**
- Prioritér hvile og god næring
- Hør på din krops signaler
- Søg støtte når du har brug for det
- Vær tålmodig med dig selv

**Husk:**
- Hver graviditet og postpartum-periode er unik
- Det er okay at have både gode og svære dage
- Du er stærkere end du tror

Hvis du har specifikke bekymringer, så kontakt altid din jordemoder eller læge. De kender dig og din situation bedst.

Jeg er her for at støtte dig! 💕`;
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