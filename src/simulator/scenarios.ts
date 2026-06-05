import type { TrainingChecklistItem } from "./types";
import type { PanelEventTemplate } from "./simulatorUtils";

export type SimulatorScenario = {
  id: string;
  title: string;
  description: string;
  events: PanelEventTemplate[];
  supportHint: string;
  checklist: TrainingChecklistItem[];
};

const fireChecklist: TrainingChecklistItem[] = [
  { id: "open-alarm-list", label: "Open alarm list", completed: false },
  { id: "open-event-details", label: "Open event details", completed: false },
  { id: "silence-buzzer", label: "Silence buzzer", completed: false },
  { id: "login-level-2", label: "Login level 2", completed: false },
  { id: "silence-sounders", label: "Silence sounders", completed: false },
  { id: "reset-panel", label: "Reset panel", completed: false },
];

const supportChecklist: TrainingChecklistItem[] = [
  { id: "open-event-list", label: "Open related event list", completed: false },
  { id: "open-event-details", label: "Open event details", completed: false },
  { id: "confirm-support-info", label: "Read zone/address to support", completed: false },
];

export const scenarios: SimulatorScenario[] = [
  {
    id: "normalStandby",
    title: "A. Normal standby",
    description: "No active events. Power LED green. Display says system normal.",
    events: [],
    supportHint: "System is in simulated normal condition.",
    checklist: [],
  },
  {
    id: "smokeDetectorFire",
    title: "B. Fire alarm - smoke detector",
    description: "Smoke detector alarm in Zone 2 corridor floor 2.",
    supportHint: "Ask the customer to press Alarm or open the alarm list.",
    checklist: fireChecklist,
    events: [
      {
        type: "fire",
        severity: "high",
        zone: "Zone 2",
        element: "Smoke detector",
        address: "2.014",
        message: "FIRE ALARM - Smoke detector corridor floor 2",
        acknowledged: false,
        resettable: true,
      },
    ],
  },
  {
    id: "manualCallPointFire",
    title: "C. Manual call point alarm",
    description: "Manual call point alarm at reception.",
    supportHint: "Ask the customer to press Alarm and read the manual call point address.",
    checklist: fireChecklist,
    events: [
      {
        type: "fire",
        severity: "high",
        zone: "Zone 1",
        element: "Manual call point",
        address: "1.003",
        message: "FIRE ALARM - Manual call point reception",
        acknowledged: false,
        resettable: true,
      },
    ],
  },
  {
    id: "sounderLineFault",
    title: "D. Sounder line fault",
    description: "Open circuit fault on signaling device line.",
    supportHint: "Ask the customer to open the fault list and read the fault detail.",
    checklist: supportChecklist,
    events: [
      {
        type: "fault",
        severity: "medium",
        zone: "Output group 1",
        element: "Sounder circuit",
        address: "OUT-01",
        message: "FAULT - Signaling device line open circuit",
        acknowledged: false,
        resettable: true,
      },
    ],
  },
  {
    id: "detectorDisabled",
    title: "E. Detector disabled",
    description: "Detector group disabled for maintenance.",
    supportHint: "Confirm whether this disablement was planned for maintenance.",
    checklist: supportChecklist,
    events: [
      {
        type: "disablement",
        severity: "medium",
        zone: "Zone 3",
        element: "Detector group",
        address: "3.xxx",
        message: "DISABLEMENT - Detector group disabled for maintenance",
        acknowledged: false,
        resettable: false,
      },
    ],
  },
  {
    id: "powerSupplyFault",
    title: "F. Power supply fault",
    description: "Mains power failure on simulated power supply.",
    supportHint: "Ask the customer to open diagnostics and verify the power supply detail.",
    checklist: supportChecklist,
    events: [
      {
        type: "fault",
        severity: "medium",
        element: "Power supply",
        address: "PSU-01",
        message: "FAULT - Mains power failure",
        acknowledged: false,
        resettable: true,
      },
    ],
  },
  {
    id: "maintenanceTestMode",
    title: "G. Maintenance/test mode",
    description: "Zone 4 is under maintenance test mode.",
    supportHint: "Confirm the maintenance/test area and whether normal operation should be restored.",
    checklist: supportChecklist,
    events: [
      {
        type: "test",
        severity: "low",
        zone: "Zone 4",
        message: "TEST MODE - Zone 4 under maintenance",
        acknowledged: false,
        resettable: false,
      },
    ],
  },
  {
    id: "multipleEvents",
    title: "H. Multiple events",
    description: "One fire alarm, one fault, and one disablement. Fire alarm is prioritized.",
    supportHint: "Prioritize the fire alarm before reviewing lower priority events.",
    checklist: fireChecklist,
    events: [
      {
        type: "fire",
        severity: "high",
        zone: "Zone 2",
        element: "Smoke detector",
        address: "2.014",
        message: "FIRE ALARM - Smoke detector corridor floor 2",
        acknowledged: false,
        resettable: true,
      },
      {
        type: "fault",
        severity: "medium",
        zone: "Output group 1",
        element: "Sounder circuit",
        address: "OUT-01",
        message: "FAULT - Signaling device line open circuit",
        acknowledged: false,
        resettable: true,
      },
      {
        type: "disablement",
        severity: "medium",
        zone: "Zone 3",
        element: "Detector group",
        address: "3.xxx",
        message: "DISABLEMENT - Detector group disabled for maintenance",
        acknowledged: false,
        resettable: false,
      },
    ],
  },
];

export const scenarioById = Object.fromEntries(
  scenarios.map((scenario) => [scenario.id, scenario]),
) as Record<string, SimulatorScenario>;
