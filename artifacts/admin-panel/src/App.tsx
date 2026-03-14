import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import { ProtectedRoute } from "@/lib/auth";
import { Layout } from "@/components/layout";
import NotFound from "@/pages/not-found";

import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Markets from "@/pages/markets";
import Results from "@/pages/results";
import GameRates from "@/pages/game-rates";
import Users from "@/pages/users";
import Bids from "@/pages/bids";
import Deposits from "@/pages/deposits";
import Withdrawals from "@/pages/withdrawals";
import Notices from "@/pages/notices";
import Settings from "@/pages/settings";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      
      <Route path="/">
        <Redirect to="/dashboard" />
      </Route>

      <Route path="/dashboard">
        <ProtectedRoute component={() => <Layout><Dashboard /></Layout>} />
      </Route>
      <Route path="/markets">
        <ProtectedRoute component={() => <Layout><Markets /></Layout>} />
      </Route>
      <Route path="/results">
        <ProtectedRoute component={() => <Layout><Results /></Layout>} />
      </Route>
      <Route path="/game-rates">
        <ProtectedRoute component={() => <Layout><GameRates /></Layout>} />
      </Route>
      <Route path="/users">
        <ProtectedRoute component={() => <Layout><Users /></Layout>} />
      </Route>
      <Route path="/bids">
        <ProtectedRoute component={() => <Layout><Bids /></Layout>} />
      </Route>
      <Route path="/deposits">
        <ProtectedRoute component={() => <Layout><Deposits /></Layout>} />
      </Route>
      <Route path="/withdrawals">
        <ProtectedRoute component={() => <Layout><Withdrawals /></Layout>} />
      </Route>
      <Route path="/notices">
        <ProtectedRoute component={() => <Layout><Notices /></Layout>} />
      </Route>
      <Route path="/settings">
        <ProtectedRoute component={() => <Layout><Settings /></Layout>} />
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
