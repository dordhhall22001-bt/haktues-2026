import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { HelperDashboard } from './pages/HelperDashboard';
import { NeedsDashboard } from './pages/NeedsDashboard';
import { MatchPage } from './pages/MatchPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="helper" element={<HelperDashboard />} />
          <Route path="needs" element={<NeedsDashboard />} />
          <Route path="match/:id" element={<MatchPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
