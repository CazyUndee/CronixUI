import { Suspense, lazy } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';

// Route-level code splitting: a visitor of the landing page should not
// download the full component catalogue (Demo), the component matrix
// (Components), or all install snippets (Install). Each route loads on
// first navigation; the fallback keeps layout stable while loading.
const Components = lazy(() => import('./pages/Components'));
const Demo = lazy(() => import('./pages/Demo'));
const Install = lazy(() => import('./pages/Install'));

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route
            path="components"
            element={
              <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
                <Components />
              </Suspense>
            }
          />
          <Route
            path="demo"
            element={
              <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
                <Demo />
              </Suspense>
            }
          />
          <Route
            path="install"
            element={
              <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
                <Install />
              </Suspense>
            }
          />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;
