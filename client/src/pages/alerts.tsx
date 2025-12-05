import { useGuardian } from "@/lib/guardian-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Bell, Search, Filter, Rewind, Radio } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function AlertsPage() {
  const { alerts, children } = useGuardian();

  const getChildPhoto = (childId: string) => {
    const child = children.find(c => c.id === childId);
    return child ? child.photoUrl : null;
  };

  const getAlertBadge = (type: string) => {
    switch (type) {
      case 'match':
        return (
          <Badge variant="default" className="bg-red-100 text-red-700 hover:bg-red-200 shadow-none border-red-200">
            LIVE MATCH
          </Badge>
        );
      case 'history':
        return (
          <Badge variant="secondary" className="bg-purple-100 text-purple-700 hover:bg-purple-200 shadow-none border-purple-200 flex items-center gap-1 w-fit">
            <Rewind className="h-3 w-3" />
            HISTORY MATCH
          </Badge>
        );
      case 'report':
        return (
          <Badge variant="secondary" className="bg-blue-100 text-blue-700 hover:bg-blue-200 shadow-none border-blue-200 flex items-center gap-1 w-fit">
            <Radio className="h-3 w-3" />
            PARENT REPORT
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary" className="bg-orange-100 text-orange-700 hover:bg-orange-200 shadow-none border-orange-200">
            {type.toUpperCase()}
          </Badge>
        );
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Bell className="h-6 w-6 text-red-500" />
            Security Alerts
          </h1>
          <p className="text-slate-500">Real-time logs of all detection events.</p>
        </div>
        <div className="flex gap-2">
          <div className="relative w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search child name..." className="pl-9 bg-white" />
          </div>
          <Button variant="outline">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button variant="destructive">Clear All</Button>
        </div>
      </div>

      <Card className="border-none shadow-lg overflow-hidden">
        <CardHeader className="bg-white border-b">
          <CardTitle className="text-sm uppercase tracking-wide text-muted-foreground">Live Event Log</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Event Type</TableHead>
                <TableHead>Child Name</TableHead>
                <TableHead>Camera Location</TableHead>
                <TableHead>Confidence</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {alerts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                    No active alerts. System is monitoring...
                  </TableCell>
                </TableRow>
              ) : (
                alerts.map((alert) => (
                  <TableRow key={alert.id} className="group hover:bg-blue-50/50 transition-colors">
                    <TableCell className="font-mono text-xs text-slate-500">
                      {new Date(alert.timestamp).toLocaleTimeString()}
                    </TableCell>
                    <TableCell>
                      {getAlertBadge(alert.type)}
                    </TableCell>
                    <TableCell className="font-medium text-slate-900">
                       <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full overflow-hidden bg-slate-200 border border-slate-300">
                             {getChildPhoto(alert.childId) && (
                               <img src={getChildPhoto(alert.childId)!} alt={alert.childName} className="h-full w-full object-cover" />
                             )}
                          </div>
                          {alert.childName}
                       </div>
                    </TableCell>
                    <TableCell>{alert.camera}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${alert.confidence > 90 ? 'bg-green-500' : 'bg-yellow-500'}`} 
                            style={{ width: `${alert.confidence}%` }} 
                          />
                        </div>
                        <span className="text-xs font-bold">{alert.confidence}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm" variant="outline" className="h-8 text-xs hover:text-primary hover:border-primary">
                            View Details
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Alert Details</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                             <div className="aspect-video bg-black rounded-lg flex items-center justify-center relative overflow-hidden">
                                {getChildPhoto(alert.childId) && (
                                   <img src={getChildPhoto(alert.childId)!} className="absolute inset-0 w-full h-full object-cover opacity-50" />
                                )}
                                <div className="absolute inset-0 bg-black/40" />
                                <div className="relative z-10 text-white text-center">
                                   <p className="font-mono text-sm">FRAME CAPTURE</p>
                                   <p className="text-xs text-white/70">{alert.timestamp}</p>
                                </div>
                             </div>
                             <div className="grid grid-cols-2 gap-4">
                                <div>
                                   <label className="text-xs font-bold text-muted-foreground">CHILD NAME</label>
                                   <p className="font-medium">{alert.childName}</p>
                                </div>
                                <div>
                                   <label className="text-xs font-bold text-muted-foreground">CONFIDENCE</label>
                                   <p className="font-medium text-green-600">{alert.confidence}%</p>
                                </div>
                                <div>
                                   <label className="text-xs font-bold text-muted-foreground">LOCATION</label>
                                   <p className="font-medium">{alert.camera}</p>
                                </div>
                                <div>
                                   <label className="text-xs font-bold text-muted-foreground">STATUS</label>
                                   <Badge>ACTIVE</Badge>
                                </div>
                             </div>
                             <Button className="w-full">Dispatch Security Team</Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
