/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CasinoProvider, useCasino } from './context/CasinoContext';
import { AppShell } from './components/AppShell';
import { BouncerGate } from './components/BouncerGate';
import { LandingPage } from './pages/LandingPage';
import { RegisterPage } from './pages/RegisterPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { LobbyPage } from './pages/LobbyPage';
import { CyberDicePage } from './pages/games/CyberDicePage';
import { NeonBlackjackPage } from './pages/games/NeonBlackjackPage';
import { HigherLowerPage } from './pages/games/HigherLowerPage';
import { QuantumRoulettePage } from './pages/games/QuantumRoulettePage';
import { MissionsPage } from './pages/MissionsPage';
import { DuelsPage } from './pages/DuelsPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { ChampionshipPage } from './pages/ChampionshipPage';
import { IdentityCardPage } from './pages/IdentityCardPage';
import { HireOrFirePage } from './pages/HireOrFirePage';
import { MoodSwingsPage } from './pages/MoodSwingsPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminPage } from './pages/AdminPage';

const ShellRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AppShell>{children}</AppShell>
);

const ArenaRouter: React.FC = () => {
  const { bouncerCleared, unlockBouncer, currentPlayer } = useCasino();

  return (
    <>
      {!bouncerCleared && (
        <BouncerGate
          ceoUnlocked={Boolean(currentPlayer?.ceoOutfitUnlocked)}
          onUnlock={unlockBouncer}
        />
      )}
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/dashboard"
            element={
              <ShellRoute>
                <DashboardPage />
              </ShellRoute>
            }
          />
          <Route
            path="/lobby"
            element={
              <ShellRoute>
                <LobbyPage />
              </ShellRoute>
            }
          />
          <Route
            path="/games/cyber-dice"
            element={
              <ShellRoute>
                <CyberDicePage />
              </ShellRoute>
            }
          />
          <Route
            path="/games/neon-blackjack"
            element={
              <ShellRoute>
                <NeonBlackjackPage />
              </ShellRoute>
            }
          />
          <Route
            path="/games/higher-lower"
            element={
              <ShellRoute>
                <HigherLowerPage />
              </ShellRoute>
            }
          />
          <Route
            path="/games/quantum-roulette"
            element={
              <ShellRoute>
                <QuantumRoulettePage />
              </ShellRoute>
            }
          />
          <Route
            path="/missions"
            element={
              <ShellRoute>
                <MissionsPage />
              </ShellRoute>
            }
          />
          <Route
            path="/duels"
            element={
              <ShellRoute>
                <DuelsPage />
              </ShellRoute>
            }
          />
          <Route
            path="/leaderboard"
            element={
              <ShellRoute>
                <LeaderboardPage />
              </ShellRoute>
            }
          />
          <Route
            path="/championship"
            element={
              <ShellRoute>
                <ChampionshipPage />
              </ShellRoute>
            }
          />
          <Route
            path="/identity-card"
            element={
              <ShellRoute>
                <IdentityCardPage />
              </ShellRoute>
            }
          />
          <Route
            path="/hire-or-fire"
            element={
              <ShellRoute>
                <HireOrFirePage />
              </ShellRoute>
            }
          />
          <Route
            path="/mood-swings"
            element={
              <ShellRoute>
                <MoodSwingsPage />
              </ShellRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ShellRoute>
                <ProfilePage />
              </ShellRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ShellRoute>
                <AdminPage />
              </ShellRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </>
  );
};

export default function App() {
  return (
    <CasinoProvider>
      <ArenaRouter />
    </CasinoProvider>
  );
}
