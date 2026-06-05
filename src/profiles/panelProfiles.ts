import type { AccessLevel, PanelMenuId } from "../simulator/types";

export type StatusLedId =
  | "fireAlarm"
  | "fault"
  | "disablement"
  | "testMaintenance"
  | "power"
  | "systemFault"
  | "alarmTransmission"
  | "signalingDevices"
  | "dayModeDelays"
  | "generalDeactivation"
  | "detectorFaultDeactivated"
  | "signalingDeviceFaultDisabled";

export type StatusLedDefinition = {
  id: StatusLedId;
  label: string;
};

export type FixedButtonId =
  | "alarm"
  | "fault"
  | "disablement"
  | "menu"
  | "back"
  | "ok"
  | "reset"
  | "silenceBuzzer"
  | "silenceSounders"
  | "loginLogout"
  | "dayNight"
  | "details"
  | "monitoring"
  | "diagnostics";

export type FixedButtonDefinition = {
  id: FixedButtonId;
  label: string;
  ariaLabel: string;
};

export type PanelProfile = {
  id: string;
  displayName: string;
  family: "FPA" | "AVENAR";
  generation: "legacy" | "current" | "keypad";
  displayType: "lcd" | "touch";
  hasNumericKeypad: boolean;
  hasSoftKeys: boolean;
  softKeyCount: number;
  hasTouchMenu: boolean;
  defaultAccessLevel: AccessLevel;
  supportedMenus: PanelMenuId[];
  statusLeds: StatusLedDefinition[];
  fixedButtons: FixedButtonDefinition[];
};

const supportedMenus: PanelMenuId[] = [
  "home",
  "alarms",
  "faults",
  "disablements",
  "tests",
  "bypass",
  "block",
  "diagnostics",
  "maintenance",
  "monitoring",
  "controlMonitor",
  "reset",
  "login",
  "dayNight",
  "support",
  "configuration",
];

export const defaultStatusLeds: StatusLedDefinition[] = [
  { id: "fireAlarm", label: "Fire alarm" },
  { id: "fault", label: "Fault" },
  { id: "disablement", label: "Disablement" },
  { id: "testMaintenance", label: "Test / maintenance" },
  { id: "power", label: "Power" },
  { id: "systemFault", label: "System fault" },
  { id: "alarmTransmission", label: "Alarm transmission" },
  { id: "signalingDevices", label: "Signaling devices" },
  { id: "dayModeDelays", label: "Day mode / delays active" },
  { id: "generalDeactivation", label: "General deactivation" },
  { id: "detectorFaultDeactivated", label: "Detector fault/deactivated" },
  { id: "signalingDeviceFaultDisabled", label: "Signaling device fault/disabled" },
];

export const defaultFixedButtons: FixedButtonDefinition[] = [
  { id: "alarm", label: "Alarm", ariaLabel: "Open alarm list" },
  { id: "fault", label: "Fault", ariaLabel: "Open fault list" },
  { id: "disablement", label: "Disablement", ariaLabel: "Open disablement list" },
  { id: "menu", label: "Menu", ariaLabel: "Open main menu" },
  { id: "back", label: "Back", ariaLabel: "Go back" },
  { id: "ok", label: "OK", ariaLabel: "Acknowledge selected event" },
  { id: "reset", label: "Reset", ariaLabel: "Reset panel" },
  { id: "silenceBuzzer", label: "Silence buzzer", ariaLabel: "Silence internal buzzer" },
  { id: "silenceSounders", label: "Silence sounders", ariaLabel: "Silence signaling sounders" },
  { id: "loginLogout", label: "Login/logout", ariaLabel: "Login or logout" },
  { id: "dayNight", label: "Day/Night mode", ariaLabel: "Toggle day or night mode" },
  { id: "details", label: "Details", ariaLabel: "Open event details" },
  { id: "monitoring", label: "Monitoring", ariaLabel: "Open monitoring screen" },
  { id: "diagnostics", label: "Diagnostics", ariaLabel: "Open diagnostics screen" },
];

const makeProfile = (
  id: string,
  displayName: string,
  family: "FPA" | "AVENAR",
  generation: "legacy" | "current" | "keypad",
): PanelProfile => ({
  id,
  displayName,
  family,
  generation,
  displayType: "touch",
  hasNumericKeypad: true,
  hasSoftKeys: true,
  softKeyCount: 4,
  hasTouchMenu: true,
  defaultAccessLevel: 1,
  supportedMenus,
  statusLeds: defaultStatusLeds,
  fixedButtons: defaultFixedButtons,
});

export const panelProfiles: PanelProfile[] = [
  makeProfile("fpa5000", "BOSCH FPA-5000 style", "FPA", "legacy"),
  makeProfile("fpa1200", "BOSCH FPA-1200 style", "FPA", "legacy"),
  makeProfile("avenar8000", "BOSCH AVENAR panel 8000 style", "AVENAR", "current"),
  makeProfile("avenar2000", "BOSCH AVENAR panel 2000 style", "AVENAR", "current"),
  makeProfile("avenarKeypad8000", "BOSCH AVENAR keypad 8000 style", "AVENAR", "keypad"),
];

export const getPanelProfile = (profileId: string): PanelProfile =>
  panelProfiles.find((profile) => profile.id === profileId) ?? panelProfiles[0];
