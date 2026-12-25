import { lazy, Suspense } from 'react';
import { MantineProvider } from '@mantine/core';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { HomeScreen } from './components/home/HomeScreen';
import { SettingsScreen } from './components/settings/SettingsScreen';
import { GameStateProvider } from './state/GameState';
import { AccessGate } from './components/AccessGate/AccessGate';

const GameBoardScreen = lazy(() => import('./components/BeniasBoard/GameBoardScreen/GameBoardScreen')
  .then(module => ({ default: module.GameBoardScreen })));
const Multiplayer = lazy(() => import('./components/Multiplayer/Multiplayer')
  .then(module => ({ default: module.Multiplayer })));

export default function App() {
  return (
    <MantineProvider>
      <AccessGate>
        <GameStateProvider>
          <BrowserRouter>
            <Suspense fallback={<p role="status">טוען…</p>}>
              <Routes>
                <Route path="/" element={<HomeScreen />} />
                <Route path="/settings" element={<SettingsScreen />} />
                <Route path="/board" element={<GameBoardScreen />} />
                <Route path="/multiplayer" element={<Multiplayer />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </GameStateProvider>
      </AccessGate>
    </MantineProvider>
  );
}
