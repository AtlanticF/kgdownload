import { useState } from 'react';
import Header from './components/sections/Header.jsx';
import HeroForm from './components/sections/HeroForm.jsx';
import VisualPanel from './components/sections/VisualPanel.jsx';
import Steps from './components/sections/Steps.jsx';
import SiteFooter from './components/sections/SiteFooter.jsx';
import { fetchSong } from './lib/api.js';

export default function App() {
  const [status, setStatus] = useState('idle');
  const [song, setSong] = useState(null);
  const [error, setError] = useState('');
  const [musicUrl, setMusicUrl] = useState('');

  async function handleSubmit(url) {
    setMusicUrl(url);
    setStatus('loading');
    setSong(null);
    setError('');

    try {
      const data = await fetchSong(url);
      setSong(data);
      setStatus('success');
    } catch (caught) {
      setError(caught.message);
      setStatus('error');
    }
  }

  return (
    <div className="min-h-[100dvh] bg-paper text-ink">
      <Header />
      <main className="mx-auto max-w-[1400px] px-4 pb-20 pt-6 md:px-10 md:pt-12">
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
          <HeroForm status={status} onSubmit={handleSubmit} />
          <VisualPanel
            status={status}
            song={song}
            error={error}
            musicUrl={musicUrl}
          />
        </div>
        <Steps />
      </main>
      <SiteFooter />
    </div>
  );
}
