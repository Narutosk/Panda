import { createRoot } from 'react-dom/client';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

function AdminRoot() {
  return (
    <AdminDashboard
      onNavigatePublic={() => {
        window.location.assign('/');
      }}
      onPublishedUpdate={() => {
        // Published updates are persisted in Firestore and loaded live on /
      }}
    />
  );
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <AdminRoot />
  </ErrorBoundary>
);
