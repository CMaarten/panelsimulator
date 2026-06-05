import type { Dispatch } from "react";
import { getBreadcrumbLabel, getMenuChildren, getMenuNode } from "../simulator/menuNavigation";
import type { PanelAction } from "../simulator/panelReducer";
import type { PanelState } from "../simulator/types";

type DiagnosticsViewProps = {
  state: PanelState;
  dispatch: Dispatch<PanelAction>;
};

const simulatedRows: Record<string, string[]> = {
  "diag-element-details": ["Selected element state: simulated", "Loop voltage: 27.6 V", "Last poll: OK"],
  "diag-modules": ["Controller module: OK", "Loop module 1: OK", "Relay module: simulated"],
  "diag-hardware": ["CPU: normal", "Display: normal", "Power supply: simulated"],
  "diag-display-test": ["Display test pattern available", "LED test simulated", "No real outputs activated"],
  "diag-can-bus": ["CAN A: online", "CAN B: standby", "Node count: simulated 3"],
  "diag-routing-table": ["Route 0.0.0.0/0: training gateway", "Panel group: local"],
  "diag-ethernet-ports": ["Port 1: link up", "Port 2: link down", "IP: 192.0.2.20 simulated"],
  "diag-ping": ["Ping target: training host", "Result: simulated success"],
  "diag-remote-services": ["Remote service: disabled in simulator", "No external connection"],
  "diag-voice-alarm": ["Voice alarm interface: simulated", "No real evacuation system connected"],
};

export const DiagnosticsView = ({ state, dispatch }: DiagnosticsViewProps) => {
  const node = getMenuNode(state.selectedMenuNodeId);
  const children = getMenuChildren(node.id);
  const rows = simulatedRows[node.id] ?? [
    "Open a diagnostic sub-menu to inspect simulated panel data.",
    `Active events: ${state.activeEvents.length}`,
    "Training-only diagnostics. No real panel connection.",
  ];

  return (
    <div className="menu-view">
      <div className="breadcrumb">{getBreadcrumbLabel(node.id)}</div>
      <div className="diagnostic-grid">
        <div className="screen-lines">
          {rows.map((row) => (
            <p key={row}>{row}</p>
          ))}
        </div>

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
      </div>
    </div>
  );
};
