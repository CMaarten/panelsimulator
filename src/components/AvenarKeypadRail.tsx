import type { Dispatch } from "react";
import type { PanelAction } from "../simulator/panelReducer";

type AvenarKeypadRailProps = {
  dispatch: Dispatch<PanelAction>;
};

const numberKeys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];

export const AvenarKeypadRail = ({ dispatch }: AvenarKeypadRailProps) => (
  <section className="avenar-keypad-rail" aria-label="Integrated AVENAR keypad">
    <div className="rail-brand" aria-hidden="true">
      TRAINING
    </div>

    <div className="rail-number-grid">
      {numberKeys.map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => dispatch({ type: "PRESS_KEYPAD", key })}
          aria-label={`Integrated keypad ${key}`}
        >
          {key}
        </button>
      ))}
    </div>

    <div className="rail-navigation-grid" aria-label="Integrated navigation keys">
      <button type="button" onClick={() => dispatch({ type: "GO_BACK" })} aria-label="Navigate left">
        &lt;
      </button>
      <button type="button" onClick={() => dispatch({ type: "OPEN_MENU", menuId: "home" })} aria-label="Navigate up">
        ^
      </button>
      <button type="button" onClick={() => dispatch({ type: "OPEN_EVENT_DETAILS" })} aria-label="Navigate down">
        v
      </button>
      <button type="button" onClick={() => dispatch({ type: "SELECT_HIGHLIGHTED_MENU_ITEM" })} aria-label="Navigate right">
        &gt;
      </button>
    </div>

    <div className="rail-function-grid" aria-label="Integrated function keys">
      <button type="button" onClick={() => dispatch({ type: "OPEN_EVENT_DETAILS" })}>
        F1
      </button>
      <button type="button" onClick={() => dispatch({ type: "OPEN_EVENT_LIST", menuId: "alarms" })}>
        F2
      </button>
      <button type="button" onClick={() => dispatch({ type: "GO_BACK" })}>
        F3
      </button>
    </div>
  </section>
);
