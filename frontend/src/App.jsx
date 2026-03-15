import { useState } from 'react';
import CityLanding from './components/CityLanding';
import CityDashboard from './components/CityDashboard';
import './index.css';

function App() {
  const [view, setView] = useState('landing');

  if (view === 'dashboard') {
    return <CityDashboard />;
  }

  return <CityLanding onStart={() => setView('dashboard')} />;
}

export default App;
