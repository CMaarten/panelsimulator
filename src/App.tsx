import { useReducer } from "react";
import { AppHeader } from "./components/AppHeader";
import { EventLog } from "./components/EventLog";
import { PanelShell } from "./components/PanelShell";
import { RemoteSupportPanel } from "./components/RemoteSupportPanel";
import { ScenarioSidebar } from "./components/ScenarioSidebar";
import { TrainingChecklist } from "./components/TrainingChecklist";
import { getPanelProfile, panelProfiles } from "./profiles/panelProfiles";
import { initialPanelState } from "./simulator/initialState";
import { panelReducer } from "./simulator/panelReducer";

const App = () => {
  const [state, dispatch] = useReducer(panelReducer, initialPanelState);
  const selectedProfile = getPanelProfile(state.selectedProfileId);

  return (
    <div className="app-shell">
      <AppHeader
        profiles={panelProfiles}
        selectedProfileId={state.selectedProfileId}
        onSelectProfile={(profileId) => dispatch({ type: "SELECT_PROFILE", profileId })}
      />

      <main className="app-main">
        <section className="panel-stage" aria-label="Fire alarm control panel simulator">
          <PanelShell profile={selectedProfile} state={state} dispatch={dispatch} />
        </section>

        <aside className="support-sidebar" aria-label="Scenario and remote support console">
          <ScenarioSidebar state={state} dispatch={dispatch} />
          <TrainingChecklist checklist={state.checklist} />
          <RemoteSupportPanel state={state} />
        </aside>
      </main>

      <EventLog state={state} />
    </div>
  );
};

export default App;
