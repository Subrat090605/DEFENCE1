import { useState, useRef } from 'react';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { LoginPage } from "./components/LoginPage";

const queryClient = new QueryClient();

interface User {
  username: string;
  rank: string;
}

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // audio ref for threat alert
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playThreatSound = async () => {
    const src = "/images/red-alert_nuclear_buzzer-99741.mp3";

    // Preferred: try to reuse the audio element and reset it
    try {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        // ensure it's unmuted (in case you muted it programmatically)
        audioRef.current.muted = false;
        await audioRef.current.play();
        return;
      }
    } catch {
      // fallthrough to fallback
    }

    // Fallback: create a new Audio instance for each alert (works for repeated/overlapping alerts)
    try {
      const a = new Audio(src);
      a.preload = "auto";
      a.play().catch(() => { /* ignore autoplay rejection */ });
      // optional: remove reference after it ends to allow GC
      a.addEventListener("ended", () => { a.src = ""; });
    } catch {
      // ignore
    }
  };

  const handleLogin = (credentials: User) => {
    setCurrentUser(credentials);
    setIsAuthenticated(true);

    // user gesture (login) may allow audio to play later; optionally prime audio now
    try { audioRef.current?.play().catch(() => { /* ignore */ }); } catch {}
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsAuthenticated(false);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          {/* Single audio element for alert (file must be in public/images/) */}
          <audio
            ref={audioRef}
            src="/images/red-alert_nuclear_buzzer-99741.mp3"
            preload="auto"
            // keep hidden but allow inline playback
            style={{ display: "none" }}
            playsInline
          />

          {!isAuthenticated ? (
            <LoginPage onLogin={handleLogin} />
          ) : (
            <Routes>
              <Route
                path="/"
                element={
                  <Index
                    currentUser={currentUser}
                    onLogout={handleLogout}
                    onThreatDetected={playThreatSound}
                  />
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          )}
        </TooltipProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
