import AppProviders from '@components/layout/AppProviders'
import PageLayout from '@components/layout/PageLayout'
import { useRouter } from '@hooks/useRouter'
import { ROUTES } from '@logic/router'
import AboutPolicyPage from '@pages/AboutPolicyPage'
import AwarenessPage from '@pages/AwarenessPage'
import DirectoryPage from '@pages/DirectoryPage'
import EchoPage from '@pages/EchoPage'
import EmergencyPage from '@pages/EmergencyPage'
import HomePage from '@pages/HomePage'
import MythsFactsPage from '@pages/MythsFactsPage'
import PathwayPage from '@pages/PathwayPage'
import PrivacyPage from '@pages/PrivacyPage'
import SelfHelpPage from '@pages/SelfHelpPage'

function PageRouterView() {
  const { pathname } = useRouter()

  switch (pathname) {
    case ROUTES.PATHWAY:
      return <PathwayPage />
    case ROUTES.SELF_HELP:
      return <SelfHelpPage />
    case ROUTES.DIRECTORY:
      return <DirectoryPage />
    case ROUTES.AWARENESS:
      return <AwarenessPage />
    case ROUTES.MYTHS:
      return <MythsFactsPage />
    case ROUTES.ECHO:
      return <EchoPage />
    case ROUTES.EMERGENCY:
      return <EmergencyPage />
    case ROUTES.PRIVACY:
      return <PrivacyPage />
    case ROUTES.ABOUT:
      return <AboutPolicyPage sectionKey="about" />
    case ROUTES.SCOPE:
      return <AboutPolicyPage sectionKey="scope" />
    case ROUTES.SOURCES:
      return <AboutPolicyPage sectionKey="sources" />
    case ROUTES.HOME:
    default:
      return <HomePage />
  }
}

export function App() {
  return (
    <AppProviders>
      <PageLayout>
        <PageRouterView />
      </PageLayout>
    </AppProviders>
  )
}

export default App
