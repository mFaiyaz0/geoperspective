import { Link, Route, Routes } from 'react-router-dom';
import { Compass } from 'lucide-react';
import AppShell from './components/layout/AppShell.jsx';
import ErrorBoundary from './components/ui/ErrorBoundary.jsx';
import FeedPage from './pages/FeedPage.jsx';
import PerspectivesPage from './pages/PerspectivesPage.jsx';
import ReaderPage from './pages/ReaderPage.jsx';
import GraphPage from './pages/GraphPage.jsx';
import ScenarioPage from './pages/ScenarioPage.jsx';
import QAPage from './pages/QAPage.jsx';
import GovernancePage from './pages/GovernancePage.jsx';
import NewsPage from './pages/NewsPage.jsx';
import NewsArticlePage from './pages/NewsArticlePage.jsx';
import MangaNewsPage from './pages/MangaNewsPage.jsx';

function NotFoundPage() {
  return (
    <div className="panel flex flex-col items-center px-6 py-20 text-center">
      <Compass size={26} className="text-amber" />
      <p className="eyebrow mt-4">Signal lost · 404</p>
      <h1 className="mt-2 font-serif text-[34px] font-bold">That desk does not exist.</h1>
      <p className="mt-2 max-w-md text-[13px] leading-relaxed text-muted">The page may have moved, or the event cluster you followed is no longer in the repository. Return to the ranked feed to pick up the thread.</p>
      <Link to="/" className="btn btn-primary mt-5">Back to the news feed</Link>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<FeedPage />} />
          <Route path="perspectives" element={<PerspectivesPage />} />
          <Route path="events/:slug/perspectives" element={<PerspectivesPage />} />
          <Route path="reader" element={<ReaderPage />} />
          <Route path="events/:slug/read" element={<ReaderPage />} />
          <Route path="graph" element={<GraphPage />} />
          <Route path="scenarios" element={<ScenarioPage />} />
          <Route path="scenarios/:eventId" element={<ScenarioPage />} />
          <Route path="ask" element={<QAPage />} />
          <Route path="governance" element={<GovernancePage />} />
          <Route path="news" element={<NewsPage />} />
          <Route path="news/read" element={<NewsArticlePage />} />
        <Route path="manga" element={<MangaNewsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </ErrorBoundary>
  );
}
