import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Camera, User, Calendar, Baby, Settings, RotateCcw, AlertTriangle, LogOut } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useSupabaseData } from "@/hooks/useSupabaseData";
import { useToast } from "@/hooks/use-toast";

interface UserProfile {
  motherName: string;
  expectedDate: string;
  babyName: string;
  babyGender: string;
  isPostpartum: boolean;
  profileImage?: string;
  language?: string;
}

interface ProfileProps {
  userProfile: UserProfile;
  onBack: () => void;
  onProfileUpdate: (profile: UserProfile) => void;
}

export default function Profile({ userProfile, onBack, onProfileUpdate }: ProfileProps) {
  const [formData, setFormData] = useState<UserProfile>(userProfile);
  const [profileImage, setProfileImage] = useState<string>(userProfile.profileImage || "");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { signOut } = useAuth();
  const { updateProfile } = useSupabaseData();
  const { toast } = useToast();

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setProfileImage(result);
        setFormData({ ...formData, profileImage: result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    try {
      // Update the profile in the database
      await updateProfile({
        user_name: formData.motherName,
        profile_image_url: profileImage || null,
      });
      
      // Call the parent callback
      onProfileUpdate({ ...formData, profileImage });
      
      toast({
        title: "Gemt!",
        description: "Dine profilændringer er gemt!",
      });
    } catch (error) {
      console.error('Error saving profile:', error);
      toast({
        title: "Fejl",
        description: "Der opstod en fejl ved gemning af profilen",
        variant: "destructive"
      });
    }
  };

  const handleResetData = () => {
    localStorage.removeItem("mammatracker_profile");
    localStorage.removeItem("mammatracker_history");
    localStorage.removeItem("beenest_wellbeing");
    // Redirect to onboarding by clearing profile
    onProfileUpdate({
      motherName: "",
      expectedDate: "",
      babyName: "",
      babyGender: "",
      isPostpartum: false
    });
  };

  const triggerImageUpload = () => {
    fileInputRef.current?.click();
  };

  const handleLogout = async () => {
    try {
      await signOut();
      // Clear local caches
      localStorage.removeItem('babynest_user_data');
      window.location.reload();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-primary-glow/10 p-4 pb-28">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={onBack} className="p-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-lg font-bold">Min profil</h1>
            <p className="text-sm text-muted-foreground">Administrer dine personlige oplysninger</p>
          </div>
        </div>

        {/* Profile Image */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Camera className="w-5 h-5 mr-2 text-primary" />
              Profilbillede
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center space-y-4">
            <div className="relative">
              <Avatar className="w-24 h-24">
                <AvatarImage src={profileImage} alt="Profilbillede" />
                <AvatarFallback className="bg-primary/10 text-2xl">
                  {formData.motherName ? formData.motherName.charAt(0).toUpperCase() : <User className="w-8 h-8" />}
                </AvatarFallback>
              </Avatar>
              <Button
                variant="outline"
                size="sm"
                className="absolute -bottom-2 -right-2 rounded-full p-2"
                onClick={triggerImageUpload}
              >
                <Camera className="w-4 h-4" />
              </Button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <p className="text-sm text-muted-foreground text-center">
              Klik på kameraet for at uploade et nyt billede
            </p>
          </CardContent>
        </Card>

        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="w-5 h-5 mr-2 text-primary" />
              Personlige oplysninger
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="motherName">Dit navn</Label>
              <Input
                id="motherName"
                value={formData.motherName}
                onChange={(e) => setFormData({ ...formData, motherName: e.target.value })}
                placeholder="Indtast dit navn"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="expectedDate">
                {formData.isPostpartum ? "Fødselsdato" : "Forventet terminsdato"}
              </Label>
              <Input
                id="expectedDate"
                type="date"
                value={formData.expectedDate}
                onChange={(e) => setFormData({ ...formData, expectedDate: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="babyName">Babyens navn</Label>
              <Input
                id="babyName"
                value={formData.babyName}
                onChange={(e) => setFormData({ ...formData, babyName: e.target.value })}
                placeholder="Indtast babyens navn (valgfrit)"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="babyGender">Babyens køn</Label>
              <Select
                value={formData.babyGender}
                onValueChange={(value) => setFormData({ ...formData, babyGender: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Vælg køn" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dreng">Dreng 👶</SelectItem>
                  <SelectItem value="pige">Pige 👧</SelectItem>
                  <SelectItem value="unknown">Ved ikke endnu 🤷‍♀️</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* App Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="w-5 h-5 mr-2 text-primary" />
              App-indstillinger
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="language">Sprog</Label>
              <Select
                value={formData.language || "da"}
                onValueChange={(value) => setFormData({ ...formData, language: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="da">Dansk 🇩🇰</SelectItem>
                  <SelectItem value="en">English 🇬🇧</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Separator />
            
            <Button 
              onClick={handleLogout}
              variant="outline" 
              className="w-full text-muted-foreground hover:text-foreground"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Log ud
            </Button>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card className="border-destructive/20">
          <CardHeader>
            <CardTitle className="flex items-center text-destructive">
              <AlertTriangle className="w-5 h-5 mr-2" />
              Farezone
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Nulstil alle data
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Er du sikker?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Dette vil slette alle dine data permanent, inklusiv profil, tracking-historik og velbefindende-registreringer. 
                    Denne handling kan ikke fortrydes.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuller</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleResetData}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Ja, slet alt
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>

        {/* Save Button */}
        <Button 
          onClick={handleSave}
          className="w-full bg-gradient-to-r from-primary to-primary-glow text-white py-6 text-lg font-semibold"
          size="lg"
        >
          Gem ændringer ✨
        </Button>
      </div>
    </div>
  );
}