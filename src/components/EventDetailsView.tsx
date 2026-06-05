import type { Dispatch } from "react";
import type { PanelAction } from "../simulator/panelReducer";
import type { PanelEvent, PanelState } from "../simulator/types";
import {
  cleanEventMessage,
  formatEventDateTime,
  getElementKey,
  getEventTitle,
} from "../simulator/simulatorUtils";

type EventDetailsViewProps = {
  state: PanelState;
  dispatch: Dispatch<PanelAction>;
};

const getCurrentState = (event: PanelEvent, state: PanelState) => {
  if (event.type === "fire") {
    return state.soundersActive ? "Fire alarm active, sounders running" : "Fire alarm active, sounders silenced";
  }

  if (event.type === "fault") {
    return state.buzzerMuted ? "Fault active, buzzer muted" : "Fault active, buzzer sounding";
  }

  if (event.type === "disablement") {
    return "Disablement active";
  }

  return "Maintenance/test active";
};

export const EventDetailsView = ({ state, dispatch }: EventDetailsViewProps) => {
  const event =
    state.activeEvents.find((activeEvent) => activeEvent.id === state.selectedEventId) ??
    state.activeEvents[0];

  if (!event) {
    return <p>No event selected.</p>;
  }

  const elementKey = getElementKey(event);

  return (
    <div className="detail-view">
      <div className="screen-lines">
        <p>Message type: {getEventTitle(event)}</p>
        <p>Zone: {event.zone ?? "Not specified"}</p>
        <p>Logical address: {event.address ?? "Not specified"}</p>
        <p>Physical/simulated address: {elementKey}</p>
        <p>Element type: {event.element ?? "Not specified"}</p>
        <p>Timestamp: {formatEventDateTime(event.timestamp)}</p>
        <p>Current state: {getCurrentState(event, state)}</p>
        <p>Message: {cleanEventMessage(event)}</p>
      </div>

      <div className="view-actions" aria-label="Possible event actions">
        <button type="button" onClick={() => dispatch({ type: "ACKNOWLEDGE_EVENT", eventId: event.id })}>
          Acknowledge
        </button>
        <button type="button" onClick={() => dispatch({ type: "SILENCE_BUZZER" })}>
          Silence buzzer
        </button>
        <button type="button" onClick={() => dispatch({ type: "SILENCE_SOUNDERS" })}>
          Silence sounders L2+
        </button>
        <button type="button" onClick={() => dispatch({ type: "RESET_SELECTED_EVENT", eventId: event.id })}>
          Reset selected L2+
        </button>
        <button type="button" onClick={() => dispatch({ type: "BYPASS_SELECTED_EVENT", eventId: event.id })}>
          Bypass detector L2+
        </button>
        <button type="button" onClick={() => dispatch({ type: "NAVIGATE_MENU_NODE", nodeId: "diag-element-details" })}>
          Diagnostics L3+
        </button>
      </div>
    </div>
  );
};
