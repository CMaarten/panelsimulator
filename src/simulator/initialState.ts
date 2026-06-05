import { scenarios } from "./scenarios";
import type { PanelState } from "./types";

export const initialPanelState: PanelState = {
  selectedProfileId: "fpa5000",
  mode: "normal",
  accessLevel: 1,
  dayNightMode: "night",
  buzzerMuted: false,
  soundersActive: false,
  transmissionActive: false,
  activeEvents: [],
  eventHistory: [],
  operationLog: [],
  selectedMenu: "home",
  selectedMenuNodeId: "home",
  selectedEventCategory: undefined,
  currentScreen: "home",
  navigationStack: [],
  pendingMenuNodeId: undefined,
  loginMessage: undefined,
  bypassedElementIds: [],
  blockedElementIds: [],
  supportHint: scenarios[0].supportHint,
  checklist: [],
};
