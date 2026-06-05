import type { Dispatch } from "react";
import { getBreadcrumbLabel, getMenuChildren, getMenuNode } from "../simulator/menuNavigation";
import type { PanelAction } from "../simulator/panelReducer";
import type { PanelState } from "../simulator/types";

type MenuViewProps = {
  state: PanelState;
  dispatch: Dispatch<PanelAction>;
};

export const MenuView = ({ state, dispatch }: MenuViewProps) => {
  const currentNode = getMenuNode(state.selectedMenuNodeId);
  const children = getMenuChildren(currentNode.id);

  return (
    <div className="menu-view">
      <div className="breadcrumb">{getBreadcrumbLabel(currentNode.id)}</div>
      {currentNode.warning && <p className="screen-warning">{currentNode.warning}</p>}

      <div className="touch-menu-grid touch-menu-grid--wide" aria-label={`${currentNode.label} menu`}>
        {children.map((child) => {
          const locked = state.accessLevel < child.requiredAccess;

          return (
            <button
              key={child.id}
              type="button"
              onClick={() => dispatch({ type: "NAVIGATE_MENU_NODE", nodeId: child.id })}
            >
              <span>{child.label}</span>
              <small>{locked ? `Login L${child.requiredAccess}+` : child.description ?? "Select"}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
};
