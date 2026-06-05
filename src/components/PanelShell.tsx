import type { Dispatch } from "react";
import type { PanelProfile } from "../profiles/panelProfiles";
import type { PanelAction } from "../simulator/panelReducer";
import type { PanelState } from "../simulator/types";
import { AvenarKeypadRail } from "./AvenarKeypadRail";
import { DisplayScreen } from "./DisplayScreen";
import { FixedButtonGrid } from "./FixedButtonGrid";
import { NumericKeypad } from "./NumericKeypad";
import { SoftKeyColumn } from "./SoftKeyColumn";
import { StatusLedColumn } from "./StatusLedColumn";

type PanelShellProps = {
  profile: PanelProfile;
  state: PanelState;
  dispatch: Dispatch<PanelAction>;
};

const getPanelClassName = (profile: PanelProfile) =>
  [
    "panel-shell",
    `panel-shell--${profile.family.toLowerCase()}`,
    `panel-shell--${profile.generation}`,
    `panel-shell--${profile.id}`,
  ].join(" ");

export const PanelShell = ({ profile, state, dispatch }: PanelShellProps) => (
  <div className={getPanelClassName(profile)}>
    {profile.family === "AVENAR" && <div className="panel-vent panel-vent--top" aria-hidden="true" />}

    <div className="panel-brand-row">
      <div>
        <span className="panel-family">{profile.family}</span>
        <strong>{profile.displayName}</strong>
      </div>
      <span>{profile.generation} training panel</span>
    </div>

    <div className="panel-face">
      <StatusLedColumn profile={profile} state={state} />

      {profile.id === "avenarKeypad8000" ? (
        <div className="keypad8000-display-bank">
          <DisplayScreen profile={profile} state={state} dispatch={dispatch} />
          <AvenarKeypadRail dispatch={dispatch} />
        </div>
      ) : (
        <DisplayScreen profile={profile} state={state} dispatch={dispatch} />
      )}

      {profile.hasSoftKeys && (
        <SoftKeyColumn softKeyCount={profile.softKeyCount} state={state} dispatch={dispatch} />
      )}
    </div>

    <div className="panel-controls">
      <FixedButtonGrid profile={profile} state={state} dispatch={dispatch} />
      {profile.hasNumericKeypad && profile.id !== "avenarKeypad8000" && (
        <NumericKeypad dispatch={dispatch} />
      )}
    </div>

    {profile.id === "fpa5000" && <div className="terminal-strip" aria-hidden="true" />}
    {profile.family === "AVENAR" && <div className="panel-vent panel-vent--bottom" aria-hidden="true" />}
  </div>
);
