import type {
  AccessLevel,
  EventType,
  PanelEvent,
  PanelMode,
  PanelState,
} from "./types";

export type PanelEventTemplate = Omit<PanelEvent, "id" | "timestamp">;

let fallbackId = 0;

export const makeId = (prefix: string): string => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  fallbackId += 1;
  return `${prefix}-${Date.now()}-${fallbackId}`;
};

export const createPanelEvent = (template: PanelEventTemplate): PanelEvent => ({
  ...template,
  id: makeId(template.type),
  timestamp: new Date().toISOString(),
});

export const createOperationLog = (
  message: string,
  accessLevel: AccessLevel,
  severity: PanelEvent["severity"] = "low",
): PanelEvent =>
  createPanelEvent({
    type: "operation",
    severity,
    message: `${message} (access level ${accessLevel})`,
    acknowledged: true,
    resettable: false,
  });

export const getEventCounts = (events: PanelEvent[]) => ({
  alarms: events.filter((event) => event.type === "fire").length,
  faults: events.filter((event) => event.type === "fault").length,
  disablements: events.filter((event) => event.type === "disablement").length,
  tests: events.filter((event) => event.type === "test").length,
});

const eventPriority: Record<EventType, number> = {
  fire: 1,
  fault: 2,
  disablement: 3,
  test: 4,
  info: 5,
  operation: 6,
};

export const getPrioritizedEvent = (events: PanelEvent[]): PanelEvent | undefined =>
  [...events].sort((a, b) => eventPriority[a.type] - eventPriority[b.type])[0];

export const deriveModeFromEvents = (events: PanelEvent[]): PanelMode => {
  const priorityEvent = getPrioritizedEvent(events);

  if (!priorityEvent) {
    return "normal";
  }

  if (priorityEvent.type === "fire") {
    return "fire";
  }

  if (priorityEvent.type === "fault") {
    return "fault";
  }

  if (priorityEvent.type === "disablement") {
    return "disablement";
  }

  if (priorityEvent.type === "test") {
    return "test";
  }

  return "normal";
};

export const getModeLabel = (mode: PanelMode): string => {
  const labels: Record<PanelMode, string> = {
    normal: "System normal",
    fire: "Fire alarm",
    fault: "Fault",
    disablement: "Disablement",
    test: "Test",
    maintenance: "Maintenance",
    alarmAcknowledged: "Alarm acknowledged",
    silenced: "Sounders silenced",
    resetPending: "Reset pending",
  };

  return labels[mode];
};

export const getEventTitle = (event?: PanelEvent): string => {
  if (!event) {
    return "SYSTEM NORMAL";
  }

  const titles: Record<EventType, string> = {
    fire: "FIRE ALARM",
    fault: "FAULT",
    disablement: "DISABLEMENT",
    test: "TEST MODE",
    info: "INFORMATION",
    operation: "OPERATION",
  };

  return titles[event.type];
};

export const cleanEventMessage = (event: PanelEvent): string =>
  event.message
    .replace("FIRE ALARM - ", "")
    .replace("FAULT - ", "")
    .replace("DISABLEMENT - ", "")
    .replace("TEST MODE - ", "");

export const getScenarioProgress = (state: PanelState) => {
  const completed = state.checklist.filter((item) => item.completed).length;
  return { completed, total: state.checklist.length };
};

export const formatEventTime = (timestamp: string): string =>
  new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(timestamp));

export const formatEventDateTime = (timestamp: string): string =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "short",
    timeStyle: "medium",
  }).format(new Date(timestamp));

export const getElementKey = (event: Pick<PanelEvent, "address" | "element" | "zone" | "message">): string =>
  (event.address ?? `${event.zone ?? "panel"}-${event.element ?? event.message}`)
    .toLowerCase()
    .replace(/[^a-z0-9.-]+/g, "-");

export const getRemoteSupportInstruction = (state: PanelState): string => {
  const priorityEvent = getPrioritizedEvent(state.activeEvents);

  if (state.supportHint === "Login required for reset.") {
    return "Reset requires operator login/access level 2 in this simulator.";
  }

  if (!priorityEvent) {
    return "No active simulated events. Start a scenario from the sidebar.";
  }

  if (priorityEvent.type === "fire") {
    const openedAlarmList = state.checklist.some(
      (item) => item.id === "open-alarm-list" && item.completed,
    );
    const openedDetails = state.checklist.some(
      (item) => item.id === "open-event-details" && item.completed,
    );

    if (!openedAlarmList) {
      return "Ask the customer to press Alarm or open the alarm list.";
    }

    if (!openedDetails) {
      return "Ask the customer to open Details and read the zone, address and message.";
    }

    if (!state.buzzerMuted) {
      return "The customer may silence the internal buzzer. This does not reset the alarm.";
    }

    return "Ask the customer to read the first alarm line and confirm zone/address.";
  }

  if (priorityEvent.type === "fault") {
    return "Ask the customer to open the fault list and read the fault detail.";
  }

  if (priorityEvent.type === "disablement") {
    return "Confirm whether this disablement was planned for maintenance.";
  }

  if (priorityEvent.type === "test") {
    return "Confirm the maintenance/test area and whether normal operation should be restored.";
  }

  return "System is in simulated normal condition.";
};
