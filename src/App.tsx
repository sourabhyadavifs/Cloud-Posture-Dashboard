import { AppLayout } from './components/AppLayout';
import { PostureProvider, usePosture } from './context/PostureContext';
import { CloudPostureOverview } from './screens/CloudPostureOverview';
import { FindingInvestigation } from './screens/FindingInvestigation';
import { RemediationTracking } from './screens/RemediationTracking';

function ActiveScreen() {
  const { route } = usePosture();

  if (route.screen === 'investigation') {
    return <FindingInvestigation />;
  }
  if (route.screen === 'remediation') {
    return <RemediationTracking />;
  }
  return <CloudPostureOverview />;
}

export default function App() {
  return (
    <PostureProvider>
      <AppLayout>
        <ActiveScreen />
      </AppLayout>
    </PostureProvider>
  );
}
