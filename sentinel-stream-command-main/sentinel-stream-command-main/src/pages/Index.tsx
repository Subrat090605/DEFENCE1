import React, { useState, useEffect } from "react";
import { CommandHeader } from '@/components/CommandHeader';
import { Taskbar } from '@/components/Taskbar';
import { SurveillanceGrid } from '@/components/SurveillanceGrid';
import { ThreatAnalysisPanel } from '@/components/ThreatAnalysisPanel';
import { SecureCommsPanel } from '@/components/SecureCommsPanel';
import { StatusFooter } from '@/components/StatusFooter';
import { TacticalMap } from '@/components/TacticalMap';
import { SoldierSupportPanel } from '@/components/SoldierSupportPanel';

// add this wrapper so we can pass runtime-only props to a component that lacks a matching TS prop type
const SurveillanceGridAny = SurveillanceGrid as unknown as React.ComponentType<any>;

interface User {
  username: string;
  rank: string;
}

interface IndexProps {
  currentUser: User | null;
  onLogout: () => void;
  onThreatDetected?: () => void;
}

const Index: React.FC<IndexProps> = ({ currentUser, onLogout, onThreatDetected }) => {
  const [missionTime, setMissionTime] = useState(0);
  const [commsOpen, setCommsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('surveillance');

  useEffect(() => {
    const interval = setInterval(() => {
      setMissionTime(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Called by child components (e.g. SurveillanceGrid) when a threat is detected
  const handleThreatDetected = () => {
    // call play function provided by App.tsx (if provided)
    onThreatDetected?.();
    // optional: local UI updates (toast/flash) can be added here
  };

  const renderSectionContent = () => {
    switch (activeSection) {
      case 'surveillance':
        return (
          <div className="col-span-12 space-y-4">
            {/* pass the handler to the SurveillanceGrid so it can notify on detection */}
            <SurveillanceGridAny onThreatDetected={handleThreatDetected} />
          </div>
        );

      case 'map':
        return (
          <div className="col-span-12 space-y-4">
            <TacticalMap />
          </div>
        );

      case 'soldier-support':
        return (
          <div className="col-span-12 space-y-4">
            <SoldierSupportPanel />
          </div>
        );

      case 'threat-analysis':
        return (
          <div className="col-span-12 space-y-4">
            <ThreatAnalysisPanel />
          </div>
        );

      default:
        return (
          <div className="col-span-12 space-y-4">
            <SurveillanceGridAny onThreatDetected={handleThreatDetected} />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Background Image */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('/images/background.jpg')"
          }}
        />
        {/* Dark overlay for better contrast */}
        <div className="absolute inset-0 bg-black/30" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <CommandHeader
          missionTime={missionTime}
          currentUser={currentUser}
          onLogout={onLogout}
        />
        <Taskbar activeSection={activeSection} onSectionChange={setActiveSection} />

        <main className="flex-1 p-4 grid grid-cols-12 gap-4 relative">
          {renderSectionContent()}

          {/* Secure Communications - Larger Sliding Panel */}
          <SecureCommsPanel isOpen={commsOpen} onToggle={setCommsOpen} />
        </main>

        <StatusFooter />
      </div>
    </div>
  );
};

export default Index;