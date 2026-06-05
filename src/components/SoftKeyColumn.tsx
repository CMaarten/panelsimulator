import type { Dispatch } from "react";
import type { PanelAction } from "../simulator/panelReducer";
import type { PanelMenuId, PanelState } from "../simulator/types";

type SoftKeyColumnProps = {
  softKeyCount: number;
  state: PanelState;
  dispatch: Dispatch<PanelAction>;
};

const getListMenu = (state: PanelState): PanelMenuId => {
  if (state.activeEvents.some((event) => event.type === "fire")) {
    return "alarms";
  }

  if (state.activeEvents.some((event) => event.type === "fault")) {
    return "faults";
  }

  if (state.activeEvents.some((event) => event.type === "disablement")) {
    return "disablements";
  }

  return "alarms";
};

export const SoftKeyColumn = ({ softKeyCount, state, dispatch }: SoftKeyColumnProps) => {
  const f1Label = state.currentScreen === "mainMenu" ? "Select" : "Details";
  const f2Label = state.currentScreen === "eventDetails" ? "Actions" : "List";

  const softKeys = [
    {
      key: "F1",
      label: f1Label,
      action: () =>
        dispatch(
          state.currentScreen === "mainMenu"
            ? { type: "SELECT_HIGHLIGHTED_MENU_ITEM" }
            : { type: "OPEN_EVENT_DETAILS" },
        ),
    },
    {
      key: "F2",
      label: f2Label,
      action: () =>
        dispatch(
          state.currentScreen === "eventDetails"
            ? { type: "SILENCE_BUZZER" }
            : { type: "OPEN_EVENT_LIST", menuId: getListMenu(state) },
        ),
    },
    {
      key: "F3",
      label: "Menu",
      action: () => dispatch({ type: "OPEN_MENU", menuId: "home" }),
    },
    {
      key: "F4",
      label: "Back",
      action: () => dispatch({ type: "GO_BACK" }),
    },
  ].slice(0, softKeyCount);

  return (
    <section className="soft-key-column" aria-label="Soft keys">
      {softKeys.map((softKey) => (
        <button
          className="soft-key"
          key={softKey.key}
          type="button"
          onClick={softKey.action}
          aria-label={`${softKey.key} ${softKey.label}`}
        >
          <span>{softKey.key}</span>
          <strong>{softKey.label}</strong>
        </button>
      ))}
    </section>
  );
};
