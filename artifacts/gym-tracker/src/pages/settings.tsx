import { Layout } from "@/components/layout";
import { useUserPreferences } from "@/hooks/use-user-preferences";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useUser, useClerk } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { LogOut, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function SettingsPage() {
  const { weightUnit, setWeightUnit } = useUserPreferences();
  const { user } = useUser();
  const { signOut } = useClerk();

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your account and preferences.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={user?.imageUrl} />
                <AvatarFallback className="bg-primary/10 text-primary text-xl">
                  {user?.firstName?.charAt(0) || <User />}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="font-bold text-lg">{user?.fullName || "Lifter"}</div>
                <div className="text-muted-foreground">{user?.primaryEmailAddress?.emailAddress}</div>
              </div>
            </div>
            
            <Button variant="destructive" className="w-full sm:w-auto self-start gap-2" onClick={() => signOut()}>
              <LogOut className="h-4 w-4" /> Sign Out
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Preferences</CardTitle>
            <CardDescription>App-wide settings for tracking your lifts.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label className="text-base font-semibold mb-3 block">Weight Unit</Label>
                <RadioGroup 
                  value={weightUnit} 
                  onValueChange={(val: 'kg' | 'lbs') => setWeightUnit(val)}
                  className="flex flex-col space-y-2"
                >
                  <div className="flex items-center space-x-2 border rounded-md p-3 hover:bg-muted/50 cursor-pointer">
                    <RadioGroupItem value="kg" id="kg" />
                    <Label htmlFor="kg" className="flex-1 cursor-pointer font-medium">Kilograms (kg)</Label>
                  </div>
                  <div className="flex items-center space-x-2 border rounded-md p-3 hover:bg-muted/50 cursor-pointer">
                    <RadioGroupItem value="lbs" id="lbs" />
                    <Label htmlFor="lbs" className="flex-1 cursor-pointer font-medium">Pounds (lbs)</Label>
                  </div>
                </RadioGroup>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
