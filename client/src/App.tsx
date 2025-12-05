import { Switch, Route, useLocation } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { GuardianProvider, useGuardian } from "@/lib/guardian-context";
import Layout from "@/components/layout";
import LoginPage from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import AddChild from "@/pages/add-child";
import LiveScan from "@/pages/live-scan";
import AlertsPage from "@/pages/alerts";
import NotFound from "@/pages/not-found";
import { useEffect } from "react";

function ProtectedRoute({ component: Component, allowedRoles }: { component: any, allowedRoles: string[] }) {
  const { userRole } = useGuardian();
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Small delay to allow context to settle
    const timer = setTimeout(() => {
      if (userRole && !allowedRoles.includes(userRole)) {
        // Redirect if logged in but wrong role
        if (userRole === 'parent') setLocation('/add-child');
        else setLocation('/dashboard');
      } else if (!userRole) {
         setLocation('/');
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [userRole, allowedRoles, setLocation]);

  if (!userRole) return null;
  if (!allowedRoles.includes(userRole)) return null;

  return <Component />;
}

function Router() {
  const { userRole } = useGuardian();
  
  return (
    <Layout>
      <Switch>
        <Route path="/" component={LoginPage} />
        
        {/* Parent Routes */}
        <Route path="/add-child">
           <AddChild />
        </Route>

        {/* Authority Routes */}
        <Route path="/dashboard">
          <ProtectedRoute component={Dashboard} allowedRoles={['authority']} />
        </Route>
        <Route path="/live-scan">
          <ProtectedRoute component={LiveScan} allowedRoles={['authority']} />
        </Route>
        <Route path="/alerts">
          <ProtectedRoute component={AlertsPage} allowedRoles={['authority']} />
        </Route>

        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <GuardianProvider>
      <Router />
      <Toaster />
    </GuardianProvider>
  );
}

export default App;
