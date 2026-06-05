import type { PanelState } from "../simulator/types";
import { formatEventTime } from "../simulator/simulatorUtils";

type EventLogProps = {
  state: PanelState;
};

export const EventLog = ({ state }: EventLogProps) => (
  <section className="event-log" aria-label="Event log and operation history">
    <div className="event-log-header">
      <h2>Event log / operation history</h2>
      <span>{state.operationLog.length} operator actions</span>
    </div>

    <div className="event-log-grid">
      <div className="event-log-panel">
        <h3>Active events</h3>
        {state.activeEvents.length === 0 ? (
          <p className="empty-note">No active simulated events.</p>
        ) : (
          <ul>
            {state.activeEvents.map((event) => (
              <li className={`log-row log-row--${event.type}`} key={event.id}>
                <time>{formatEventTime(event.timestamp)}</time>
                <strong>{event.type}</strong>
                <span>{event.message}</span>
                <small>
                  {event.zone ?? "Panel"} {event.address ? `- ${event.address}` : ""}
                </small>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="event-log-panel">
        <h3>Operation history</h3>
        {state.operationLog.length === 0 ? (
          <p className="empty-note">No operator actions recorded yet.</p>
        ) : (
          <ul>
            {state.operationLog.map((event) => (
              <li className="log-row log-row--operation" key={event.id}>
                <time>{formatEventTime(event.timestamp)}</time>
                <strong>{event.type}</strong>
                <span>{event.message}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  </section>
);
