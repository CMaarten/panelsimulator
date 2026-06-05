import { useEffect, useState, type ChangeEvent } from "react";
import type { PanelProfile } from "../profiles/panelProfiles";

type AppHeaderProps = {
  profiles: PanelProfile[];
  selectedProfileId: string;
  onSelectProfile: (profileId: string) => void;
};

const formatDateTime = (date: Date): string =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "medium",
  }).format(date);

export const AppHeader = ({
  profiles,
  selectedProfileId,
  onSelectProfile,
}: AppHeaderProps) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleProfileChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onSelectProfile(event.target.value);
  };

  return (
    <header className="app-header">
      <div>
        <p className="eyebrow">Generic Bosch-inspired profile</p>
        <h1>Fire Panel Training Simulator</h1>
      </div>

      <label className="profile-select">
        <span>Panel profile</span>
        <select value={selectedProfileId} onChange={handleProfileChange}>
          {profiles.map((profile) => (
            <option key={profile.id} value={profile.id}>
              {profile.displayName}
            </option>
          ))}
        </select>
      </label>

      <div className="header-time" aria-live="polite">
        {formatDateTime(now)}
      </div>

      <div className="simulation-badge" role="note">
        SIMULATION ONLY - NO CONNECTION TO A REAL FIRE ALARM SYSTEM
      </div>
    </header>
  );
};
