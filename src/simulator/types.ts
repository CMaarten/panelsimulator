import type { NavigationEntry } from "./menuTypes";

export type AccessLevel = 1 | 2 | 3 | 4;

export type PanelMode =
  | "normal"
  | "fire"
  | "fault"
  | "disablement"
  | "test"
  | "maintenance"
  | "alarmAcknowledged"
  | "silenced"
  | "resetPending";

export type EventType =
  | "fire"
  | "fault"
  | "disablement"
  | "test"
  | "info"
  | "operation";

export type PanelEvent = {
  id: string;
  type: EventType;
  severity: "high" | "medium" | "low";
  zone?: string;
  element?: string;
  address?: string;
  message: string;
  timestamp: string;
  acknowledged: boolean;
  resettable: boolean;
};

export type TrainingChecklistItem = {
  id: string;
  label: string;
  completed: boolean;
};

export type PanelMenuId =
  | "home"
  | "alarms"
  | "faults"
  | "disablements"
  | "tests"
  | "bypass"
  | "block"
  | "diagnostics"
  | "maintenance"
  | "monitoring"
  | "controlMonitor"
  | "reset"
  | "login"
  | "dayNight"
  | "support"
  | "configuration";

export type ScreenId =
  | "home"
  | "eventList"
  | "eventDetails"
  | "mainMenu"
  | "login"
  | "diagnostics"
  | "maintenance"
  | "bypass"
  | "block"
  | "resetConfirm"
  | "dayNight"
  | "controlMonitor"
  | "supportGuide"
  | "configuration";

export type PanelState = {
  selectedProfileId: string;
  mode: PanelMode;
  accessLevel: AccessLevel;
  dayNightMode: "day" | "night";
  buzzerMuted: boolean;
  soundersActive: boolean;
  transmissionActive: boolean;
  activeEvents: PanelEvent[];
  eventHistory: PanelEvent[];
  operationLog: PanelEvent[];
  selectedMenu: PanelMenuId;
  selectedMenuNodeId: string;
  selectedEventCategory?: EventType;
  selectedEventId?: string;
  currentScreen: ScreenId;
  navigationStack: NavigationEntry[];
  pendingMenuNodeId?: string;
  loginMessage?: string;
  bypassedElementIds: string[];
  blockedElementIds: string[];
  supportHint: string;
  checklist: TrainingChecklistItem[];
};
