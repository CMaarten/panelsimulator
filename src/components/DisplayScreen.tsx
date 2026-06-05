import type { Dispatch } from "react";
import type { PanelProfile } from "../profiles/panelProfiles";
import { getBreadcrumbLabel } from "../simulator/menuNavigation";
import type { PanelAction } from "../simulator/panelReducer";
import type { PanelEvent, PanelState } from "../simulator/types";
import {
  cleanEventMessage,
  getEventCounts,
  getEventTitle,
  getModeLabel,
  getPrioritizedEvent,
} from "../simulator/simulatorUtils";
import { BypassView } from "./BypassView";
import { DiagnosticsView } from "./DiagnosticsView";
import { EventDetailsView } from "./EventDetailsView";
import { EventListView } from "./EventListView";
import { MaintenanceView } from "./MaintenanceView";
import { MenuView } from "./MenuView";
import { ResetView } from "./ResetView";

type DisplayScreenProps = {
  profile: PanelProfile;
  state: PanelState;
  dispatch: Dispatch<PanelAction>;
};

const renderNormalContent = (state: PanelState) => (
  <div className="screen-lines">
    <p>No active fire alarms</p>
    <p>No active faults</p>
    <p>No disablements</p>
    <p>Access level: {state.accessLevel}</p>
    <p>Mode: {state.dayNightMode === "day" ? "Day" : "Night"}</p>
  </div>
);

const renderEventContent = (event: PanelEvent, state: PanelState) => {
  if (event.type === "fire") {
    return (
      <div className="screen-lines screen-lines--urgent">
        <p>{event.zone}</p>
        <p>Address {event.address}</p>
        <p>{cleanEventMessage(event)}</p>
        <p>Sounders active: {state.soundersActive ? "Yes" : "No"}</p>
        <p>Transmission active: {state.transmissionActive ? "Yes" : "No"}</p>
        <p>Buzzer muted: {state.buzzerMuted ? "Yes" : "No"}</p>
        {state.dayNightMode === "day" && (
          <p>Alarm verification / investigation delay active</p>
        )}
      </div>
    );
  }

  if (event.type === "fault") {
    return (
      <div className="screen-lines">
        <p>{cleanEventMessage(event)}</p>
        <p>{event.zone ?? event.element}</p>
        <p>Address {event.address}</p>
        <p>Open diagnostics for details</p>
        <p>Buzzer muted: {state.buzzerMuted ? "Yes" : "No"}</p>
      </div>
    );
  }

  if (event.type === "disablement") {
    return (
      <div className="screen-lines">
        <p>{cleanEventMessage(event)}</p>
        <p>{event.zone}</p>
        <p>Address {event.address}</p>
        <p>Check whether planned maintenance is active</p>
      </div>
    );
  }

  return (
    <div className="screen-lines">
      <p>{cleanEventMessage(event)}</p>
      <p>{event.zone}</p>
      <p>Maintenance/test state remains active until cleared.</p>
    </div>
  );
};

const KeypadHomeMenu = ({
  state,
  dispatch,
}: {
  state: PanelState;
  dispatch: Dispatch<PanelAction>;
}) => (
  <div className="keypad-home-menu" aria-label="AVENAR keypad home menu">
    <button type="button" onClick={() => dispatch({ type: "NAVIGATE_MENU_NODE", nodeId: "bypass" })}>
      Bypass block
    </button>
    <button type="button" onClick={() => dispatch({ type: "NAVIGATE_MENU_NODE", nodeId: "diagnostics" })}>
      Diagnostics
    </button>
    <button type="button" onClick={() => dispatch({ type: "NAVIGATE_MENU_NODE", nodeId: "maintenance" })}>
      Maintenance
    </button>
    <button type="button" onClick={() => dispatch({ type: "NAVIGATE_MENU_NODE", nodeId: "configuration" })}>
      Configuration
    </button>
    <button type="button" onClick={() => dispatch({ type: "NAVIGATE_MENU_NODE", nodeId: "day-night" })}>
      Switch to {state.dayNightMode === "day" ? "night" : "day"} mode
    </button>
    <button type="button" onClick={() => dispatch({ type: "NAVIGATE_MENU_NODE", nodeId: "control-monitor" })}>
      Further functions
    </button>
    <button type="button" onClick={() => dispatch({ type: "NAVIGATE_MENU_NODE", nodeId: "control-monitoring" })}>
      Control Monitoring
    </button>
    <button type="button" onClick={() => dispatch({ type: "NAVIGATE_MENU_NODE", nodeId: "reset" })}>
      Reset
    </button>
  </div>
);

const LoginView = ({
  state,
  dispatch,
}: {
  state: PanelState;
  dispatch: Dispatch<PanelAction>;
}) => (
  <div className="menu-view">
    <div className="breadcrumb">Home &gt; Login / Logout</div>
    <p className="screen-warning">{state.loginMessage ?? "Select a simulated access level"}</p>
    <div className="touch-menu-grid">
      {[2, 3, 4].map((accessLevel) => (
        <button
          key={accessLevel}
          type="button"
          onClick={() => dispatch({ type: "LOGIN_ACCESS_LEVEL", accessLevel: accessLevel as 2 | 3 | 4 })}
        >
          Login level {accessLevel}
        </button>
      ))}
      <button type="button" onClick={() => dispatch({ type: "LOGOUT" })}>
        Logout
      </button>
    </div>
  </div>
);

const DayNightView = ({
  state,
  dispatch,
}: {
  state: PanelState;
  dispatch: Dispatch<PanelAction>;
}) => (
  <div className="menu-view">
    <div className="breadcrumb">Home &gt; Day/Night mode</div>
    <div className="screen-lines">
      <p>Current mode: {state.dayNightMode === "day" ? "Day" : "Night"}</p>
      <p>Day mode: investigation delay indication is shown for fire scenarios.</p>
      <p>Night mode: simulated alarm response is immediate.</p>
    </div>
    <div className="touch-menu-grid">
      <button type="button" onClick={() => dispatch({ type: "TOGGLE_DAY_NIGHT", mode: "day" })}>
        Switch to day mode
      </button>
      <button type="button" onClick={() => dispatch({ type: "TOGGLE_DAY_NIGHT", mode: "night" })}>
        Switch to night mode
      </button>
    </div>
  </div>
);

const ControlMonitorView = ({ state }: { state: PanelState }) => (
  <div className="menu-view">
    <div className="breadcrumb">{getBreadcrumbLabel(state.selectedMenuNodeId)}</div>
    <div className="screen-lines">
      <p>Go to element: simulated search target only</p>
      <p>Search function: training placeholder</p>
      <p>Doorholder/HVAC activation: simulated, no real outputs</p>
      <p>Monitoring: active events {state.activeEvents.length}</p>
    </div>
  </div>
);

const SupportGuideView = ({ state }: { state: PanelState }) => (
  <div className="screen-lines">
    <p>Support information</p>
    <p>{state.supportHint}</p>
    <p>Ask the customer to read the first line, zone, address and message.</p>
    <p>SIMULATION ONLY - NO CONNECTION TO A REAL FIRE ALARM SYSTEM</p>
  </div>
);

const ConfigurationView = () => (
  <div className="screen-lines">
    <p>Configuration placeholder</p>
    <p>Access level 4 training screen only.</p>
    <p>No real configuration functions are implemented.</p>
  </div>
);

const renderScreenBody = (
  profile: PanelProfile,
  state: PanelState,
  dispatch: Dispatch<PanelAction>,
) => {
  const priorityEvent = getPrioritizedEvent(state.activeEvents);

  if (state.currentScreen === "eventList") {
    return <EventListView state={state} dispatch={dispatch} />;
  }

  if (state.currentScreen === "eventDetails") {
    return <EventDetailsView state={state} dispatch={dispatch} />;
  }

  if (state.currentScreen === "mainMenu") {
    return <MenuView state={state} dispatch={dispatch} />;
  }

  if (state.currentScreen === "diagnostics") {
    return <DiagnosticsView state={state} dispatch={dispatch} />;
  }

  if (state.currentScreen === "maintenance") {
    return <MaintenanceView state={state} dispatch={dispatch} />;
  }

  if (state.currentScreen === "bypass") {
    return <BypassView state={state} dispatch={dispatch} mode="bypass" />;
  }

  if (state.currentScreen === "block") {
    return <BypassView state={state} dispatch={dispatch} mode="block" />;
  }

  if (state.currentScreen === "resetConfirm") {
    return <ResetView state={state} dispatch={dispatch} />;
  }

  if (state.currentScreen === "login") {
    return <LoginView state={state} dispatch={dispatch} />;
  }

  if (state.currentScreen === "dayNight") {
    return <DayNightView state={state} dispatch={dispatch} />;
  }

  if (state.currentScreen === "controlMonitor") {
    return <ControlMonitorView state={state} />;
  }

  if (state.currentScreen === "supportGuide") {
    return <SupportGuideView state={state} />;
  }

  if (state.currentScreen === "configuration") {
    return <ConfigurationView />;
  }

  if (profile.id === "avenarKeypad8000" && !priorityEvent) {
    return <KeypadHomeMenu state={state} dispatch={dispatch} />;
  }

  return priorityEvent ? renderEventContent(priorityEvent, state) : renderNormalContent(state);
};

export const DisplayScreen = ({ profile, state, dispatch }: DisplayScreenProps) => {
  const counts = getEventCounts(state.activeEvents);
  const priorityEvent = getPrioritizedEvent(state.activeEvents);
  const screenTitle =
    state.currentScreen === "home" || priorityEvent
      ? getEventTitle(priorityEvent)
      : getBreadcrumbLabel(state.selectedMenuNodeId);

  return (
    <section className={`display-screen display-screen--${profile.id}`} aria-label="Panel display">
      <div className="display-topbar">
        <span>{profile.displayName}</span>
        <span>{profile.displayType.toUpperCase()}</span>
      </div>

      <div className={`display-alert display-alert--${priorityEvent?.type ?? "normal"}`}>
        {screenTitle}
      </div>

      <div className="display-meta">
        <span>Mode: {getModeLabel(state.mode)}</span>
        <span>Access: {state.accessLevel}</span>
        <span>{state.dayNightMode === "day" ? "Day" : "Night"}</span>
      </div>

      <div className="display-counts" aria-label="Event counts">
        <span>Alarms {counts.alarms}</span>
        <span>Faults {counts.faults}</span>
        <span>Disablements {counts.disablements}</span>
        <span>Tests {counts.tests}</span>
      </div>

      <div className="display-body">{renderScreenBody(profile, state, dispatch)}</div>

      {profile.hasTouchMenu && (
        <div className="display-actions" aria-label="Contextual display actions">
          <button type="button" onClick={() => dispatch({ type: "OPEN_EVENT_DETAILS" })}>
            Details
          </button>
          <button type="button" onClick={() => dispatch({ type: "OPEN_EVENT_LIST", menuId: "alarms" })}>
            Alarm list
          </button>
          <button type="button" onClick={() => dispatch({ type: "OPEN_MENU", menuId: "home" })}>
            Menu
          </button>
          <button type="button" onClick={() => dispatch({ type: "GO_BACK" })}>
            Back
          </button>
        </div>
      )}
    </section>
  );
};
