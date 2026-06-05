import type { Dispatch } from "react";
import { getBreadcrumbLabel, getMenuChildren, getMenuNode } from "../simulator/menuNavigation";
import type { PanelAction } from "../simulator/panelReducer";
import type { PanelState } from "../simulator/types";

type ResetViewProps = {
  state: PanelState;
  dispatch: Dispatch<PanelAction>;
};

export const ResetView = ({ state, dispatch }: ResetViewProps) => {
  const node = getMenuNode(state.selectedMenuNodeId);
  const children = getMenuChildren(node.id);

  return (
    <div className="menu-view">
      <div className="breadcrumb">{getBreadcrumbLabel(node.id)}</div>
      <div className="screen-lines">
        <p>Reset requires access level 2 or higher.</p>
        <p>Selected event: {state.selectedEventId ? "available" : "none"}</p>
      </div>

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
        <button type="button" onClick={() => dispatch({ type: "RESET_SELECTED_EVENT" })}>
          Reset selected event
        </button>
        <button type="button" onClick={() => dispatch({ type: "RESET_EVENT_CATEGORY", eventType: "fire" })}>
          Reset all fire messages
        </button>
        <button type="button" onClick={() => dispatch({ type: "RESET_EVENT_CATEGORY", eventType: "fault" })}>
          Reset all fault messages
        </button>
        <button type="button" onClick={() => dispatch({ type: "RESET_EVENT_CATEGORY", eventType: "disablement" })}>
          Reset all disablements
        </button>
        <button type="button" onClick={() => dispatch({ type: "RESET_ALL_RESETTABLE" })}>
          Reset all resettable events
        </button>
      </div>
    </div>
  );
};
