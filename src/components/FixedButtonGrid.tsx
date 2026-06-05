import type { Dispatch } from "react";
import type { FixedButtonId, PanelProfile } from "../profiles/panelProfiles";
import type { PanelAction } from "../simulator/panelReducer";
import type { PanelState } from "../simulator/types";

type FixedButtonGridProps = {
  profile: PanelProfile;
  state: PanelState;
  dispatch: Dispatch<PanelAction>;
};

const getButtonTone = (id: FixedButtonId) => {
  if (id === "alarm") {
    return "danger";
  }

  if (id === "fault" || id === "disablement") {
    return "warning";
  }

  if (id === "reset" || id === "silenceSounders") {
    return "critical";
  }

  return "neutral";
};

const getDynamicLabel = (id: FixedButtonId, label: string, state: PanelState) => {
  if (id === "loginLogout") {
    return state.accessLevel > 1 ? "Logout" : "Login L2";
  }

  if (id === "dayNight") {
    return state.dayNightMode === "day" ? "Night mode" : "Day mode";
  }

  return label;
};

export const FixedButtonGrid = ({ profile, state, dispatch }: FixedButtonGridProps) => {
  const handleButtonClick = (id: FixedButtonId) => {
    switch (id) {
      case "alarm":
        dispatch({ type: "OPEN_EVENT_LIST", menuId: "alarms" });
        break;
      case "fault":
        dispatch({ type: "OPEN_EVENT_LIST", menuId: "faults" });
        break;
      case "disablement":
        dispatch({ type: "OPEN_EVENT_LIST", menuId: "disablements" });
        break;
      case "menu":
        dispatch({ type: "OPEN_MENU", menuId: "home" });
        break;
      case "back":
        dispatch({ type: "GO_BACK" });
        break;
      case "ok":
        dispatch({ type: "SELECT_HIGHLIGHTED_MENU_ITEM" });
        break;
      case "reset":
        dispatch(
          state.currentScreen === "eventDetails"
            ? { type: "RESET_SELECTED_EVENT" }
            : { type: "NAVIGATE_MENU_NODE", nodeId: "reset" },
        );
        break;
      case "silenceBuzzer":
        dispatch({ type: "SILENCE_BUZZER" });
        break;
      case "silenceSounders":
        dispatch({ type: "SILENCE_SOUNDERS" });
        break;
      case "loginLogout":
        dispatch(state.accessLevel > 1 ? { type: "LOGOUT" } : { type: "OPEN_LOGIN" });
        break;
      case "dayNight":
        dispatch({ type: "NAVIGATE_MENU_NODE", nodeId: "day-night" });
        break;
      case "details":
        dispatch({ type: "OPEN_EVENT_DETAILS" });
        break;
      case "monitoring":
        dispatch({ type: "NAVIGATE_MENU_NODE", nodeId: "control-monitor" });
        break;
      case "diagnostics":
        dispatch({ type: "NAVIGATE_MENU_NODE", nodeId: "diagnostics" });
        break;
      default:
        break;
    }
  };

  return (
    <section className="fixed-button-grid" aria-label="Fixed panel buttons">
      {profile.fixedButtons.map((button) => (
        <button
          className={`panel-button panel-button--${getButtonTone(button.id)}`}
          key={button.id}
          type="button"
          onClick={() => handleButtonClick(button.id)}
          aria-label={button.ariaLabel}
        >
          {getDynamicLabel(button.id, button.label, state)}
        </button>
      ))}
    </section>
  );
};
