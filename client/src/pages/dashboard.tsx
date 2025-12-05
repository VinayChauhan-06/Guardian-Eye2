import { useGuardian } from "@/lib/guardian-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  ScanFace, 
  AlertTriangle, 
  Camera, 
  ArrowRight,
  Activity,
  Clock
} from "lucide-react";
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { useEffect } from "react";
import generatedCCTV from "@assets/generated_images/futuristic_cctv_control_room.png";
import generatedMall from "@assets/generated_images/crowded_mall_blurred_background.png";
import generatedChild from "@assets/generated_images/child_safety_3d_illustration.png";

export default function Dashboard() {
  const { children, alerts, stats } = useGuardian();
  const [emblaRef] = useEmblaCarousel({ loop: true }, [Autoplay({ delay: 5000 })]);

  const slides = [
    { 
      img: generatedCCTV, 
      title: "Real-Time Surveillance", 
      desc: "Monitoring 1 active camera feeds with AI analysis." 
    },
    { 
      img: generatedMall, 
      title: "Crowd Density Analysis", 
      desc: "Optimized for high-traffic public spaces and events." 
    },
    { 
      img: generatedChild, 
      title: "Child Safety First", 
      desc: "Immediate alerts for registered missing children." 
    },
  ];

  return (
    <div className="p-6 space-y-8 pb-20">
      {/* Hero Carousel */}
      <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/20 relative h-[400px] group">
        <div className="embla overflow-hidden h-full" ref={emblaRef}>
          <div className="embla__container h-full flex">
            {slides.map((slide, index) => (
              <div className="embla__slide flex-[0_0_100%] min-w-0 relative h-full" key={index}>
                <img 
                  src={slide.img} 
                  alt={slide.title} 
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-[10s] ease-in-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
                <div className="absolute bottom-0 left-0 p-8 max-w-2xl">
                  <Badge className="mb-4 bg-primary/20 text-primary border-primary/30 hover:bg-primary/30 backdrop-blur-md">System Active</Badge>
                  <h2 className="text-4xl font-tech font-bold text-white mb-2 drop-shadow-lg">{slide.title}</h2>
                  <p className="text-slate-200 text-lg drop-shadow-md">{slide.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard 
          title="Active Cameras" 
          value="01" 
          icon={Camera} 
          color="text-blue-500" 
          sub="Operating normally"
        />
        <KpiCard 
          title="Total Scans" 
          value={stats.scans.toLocaleString()} 
          icon={ScanFace} 
          color="text-purple-500" 
          sub="+124/min"
          animate
        />
        <KpiCard 
          title="Registered Children" 
          value={children.length.toString().padStart(2, '0')} 
          icon={Users} 
          color="text-green-500" 
          sub="Active profiles"
        />
        <KpiCard 
          title="Alerts Triggered" 
          value={alerts.length.toString().padStart(2, '0')} 
          icon={AlertTriangle} 
          color="text-red-500" 
          sub="Requires attention"
        />
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-none shadow-xl bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Live Activity Feed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {alerts.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No recent alerts. System monitoring...
                </div>
              )}
              {alerts.slice(0, 5).map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100 hover:bg-slate-100 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center ${alert.type === 'match' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
                      {alert.type === 'match' ? <ScanFace className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
                    </div>
                    <div>
                      <h4 className="font-medium text-slate-900">{alert.childName}</h4>
                      <p className="text-xs text-slate-500">Camera: {alert.camera} • Confidence: {alert.confidence}%</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-medium text-slate-400">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                    <div className="text-xs font-bold text-primary mt-1">VIEW</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-xl bg-primary text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute bottom-0 left-0 -mb-10 -ml-10 h-40 w-40 rounded-full bg-blue-400/20 blur-3xl" />
          
          <CardHeader>
            <CardTitle className="text-white">System Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 relative z-10">
            <div className="flex items-center justify-between">
              <span className="text-blue-100">Server Load</span>
              <span className="font-mono font-bold">12%</span>
            </div>
            <div className="h-2 bg-blue-900/30 rounded-full overflow-hidden">
              <div className="h-full bg-white/80 w-[12%] rounded-full" />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-blue-100">Face API Model</span>
              <span className="font-mono font-bold text-green-300">LOADED</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-blue-100">Memory Usage</span>
              <span className="font-mono font-bold">248MB</span>
            </div>

            <div className="pt-6">
               <Button variant="secondary" className="w-full bg-white text-primary hover:bg-blue-50 font-bold">
                  Run System Diagnostics
               </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function KpiCard({ title, value, icon: Icon, color, sub, animate }: any) {
  return (
    <Card className="border-none shadow-lg hover:shadow-xl transition-all duration-300 bg-white/80 backdrop-blur-sm group">
      <CardContent className="p-6">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
            <h3 className="text-3xl font-tech font-bold text-slate-900 group-hover:scale-105 transition-transform origin-left">
              {value}
            </h3>
          </div>
          <div className={`p-3 rounded-xl bg-slate-50 ${color} group-hover:bg-slate-100 transition-colors`}>
            <Icon className={`h-6 w-6 ${animate ? 'animate-pulse' : ''}`} />
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
          {sub && <span className="font-medium text-slate-500">{sub}</span>}
        </p>
      </CardContent>
    </Card>
  );
}
