import type { Dispatch } from "react";
import { getBreadcrumbLabel, getMenuChildren, getMenuNode } from "../simulator/menuNavigation";
import type { PanelAction } from "../simulator/panelReducer";
import type { PanelState } from "../simulator/types";
import { formatEventTime } from "../simulator/simulatorUtils";

type MaintenanceViewProps = {
  state: PanelState;
  dispatch: Dispatch<PanelAction>;
};

export const MaintenanceView = ({ state, dispatch }: MaintenanceViewProps) => {
  const node = getMenuNode(state.selectedMenuNodeId);
  const children = getMenuChildren(node.id);
  const historyRows = [...state.eventHistory, ...state.operationLog].slice(0, 8);

  return (
    <div className="menu-view">
      <div className="breadcrumb">{getBreadcrumbLabel(node.id)}</div>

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

      <div className="screen-lines">
        <p>Walktest: simulated only</p>
        <p>Activate outputs: training placeholder, no real outputs</p>
        <p>Language change: placeholder</p>
      </div>

      <div className="compact-history">
        <h3>History log</h3>
        {historyRows.length === 0 ? (
          <p>No history entries yet.</p>
        ) : (
          historyRows.map((entry) => (
            <p key={entry.id}>
              {formatEventTime(entry.timestamp)} | {entry.type} | {entry.message}
            </p>
          ))
        )}
      </div>
    </div>
  );
};
