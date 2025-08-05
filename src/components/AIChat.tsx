import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  MessageCircle, 
  Send, 
  ArrowLeft,
  Bot,
  User,
  Heart,
  Baby,
  Lightbulb
} from "lucide-react";

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

interface AIChatProps {
  onBack: () => void;
  userProfile: {
    motherName: string;
    expectedDate: string;
    babyName: string;
    isPostpartum: boolean;
  };
}

export default function AIChat({ onBack, userProfile }: AIChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: `Hej ${userProfile.motherName}! 👋 Jeg er din personlige AI-rådgiver. Jeg kan hjælpe dig med spørgsmål om graviditet, symptomer, babys udvikling og meget mere. Hvad kan jeg hjælpe dig med i dag?`,
      isUser: false,
      timestamp: new Date()
    }
  ]);
  
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const quickQuestions = [
    "Er det normalt at have ondt i lænden?",
    "Hvad kan jeg gøre ved kvalme?",
    "Hvordan udvikler min baby sig denne uge?",
    "Hvilke øvelser er sikre for mig?",
    "Hvornår skal jeg kontakte min jordemoder?",
    "Hvad skal jeg spise for at holde mig sund?"
  ];

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: text,
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText("");
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse = generateAIResponse(text);
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: aiResponse,
        isUser: false,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const generateAIResponse = (question: string): string => {
    const responses = {
      "ryg": "Rygsmerter er meget almindelige under graviditet, især i andet og tredje trimester. Det skyldes ofte ændringer i din kropsbalance og løsnede ledbånd. Her er nogle tips: 💡\n\n• Undgå at løfte tunge ting\n• Brug støttende sko\n• Sov med en pude mellem benene\n• Prøv graviditetsyoga\n• Overvej en graviditetsmadrass\n\nKontakt din jordemoder hvis smerten bliver meget kraftig eller ledsages af andre symptomer.",
      
      "kvalme": "Morgenkvalme rammer op til 80% af gravide! Her er nogle naturlige måder at lindre det på: 🌿\n\n• Spis små, hyppige måltider\n• Undgå stærke dufte\n• Prøv ingefær (te eller kapsler)\n• Spis noget tørt som knækbrød før du står op\n• Drik masser af vand i små slurke\n• Få frisk luft\n\nKontakt din jordemoder hvis du ikke kan holde mad eller væske nede i over 24 timer.",
      
      "udvikling": userProfile.isPostpartum ? 
        "Din baby udvikler sig fantastisk! I de første måneder sker der meget: 👶\n\n• Første smil (omkring 6-8 uger)\n• Øjenkontakt og følger ansigter\n• Begynder at holde hovedet oppe\n• Reagerer på lyde og stemmer\n• Udvikler søvnmønstre\n\nHusk at hver baby udvikler sig i sit eget tempo. Fortsæt med tummy time og masser af kærlighed!" :
        "Din baby vokser hurtigt nu! Hver uge bringer nye udviklingsmilepæle: 🌱\n\n• Organer bliver mere modne\n• Hjernens udvikling accelererer\n• Bevægelser bliver mere koordinerede\n• Sanser udvikles (hørelse, syn)\n• Vægt og størrelse øges støt\n\nDin baby kan høre din stemme og reagerer på lys og lyde udefra. Tal gerne til din mave!",
      
      "motion": "Motion under graviditet er fantastisk for både dig og baby! 💪\n\n✅ Sikre aktiviteter:\n• Gåture\n• Svømning\n• Graviditetsyoga\n• Let styrketræning\n• Stationær cykling\n\n❌ Undgå:\n• Kontaktsporten\n• Aktiviteter med faldrisiko\n• Dykning\n• Hot yoga\n• Højintens interval\n\nLyt altid til din krop og stop hvis du føler dig svimmel eller får smerter.",
      
      "jordemoder": "Kontakt din jordemoder eller læge hvis du oplever: 🚨\n\n• Kraftige blødninger\n• Kraftige mavesmerter\n• Vedvarende hovedpine\n• Synsforstyrrelser\n• Kraftig hævelse af hænder/ansigt\n• Feber over 38°C\n• Manglende fosterbevægelser\n• Vedvarend kvalme/opkast\n\nHusk: Det er altid bedre at ringe én gang for meget end én gang for lidt!",
      
      "kost": "God ernæring er vigtig for dig og baby! 🥗\n\n✅ Fokuser på:\n• Folsyre-rige fødevarer (grøntsager, bælgfrugter)\n• Kalk (mælkeprodukter, mandler)\n• Jern (kød, spinat, bønner)\n• Omega-3 (fisk, nødder)\n• Masser af vand\n\n❌ Undgå:\n• Rå fisk/kød\n• Bløde oste\n• Alkohol\n• For meget koffein\n• Høj-kviksølv fisk\n\nEn afbalanceret kost med variation er nøglen!"
    };

    const lowerQuestion = question.toLowerCase();
    
    if (lowerQuestion.includes("ryg") || lowerQuestion.includes("lænd")) return responses.ryg;
    if (lowerQuestion.includes("kvalme") || lowerQuestion.includes("morgenkvalme")) return responses.kvalme;
    if (lowerQuestion.includes("udvikl") || lowerQuestion.includes("baby")) return responses.udvikling;
    if (lowerQuestion.includes("motion") || lowerQuestion.includes("øvelse") || lowerQuestion.includes("træn")) return responses.motion;
    if (lowerQuestion.includes("jordemoder") || lowerQuestion.includes("læge") || lowerQuestion.includes("kontakt")) return responses.jordemoder;
    if (lowerQuestion.includes("spis") || lowerQuestion.includes("mad") || lowerQuestion.includes("kost")) return responses.kost;
    
    return `Tak for dit spørgsmål! Baseret på dine oplysninger kan jeg give dig nogle generelle råd: 💭\n\nDet er altid en god idé at tale med din jordemoder eller læge om specifikke bekymringer. De kender dit forløb bedst.\n\nPrøv at omformulere dit spørgsmål, eller vælg et af de hurtige spørgsmål nedenfor for mere specifik hjælp.`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-primary-glow/10 p-4 pb-28">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-6">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Tilbage
          </Button>
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-r from-primary to-primary-glow rounded-full flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">AI Rådgiver</h1>
              <p className="text-muted-foreground">Din personlige graviditetsassistent</p>
            </div>
          </div>
        </div>

        {/* Quick questions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Lightbulb className="w-5 h-5 mr-2 text-warning" />
              Populære spørgsmål
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {quickQuestions.map((question, index) => (
                <Badge
                  key={index}
                  variant="outline"
                  className="cursor-pointer p-3 text-left hover:bg-primary hover:text-primary-foreground transition-all justify-start"
                  onClick={() => handleSendMessage(question)}
                >
                  {question}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Chat messages */}
        <Card className="min-h-[400px]">
          <CardContent className="p-6">
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-start space-x-3 ${
                    message.isUser ? "justify-end" : "justify-start"
                  }`}
                >
                  {!message.isUser && (
                    <div className="w-8 h-8 bg-gradient-to-r from-primary to-primary-glow rounded-full flex items-center justify-center flex-shrink-0">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                  )}
                  
                  <div
                    className={`max-w-md p-4 rounded-lg ${
                      message.isUser
                        ? "bg-primary text-primary-foreground ml-12"
                        : "bg-muted mr-12"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{message.text}</p>
                    <p className="text-xs opacity-70 mt-2">
                      {message.timestamp.toLocaleTimeString("da-DK", { 
                        hour: "2-digit", 
                        minute: "2-digit" 
                      })}
                    </p>
                  </div>
                  
                  {message.isUser && (
                    <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-secondary-foreground" />
                    </div>
                  )}
                </div>
              ))}
              
              {isTyping && (
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-primary to-primary-glow rounded-full flex items-center justify-center">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-muted p-4 rounded-lg">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-100" />
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-200" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Input */}
        <Card>
          <CardContent className="p-4">
            <div className="flex space-x-2">
              <Input
                placeholder="Stil et spørgsmål om graviditet, symptomer eller baby..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage(inputText)}
                className="flex-1"
              />
              <Button 
                onClick={() => handleSendMessage(inputText)}
                disabled={!inputText.trim() || isTyping}
                className="bg-gradient-to-r from-primary to-primary-glow"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}