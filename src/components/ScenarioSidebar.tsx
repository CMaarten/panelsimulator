import type { Dispatch } from "react";
import { scenarios } from "../simulator/scenarios";
import type { PanelAction } from "../simulator/panelReducer";
import type { AccessLevel, PanelState } from "../simulator/types";
import { getEventCounts, getModeLabel } from "../simulator/simulatorUtils";

type ScenarioSidebarProps = {
  state: PanelState;
  dispatch: Dispatch<PanelAction>;
};

const loginLevels: AccessLevel[] = [2, 3, 4];

export const ScenarioSidebar = ({ state, dispatch }: ScenarioSidebarProps) => {
  const counts = getEventCounts(state.activeEvents);

  return (
    <section className="sidebar-section">
      <div className="sidebar-heading">
        <h2>Scenario controls</h2>
        <span>{state.activeEvents.length} active</span>
      </div>

      <div className="scenario-list">
        {scenarios.map((scenario) => (
          <button
            key={scenario.id}
            type="button"
            onClick={() => dispatch({ type: "RUN_SCENARIO", scenarioId: scenario.id })}
            aria-label={`Run scenario ${scenario.title}`}
          >
            <strong>{scenario.title}</strong>
            <span>{scenario.description}</span>
          </button>
        ))}
      </div>

      <div className="sidebar-actions">
        <button type="button" onClick={() => dispatch({ type: "CLEAR_TO_NORMAL" })}>
          Clear to normal
        </button>
        {loginLevels.map((accessLevel) => (
          <button
            key={accessLevel}
            type="button"
            onClick={() => dispatch({ type: "LOGIN_ACCESS_LEVEL", accessLevel })}
          >
            Login L{accessLevel}
          </button>
        ))}
      </div>

      <div className="state-summary">
        <h3>Current simulator state</h3>
        <dl>
          <div>
            <dt>Mode</dt>
            <dd>{getModeLabel(state.mode)}</dd>
          </div>
          <div>
            <dt>Access level</dt>
            <dd>{state.accessLevel}</dd>
          </div>
          <div>
            <dt>Alarms</dt>
            <dd>{counts.alarms}</dd>
          </div>
          <div>
            <dt>Faults</dt>
            <dd>{counts.faults}</dd>
          </div>
          <div>
            <dt>Disablements</dt>
            <dd>{counts.disablements}</dd>
          </div>
          <div>
            <dt>Buzzer muted</dt>
            <dd>{state.buzzerMuted ? "Yes" : "No"}</dd>
          </div>
          <div>
            <dt>Sounders</dt>
            <dd>{state.soundersActive ? "Active" : "Inactive"}</dd>
          </div>
        </dl>
      </div>

      <p className="support-hint">{state.supportHint}</p>
    </section>
  );
};
