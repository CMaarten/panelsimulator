import type { PanelState } from "../simulator/types";
import { getRemoteSupportInstruction } from "../simulator/simulatorUtils";

type RemoteSupportPanelProps = {
  state: PanelState;
};

export const RemoteSupportPanel = ({ state }: RemoteSupportPanelProps) => (
  <section className="sidebar-section remote-support-panel">
    <div className="sidebar-heading">
      <h2>Remote support hints</h2>
      <span>Next step</span>
    </div>

    <p className="remote-instruction">{getRemoteSupportInstruction(state)}</p>

    <div className="support-script">
      <h3>Support script</h3>
      <p>{state.supportHint}</p>
    </div>
  </section>
);
