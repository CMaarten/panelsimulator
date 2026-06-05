import type { Dispatch } from "react";
import type { PanelAction } from "../simulator/panelReducer";
import type { PanelState } from "../simulator/types";
import { eventTypesForMenu } from "../simulator/menuNavigation";
import { cleanEventMessage, formatEventDateTime, getEventTitle } from "../simulator/simulatorUtils";

type EventListViewProps = {
  state: PanelState;
  dispatch: Dispatch<PanelAction>;
};

export const EventListView = ({ state, dispatch }: EventListViewProps) => {
  const eventTypes = state.selectedEventCategory
    ? [state.selectedEventCategory]
    : eventTypesForMenu(state.selectedMenu);
  const visibleEvents = state.activeEvents.filter((event) => eventTypes.includes(event.type));
  const listEvents = visibleEvents.length > 0 ? visibleEvents : [];

  return (
    <div className="event-list-screen">
      <h3>{state.selectedMenu.toUpperCase()} LIST</h3>
      {listEvents.length === 0 ? (
        <p>No matching active events.</p>
      ) : (
        <div className="screen-event-list">
          {listEvents.map((event) => (
            <button
              className={event.id === state.selectedEventId ? "screen-event is-selected" : "screen-event"}
              key={event.id}
              type="button"
              onClick={() => dispatch({ type: "OPEN_EVENT_DETAILS", eventId: event.id })}
            >
              <strong>{getEventTitle(event)}</strong>
              <span>{event.zone ?? "Panel"} | {event.element ?? "Element not specified"}</span>
              <small>{event.address ?? "No address"} | {cleanEventMessage(event)}</small>
              <small>{formatEventDateTime(event.timestamp)}</small>
              <small>
                Acknowledged: {event.acknowledged ? "Yes" : "No"} | Resettable: {event.resettable ? "Yes" : "No"}
              </small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
