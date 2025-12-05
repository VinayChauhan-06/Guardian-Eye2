import { useState } from "react";
import { useGuardian } from "@/lib/guardian-context";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ShieldCheck, Lock, Smartphone } from "lucide-react";

export default function LoginPage() {
  const { login } = useGuardian();
  const [isLoading, setIsLoading] = useState(false);
  
  // Parent State
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  
  // Authority State
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("1234");

  const handleParentLogin = async () => {
    if (!otpSent) {
      setOtpSent(true);
      // Mock OTP send
      return;
    }
    setIsLoading(true);
    await login("parent", { phone });
    setIsLoading(false);
  };

  const handleAuthorityLogin = async () => {
    setIsLoading(true);
    await login("authority", { username, password });
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=2070')] bg-cover bg-center opacity-5" />
      <div className="absolute h-full w-full bg-gradient-to-br from-blue-500/10 to-purple-500/10 pointer-events-none" />

      <div className="w-full max-w-md p-4 z-10">
        <div className="text-center mb-8 space-y-2">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-primary shadow-xl shadow-primary/30 mb-4">
            <ShieldCheck className="h-8 w-8 text-white" />
          </div>
          <h1 className="font-tech text-4xl font-bold text-slate-900 tracking-tight">GuardiansEye</h1>
          <p className="text-slate-500">Advanced Child Detection & Safety System</p>
        </div>

        <Card className="glass border-0 shadow-2xl backdrop-blur-xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-xl text-center">Welcome Back</CardTitle>
            <CardDescription className="text-center">Please select your role to continue</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <Tabs defaultValue="parent" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6 h-12 bg-slate-100/80 p-1">
                <TabsTrigger value="parent" className="data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm h-full rounded-md transition-all">Parent</TabsTrigger>
                <TabsTrigger value="authority" className="data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm h-full rounded-md transition-all">Authority</TabsTrigger>
              </TabsList>

              <TabsContent value="parent" className="space-y-4 mt-0">
                {!otpSent ? (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="phone">Mobile Number</Label>
                      <div className="relative">
                        <Smartphone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input 
                          id="phone" 
                          placeholder="98765 43210" 
                          className="pl-9 h-11 bg-white/50 border-slate-200 focus:border-primary focus:ring-primary/20"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                        />
                      </div>
                    </div>
                    <Button onClick={handleParentLogin} className="w-full h-11 text-base font-medium shadow-lg shadow-primary/20" size="lg">
                      Send OTP
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                    <div className="space-y-2">
                      <Label htmlFor="otp">Enter OTP</Label>
                      <Input 
                        id="otp" 
                        placeholder="1 2 3 4" 
                        className="h-11 text-center text-lg tracking-widest bg-white/50 border-slate-200"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                      />
                      <p className="text-xs text-center text-muted-foreground">Mock OTP: Enter anything</p>
                    </div>
                    <Button onClick={handleParentLogin} disabled={isLoading} className="w-full h-11 shadow-lg shadow-primary/20">
                      {isLoading ? "Verifying..." : "Verify & Login"}
                    </Button>
                    <Button variant="ghost" onClick={() => setOtpSent(false)} className="w-full text-xs">
                      Change Number
                    </Button>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="authority" className="space-y-4 mt-0">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <div className="relative">
                    <ShieldCheck className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="username" 
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="pl-9 h-11 bg-white/50 border-slate-200"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="password" 
                      type="password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-9 h-11 bg-white/50 border-slate-200"
                    />
                  </div>
                </div>
                <Button onClick={handleAuthorityLogin} disabled={isLoading} className="w-full h-11 shadow-lg shadow-primary/20">
                  {isLoading ? "Authenticating..." : "Access Dashboard"}
                </Button>
                <div className="p-3 bg-blue-50 rounded-md border border-blue-100">
                  <p className="text-xs text-blue-600 text-center">
                    <strong>Demo Credentials:</strong> admin / 1234
                  </p>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        
        <p className="text-center text-xs text-slate-400 mt-8">
          &copy; 2025 GuardiansEye Safety Systems. Hackathon Prototype.
        </p>
      </div>
    </div>
  );
}
