import { useState, useRef } from "react";
import { useGuardian } from "@/lib/guardian-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Upload, CheckCircle2, AlertCircle, ShieldCheck, Send, BellRing } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AddChild() {
  const { addChild } = useGuardian();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    clothesDesc: "",
    parentPhone: "",
  });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      analyzeImage(url);
    }
  };

  const analyzeImage = async (url: string) => {
    setIsAnalyzing(true);
    setFaceDetected(false);
    
    // Mock Face Detection Delay
    setTimeout(() => {
      setIsAnalyzing(false);
      setFaceDetected(true); // Simulate success for prototype
      toast({
        title: "Face Detected",
        description: "Facial features extracted successfully.",
        className: "bg-green-50 border-green-200 text-green-800"
      });
    }, 1500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!faceDetected) {
      toast({
        variant: "destructive",
        title: "No Face Detected",
        description: "Please upload a clear photo of the child's face."
      });
      return;
    }
    
    addChild({
      ...formData,
      photoUrl: previewUrl || "",
    });
    
    setIsSubmitted(true);
    
    // Reset form after 5 seconds or keep it "submitted" state
    setTimeout(() => {
       setFormData({ name: "", age: "", clothesDesc: "", parentPhone: "" });
       setPreviewUrl(null);
       setFaceDetected(false);
       setIsSubmitted(false);
    }, 5000);
  };

  if (isSubmitted) {
    return (
      <div className="max-w-md mx-auto p-6 md:py-20 text-center">
        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-green-100 animate-in fade-in zoom-in duration-500">
           <div className="h-20 w-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <BellRing className="h-10 w-10 text-green-600 animate-pulse" />
           </div>
           <h2 className="text-2xl font-bold text-slate-900 mb-2">Alert Broadcast Sent!</h2>
           <p className="text-slate-600 mb-6">
             Details for <span className="font-bold">{formData.name}</span> have been instantly sent to 5 nearby Security Guards and the Central Command Center.
           </p>
           
           <div className="bg-slate-50 rounded-lg p-4 text-left mb-6 border border-slate-100">
              <div className="flex items-center gap-3 mb-2">
                 <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                 <span className="text-xs font-bold text-slate-500 uppercase">Live Status</span>
              </div>
              <ul className="space-y-2 text-sm text-slate-700">
                 <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    Guard Stations Notified
                 </li>
                 <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    AI Cameras Activated
                 </li>
                 <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    History Scan Initiated
                 </li>
              </ul>
           </div>

           <Button onClick={() => setIsSubmitted(false)} variant="outline" className="w-full">
             Submit Another Report
           </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 md:py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Report Missing Child</h1>
        <p className="text-slate-500">Upload details and a clear photo to initiate AI search immediately.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="md:col-span-2 border-none shadow-xl">
          <CardHeader>
            <CardTitle>Child Details</CardTitle>
            <CardDescription>Provide accurate information for better identification.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Child's Full Name</Label>
                  <Input 
                    id="name" 
                    placeholder="e.g. Rohan Sharma" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="age">Age</Label>
                  <Input 
                    id="age" 
                    placeholder="e.g. 8" 
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({...formData, age: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="clothes">Clothes Description</Label>
                <Textarea 
                  id="clothes" 
                  placeholder="e.g. Blue Spiderman t-shirt, black denim shorts, white sneakers" 
                  className="min-h-[100px]"
                  value={formData.clothesDesc}
                  onChange={(e) => setFormData({...formData, clothesDesc: e.target.value})}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="parentPhone">Parent Contact Number</Label>
                <Input 
                  id="parentPhone" 
                  placeholder="Emergency contact number" 
                  type="tel"
                  value={formData.parentPhone}
                  onChange={(e) => setFormData({...formData, parentPhone: e.target.value})}
                  required
                />
              </div>

              <Button 
                type="submit" 
                size="lg" 
                className="w-full bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25 flex items-center gap-2"
                disabled={!faceDetected}
              >
                <Send className="h-4 w-4" />
                {faceDetected ? "Notify Guards & Start Search" : "Upload Photo First"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-dashed border-2 border-slate-200 shadow-none bg-slate-50/50">
            <CardContent className="pt-6 flex flex-col items-center justify-center min-h-[300px] text-center">
              {previewUrl ? (
                <div className="relative w-full h-full flex flex-col items-center">
                  <div className="relative w-48 h-48 rounded-full overflow-hidden border-4 border-white shadow-lg mb-4">
                     <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                     {isAnalyzing && (
                       <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                         <div className="h-8 w-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
                       </div>
                     )}
                  </div>
                  
                  {isAnalyzing ? (
                    <p className="text-sm text-blue-600 font-medium animate-pulse">Scanning facial features...</p>
                  ) : faceDetected ? (
                    <div className="flex items-center gap-2 text-green-600 bg-green-50 px-3 py-1 rounded-full border border-green-100">
                      <CheckCircle2 className="h-4 w-4" />
                      <span className="text-sm font-bold">Face Encoding Ready</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-red-500">
                      <AlertCircle className="h-4 w-4" />
                      <span className="text-sm">Detection Failed</span>
                    </div>
                  )}
                  
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="mt-4 text-muted-foreground hover:text-destructive"
                    onClick={() => {
                      setPreviewUrl(null);
                      setFaceDetected(false);
                    }}
                  >
                    Remove & Try Again
                  </Button>
                </div>
              ) : (
                <>
                  <div className="h-16 w-16 rounded-full bg-blue-50 flex items-center justify-center mb-4 text-blue-500">
                    <Upload className="h-8 w-8" />
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-1">Upload Child's Photo</h3>
                  <p className="text-sm text-slate-500 mb-4 px-4">Use a clear, front-facing photo without sunglasses or masks.</p>
                  <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                    Select Photo
                  </Button>
                </>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleFileChange}
              />
            </CardContent>
          </Card>

          <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
             <h4 className="font-semibold text-blue-900 text-sm mb-2 flex items-center gap-2">
               <ShieldCheck className="h-4 w-4" />
               Privacy Assurance
             </h4>
             <p className="text-xs text-blue-700 leading-relaxed">
               Data is stored temporarily in secure memory for the duration of the search. Biometric data is deleted automatically once the child is found or after 24 hours.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}
