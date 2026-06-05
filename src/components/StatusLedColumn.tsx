import type { PanelProfile, StatusLedId } from "../profiles/panelProfiles";
import type { PanelState } from "../simulator/types";

type StatusLedColumnProps = {
  profile: PanelProfile;
  state: PanelState;
};

type LedVisual = {
  color: "off" | "green" | "yellow" | "red" | "blue";
  blinking?: boolean;
};

const hasEventType = (state: PanelState, type: string) =>
  state.activeEvents.some((event) => event.type === type);

const eventTextIncludes = (state: PanelState, search: string) =>
  state.activeEvents.some((event) =>
    `${event.zone ?? ""} ${event.element ?? ""} ${event.address ?? ""} ${event.message}`
      .toLowerCase()
      .includes(search),
  );

const getLedVisual = (ledId: StatusLedId, state: PanelState): LedVisual => {
  const hasFire = hasEventType(state, "fire");
  const hasFault = hasEventType(state, "fault");
  const hasDisablement = hasEventType(state, "disablement");
  const hasTest = hasEventType(state, "test") || state.mode === "maintenance";
  const hasSignalingIssue =
    eventTextIncludes(state, "signaling") || eventTextIncludes(state, "sounder");

  switch (ledId) {
    case "fireAlarm":
      return hasFire ? { color: "red", blinking: true } : { color: "off" };
    case "fault":
      return hasFault ? { color: "yellow" } : { color: "off" };
    case "disablement":
      return hasDisablement ? { color: "yellow" } : { color: "off" };
    case "testMaintenance":
      return hasTest ? { color: "blue" } : { color: "off" };
    case "power":
      return { color: "green" };
    case "systemFault":
      return hasFault && eventTextIncludes(state, "power") ? { color: "yellow" } : { color: "off" };
    case "alarmTransmission":
      return state.transmissionActive ? { color: "red" } : { color: "off" };
    case "signalingDevices":
      return state.soundersActive ? { color: "red" } : { color: "off" };
    case "dayModeDelays":
      return state.dayNightMode === "day" ? { color: "yellow" } : { color: "off" };
    case "generalDeactivation":
      return hasDisablement ? { color: "yellow" } : { color: "off" };
    case "detectorFaultDeactivated":
      return eventTextIncludes(state, "detector") ? { color: "yellow" } : { color: "off" };
    case "signalingDeviceFaultDisabled":
      return hasSignalingIssue ? { color: "yellow" } : { color: "off" };
    default:
      return { color: "off" };
  }
};

const ledCodes: Record<StatusLedId, string> = {
  fireAlarm: "FA",
  fault: "FT",
  disablement: "DIS",
  testMaintenance: "TST",
  power: "PWR",
  systemFault: "SYS",
  alarmTransmission: "TX",
  signalingDevices: "SIG",
  dayModeDelays: "DAY",
  generalDeactivation: "OFF",
  detectorFaultDeactivated: "DET",
  signalingDeviceFaultDisabled: "SND",
};

export const StatusLedColumn = ({ profile, state }: StatusLedColumnProps) => (
  <section className="status-led-column" aria-label="Status LEDs">
    <h2>{profile.family === "FPA" ? "Alarm" : "Status"}</h2>
    <div className="led-list">
      {profile.statusLeds.map((led) => {
        const visual = getLedVisual(led.id, state);
        const className = [
          "led",
          `led--${visual.color}`,
          visual.blinking ? "led--blinking" : "",
        ]
          .filter(Boolean)
          .join(" ");

        return (
          <div className="led-row" key={led.id}>
            <span
              className={className}
              aria-label={`${led.label}: ${visual.blinking ? "blinking " : ""}${visual.color}`}
            />
            <span className="led-code" aria-hidden="true">{ledCodes[led.id]}</span>
            <span>{led.label}</span>
          </div>
        );
      })}
    </div>
  </section>
);
