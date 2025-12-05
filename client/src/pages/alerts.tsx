import { useGuardian } from "@/lib/guardian-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Bell, Search, Filter, Rewind, Radio } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function AlertsPage() {
  const { alerts } = useGuardian();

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
                    <TableCell className="font-medium text-slate-900">{alert.childName}</TableCell>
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
                      <Button size="sm" variant="outline" className="h-8 text-xs hover:text-primary hover:border-primary">
                        View Footage
                      </Button>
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
