import type { Dispatch } from "react";
import type { PanelAction } from "../simulator/panelReducer";

type NumericKeypadProps = {
  dispatch: Dispatch<PanelAction>;
};

const keypadKeys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];

export const NumericKeypad = ({ dispatch }: NumericKeypadProps) => (
  <section className="numeric-keypad" aria-label="Numeric keypad">
    {keypadKeys.map((key) => (
      <button
        className="keypad-button"
        key={key}
        type="button"
        onClick={() => dispatch({ type: "PRESS_KEYPAD", key })}
        aria-label={`Keypad ${key}`}
      >
        {key}
      </button>
    ))}
  </section>
);
