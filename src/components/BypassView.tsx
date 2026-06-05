import type { Dispatch } from "react";
import { getBreadcrumbLabel, getMenuChildren, getMenuNode } from "../simulator/menuNavigation";
import type { PanelAction } from "../simulator/panelReducer";
import type { PanelState } from "../simulator/types";
import { getElementKey } from "../simulator/simulatorUtils";

type BypassViewProps = {
  state: PanelState;
  dispatch: Dispatch<PanelAction>;
  mode: "bypass" | "block";
};

export const BypassView = ({ state, dispatch, mode }: BypassViewProps) => {
  const node = getMenuNode(state.selectedMenuNodeId);
  const children = getMenuChildren(node.id);
  const storedKeys = mode === "bypass" ? state.bypassedElementIds : state.blockedElementIds;

  return (
    <div className="menu-view">
      <div className="breadcrumb">{getBreadcrumbLabel(node.id)}</div>
      {mode === "block" && (
        <p className="screen-warning">
          Warning: blocked simulated elements will not generate new simulated events when a matching scenario is triggered.
        </p>
      )}

      {children.length > 0 && (
        <div className="touch-menu-grid">
          {children.map((child) => (
            <button
              key={child.id}
              type="button"
              onClick={() => dispatch({ type: "NAVIGATE_MENU_NODE", nodeId: child.id })}
            >
              {child.label}
            </button>
          ))}
        </div>
      )}

      <div className="screen-event-list">
        {state.activeEvents.length === 0 ? (
          <p>No active simulated elements available.</p>
        ) : (
          state.activeEvents.map((event) => {
            const elementKey = getElementKey(event);
            const active = storedKeys.includes(elementKey);

            return (
              <div className={active ? "screen-event is-selected" : "screen-event"} key={event.id}>
                <strong>{event.address ?? elementKey}</strong>
                <span>{event.zone ?? "Panel"} | {event.element ?? "Element"}</span>
                <small>{event.message}</small>
                <div className="view-actions">
                  {mode === "bypass" ? (
                    active ? (
                      <button type="button" onClick={() => dispatch({ type: "UNBYPASS_ELEMENT", elementKey })}>
                        Un-bypass
                      </button>
                    ) : (
                      <button type="button" onClick={() => dispatch({ type: "BYPASS_SELECTED_EVENT", eventId: event.id })}>
                        Bypass
                      </button>
                    )
                  ) : active ? (
                    <button type="button" onClick={() => dispatch({ type: "UNBLOCK_ELEMENT", elementKey })}>
                      Unblock
                    </button>
                  ) : (
                    <button type="button" onClick={() => dispatch({ type: "BLOCK_SELECTED_EVENT", eventId: event.id })}>
                      Block
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
