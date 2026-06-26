import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Plans from "./pages/Plans";
import Classes from "./pages/Classes";
import Exercises from "./pages/Exercises";
import Contact from "./pages/Contact";
import StudentDashboard from "./pages/StudentDashboard";
import BookClasses from "./pages/BookClasses";
import AdminDashboard from "./pages/AdminDashboard";

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Home} />
      <Route path="/planos" component={Plans} />
      <Route path="/aulas" component={Classes} />
      <Route path="/exercicios" component={Exercises} />
      <Route path="/contato" component={Contact} />
      
      {/* Student Routes */}
      <Route path="/dashboard" component={StudentDashboard} />
      <Route path="/agendar" component={BookClasses} />
      
      {/* Admin Routes */}
      <Route path="/admin" component={AdminDashboard} />
      
      {/* Fallback */}
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
