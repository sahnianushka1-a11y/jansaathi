import { AppProvider, useApp } from './AppContext';
import { BottomNav, Header } from './components/Navigation';
import { LandingScreen } from './screens/LandingScreen';
import { AssistantScreen } from './screens/AssistantScreen';
import { DiscoverScreen } from './screens/DiscoverScreen';
import { DetailScreen } from './screens/DetailScreen';
import { ChecklistScreen } from './screens/ChecklistScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { ExplainScreen } from './screens/ExplainScreen';
import { ApplyScreen } from './screens/ApplyScreen';

function CurrentScreen() {
  const { screen } = useApp();
  switch (screen) {
    case 'assistant':
      return <AssistantScreen />;
    case 'discover':
      return <DiscoverScreen />;
    case 'detail':
      return <DetailScreen />;
    case 'checklist':
      return <ChecklistScreen />;
    case 'explain':
      return <ExplainScreen />;
    case 'apply':
      return <ApplyScreen />;
    case 'profile':
      return <ProfileScreen />;
    case 'home':
    default:
      return <LandingScreen />;
  }
}

function Shell() {
  const { screen } = useApp();
  const chromeVisible = screen !== 'assistant';

  return (
    <div className="flex min-h-screen flex-col">
      {chromeVisible && <Header />}
      <main className="flex-1">
        <CurrentScreen />
      </main>
      {chromeVisible && <BottomNav />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
