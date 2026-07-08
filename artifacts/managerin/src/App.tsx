import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { AppLayout } from '@/components/layout/AppLayout';

import Dashboard from '@/pages/Dashboard';
import Backstage from '@/pages/Backstage';
import Calendar from '@/pages/Calendar';
import Gigs from '@/pages/Gigs';
import PostGig from '@/pages/PostGig';
import Songs from '@/pages/Songs';
import SongViewer from '@/pages/SongViewer';
import ActivityPage from '@/pages/Activity';
import ProfilePage from '@/pages/Profile';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/backstage/:bandId" component={Backstage} />
        <Route path="/calendar" component={Calendar} />
        <Route path="/gigs" component={Gigs} />
        <Route path="/gigs/new" component={PostGig} />
        <Route path="/songs" component={Songs} />
        <Route path="/songs/:songId" component={SongViewer} />
        <Route path="/activity" component={ActivityPage} />
        <Route path="/profile" component={ProfilePage} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        {/* Force dark mode */}
        <div className="dark h-full w-full">
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
