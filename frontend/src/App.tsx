import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DatasetProvider } from './context/DatasetContext';
import { Layout } from './components/layout/Layout';

// Import all 12 modules
import { OverviewPage } from './pages/OverviewPage';
import { DatasetsPage } from './pages/DatasetsPage';
import { PreprocessingPage } from './pages/PreprocessingPage';
import { CoauthorshipPage } from './pages/CoauthorshipPage';
import { SocialNetworkAnalysisPage } from './pages/SocialNetworkAnalysisPage';
import { CommunityDetectionPage } from './pages/CommunityDetectionPage';
import { KeywordAnalysisPage } from './pages/KeywordAnalysisPage';
import { TopsisRankingPage } from './pages/TopsisRankingPage';
import { ResearchAssistantPage } from './pages/ResearchAssistantPage';
import { ReportsPage } from './pages/ReportsPage';
import { MethodologyPage } from './pages/MethodologyPage';
import { SettingsPage } from './pages/SettingsPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <DatasetProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<OverviewPage />} />
              <Route path="/datasets" element={<DatasetsPage />} />
              <Route path="/preprocessing" element={<PreprocessingPage />} />
              <Route path="/network" element={<CoauthorshipPage />} />
              <Route path="/centrality" element={<SocialNetworkAnalysisPage />} />
              <Route path="/communities" element={<CommunityDetectionPage />} />
              <Route path="/keywords" element={<KeywordAnalysisPage />} />
              <Route path="/topsis" element={<TopsisRankingPage />} />
              <Route path="/assistant" element={<ResearchAssistantPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/methodology" element={<MethodologyPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </DatasetProvider>
    </QueryClientProvider>
  );
};

export default App;
