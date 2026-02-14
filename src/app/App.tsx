import { Suspense } from 'react';
import { ErrorBoundary } from './providers/ErrorBoundary';
import { Router } from './Router';
import './styles/global.css';

function App(): JSX.Element {
  return (
    <ErrorBoundary>
      <Suspense fallback={<div>Loading…</div>}>
        <Router />
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;
