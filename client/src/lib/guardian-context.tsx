import React, { createContext, useContext, useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export type UserRole = "parent" | "authority" | null;

export interface ChildProfile {
  id: string;
  name: string;
  age: string;
  clothesDesc: string;
  parentPhone: string;
  photoUrl: string;
  registeredAt: string;
  status: "safe" | "missing" | "found";
  foundLocation?: string;
  foundTime?: string;
  matchType?: "live" | "history";
}

export interface Alert {
  id: string;
  childId: string;
  childName: string;
  timestamp: string;
  confidence: number;
  camera: string;
  type: "match" | "boundary" | "history" | "report";
}

interface GuardianContextType {
  userRole: UserRole;
  login: (role: UserRole, credentials?: any) => Promise<boolean>;
  logout: () => void;
  children: ChildProfile[];
  addChild: (profile: Omit<ChildProfile, "id" | "registeredAt" | "status">) => void;
  alerts: Alert[];
  addAlert: (alert: Omit<Alert, "id" | "timestamp">) => void;
  markChildAsFound: (childId: string, location: string, type: "live" | "history") => void;
  stats: {
    scans: number;
    incrementScans: () => void;
  };
}

const GuardianContext = createContext<GuardianContextType | undefined>(undefined);

export function GuardianProvider({ children }: { children: React.ReactNode }) {
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [registeredChildren, setRegisteredChildren] = useState<ChildProfile[]>([
    {
      id: "1",
      name: "Arjun Kumar",
      age: "6",
      clothesDesc: "Red t-shirt, blue jeans",
      parentPhone: "9876543210",
      photoUrl: "https://images.unsplash.com/photo-1596870230751-ebdfce98ec42?auto=format&fit=crop&q=80&w=200",
      registeredAt: new Date().toISOString(),
      status: "missing"
    }
  ]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [scans, setScans] = useState(12450);
  const [location, setLocation] = useLocation();
  const { toast } = useToast();

  const login = async (role: UserRole, credentials?: any) => {
    // Mock login delay
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    if (role === "authority") {
      if (credentials.username === "admin" && credentials.password === "1234") {
        setUserRole("authority");
        toast({ title: "Welcome, Officer", description: "Access granted to GuardiansEye dashboard." });
        setLocation("/dashboard");
        return true;
      } else {
        toast({ variant: "destructive", title: "Access Denied", description: "Invalid credentials." });
        return false;
      }
    } else {
      // Parent login - simplified for demo
      setUserRole("parent");
      toast({ title: "Verified", description: "Phone number verified successfully." });
      setLocation("/add-child");
      return true;
    }
  };

  const logout = () => {
    setUserRole(null);
    setLocation("/");
  };

  /**
   * Adds a child profile and triggers a reverse history scan
   */
  const addChild = (profile: Omit<ChildProfile, "id" | "registeredAt" | "status">) => {
    const newChild: ChildProfile = {
      ...profile,
      id: Math.random().toString(36).substr(2, 9),
      registeredAt: new Date().toISOString(),
      status: "missing"
    };
    setRegisteredChildren((prev) => [...prev, newChild]);
    toast({ title: "Child Registered", description: "Profile added to active search database." });

    // 1. NOTIFY GUARDS (Simulated Alert)
    notifyGuards(newChild);

    // 2. Trigger Reverse Frame Recognition (History Scan)
    simulateReverseFrameRecognition(newChild);
  };

  /**
   * Simulates sending a broadcast message to security guards
   */
  const notifyGuards = (child: ChildProfile) => {
    // Create a "Report" type alert that shows up in the Authority Dashboard
    addAlert({
        childId: child.id,
        childName: child.name,
        confidence: 100, // Manual report is 100%
        camera: "Manual Report (Parent App)",
        type: "report"
    });
  };

  /**
   * Simulates scanning past video buffer for the newly registered child
   */
  const simulateReverseFrameRecognition = (child: ChildProfile) => {
    // 1. Simulate processing delay (Scanning buffer...)
    setTimeout(() => {
      // 2. Deterministically find a match for demo purposes (or random)
      // For the sake of the demo, we'll say there is a 100% chance to find a "history match"
      // so the user can see the feature immediately.
      const foundInHistory = true;

      if (foundInHistory) {
        const historyTimestamp = new Date(Date.now() - 1000 * 45).toISOString(); // 45 seconds ago
        const location = "CAM-01 (Buffered History)";
        
        const historyAlert: Omit<Alert, "id" | "timestamp"> = {
          childId: child.id,
          childName: child.name,
          confidence: 88,
          camera: location,
          type: "history"
        };

        addAlert({
            ...historyAlert
        });

        // Mark child as found so parent gets notified
        markChildAsFound(child.id, location, "history");

        toast({
          title: "REVERSE SCAN MATCH",
          description: `Child was detected in buffered footage from 45s ago.`,
          className: "bg-purple-600 text-white border-purple-700 font-bold"
        });
      }

    }, 5000); // Increased delay to 5s so parent has time to see "Searching" state
  };

  const markChildAsFound = (childId: string, location: string, type: "live" | "history") => {
    setRegisteredChildren(prev => prev.map(child => {
      if (child.id === childId) {
        return {
          ...child,
          status: "found",
          foundLocation: location,
          foundTime: new Date().toISOString(),
          matchType: type
        };
      }
      return child;
    }));
  };

  const addAlert = (alert: Omit<Alert, "id" | "timestamp">) => {
    const newAlert: Alert = {
      ...alert,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: alert.type === 'history' 
        ? new Date(Date.now() - 45000).toISOString() // Force timestamp to be in the past for history
        : new Date().toISOString(),
    };
    setAlerts((prev) => [newAlert, ...prev]);
  };

  const incrementScans = () => {
    setScans((prev) => prev + 1);
  };

  return (
    <GuardianContext.Provider
      value={{
        userRole,
        login,
        logout,
        children: registeredChildren,
        addChild,
        alerts,
        addAlert,
        markChildAsFound,
        stats: { scans, incrementScans },
      }}
    >
      {children}
    </GuardianContext.Provider>
  );
}

export const useGuardian = () => {
  const context = useContext(GuardianContext);
  if (!context) {
    throw new Error("useGuardian must be used within a GuardianProvider");
  }
  return context;
};
