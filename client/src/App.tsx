import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import Chat from "@/pages/ChatLocalized";
import Discover from "@/pages/Discover";
import Home from "@/pages/Home";
import Matches from "@/pages/Matches";
import NotFound from "@/pages/NotFound";
import Profile from "@/pages/ProfileLocalized";
import SafetyV1 from "@/pages/SafetyV1";
import Onboarding from "@/pages/Onboarding";
import AdminSafety from "@/pages/AdminSafety";
import DemoDirectory from "@/pages/DemoDirectory";
import Auth from "@/pages/Auth";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { LanguageProvider } from "./contexts/LanguageContext";
import { ThemeProvider } from "./contexts/ThemeContext";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/auth" component={Auth} />
      <Route path="/demo" component={DemoDirectory} />
      <Route path="/profile" component={Profile} />
      <Route path="/onboarding" component={Onboarding} />
      <Route path="/discover" component={Discover} />
      <Route path="/matches" component={Matches} />
      <Route path="/chat/:id" component={Chat} />
      <Route path="/safety" component={SafetyV1} />
      <Route path="/safety-guide" component={SafetyV1} />
      <Route path="/admin/safety" component={AdminSafety} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return <ErrorBoundary><ThemeProvider defaultTheme="light"><LanguageProvider><TooltipProvider><Toaster /><Router /></TooltipProvider></LanguageProvider></ThemeProvider></ErrorBoundary>;
}

export default App;
