import { getPanelProfile } from "../profiles/panelProfiles";
import { canAccessMenuNode, createNavigationEntry, eventTypeToMenuId, eventTypesForMenu, getMenuNode, menuIdToNodeId, screenForMenuId } from "./menuNavigation";
import { menuTree, rootMenuNodeId } from "./menuTree";
import { scenarioById } from "./scenarios";
import type { MenuAction, MenuNode } from "./menuTypes";
import type {
  AccessLevel,
  EventType,
  PanelEvent,
  PanelMenuId,
  PanelState,
  ScreenId,
  TrainingChecklistItem,
} from "./types";
import {
  createOperationLog,
  createPanelEvent,
  deriveModeFromEvents,
  getElementKey,
  getPrioritizedEvent,
  type PanelEventTemplate,
} from "./simulatorUtils";

export type PanelAction =
  | { type: "SELECT_PROFILE"; profileId: string }
  | { type: "TRIGGER_FIRE_ALARM" }
  | { type: "TRIGGER_FAULT" }
  | { type: "TRIGGER_DISABLEMENT" }
  | { type: "TRIGGER_TEST_MODE" }
  | { type: "CLEAR_TO_NORMAL" }
  | { type: "ACKNOWLEDGE_EVENT"; eventId?: string }
  | { type: "SILENCE_BUZZER" }
  | { type: "SILENCE_SOUNDERS" }
  | { type: "RESET_PANEL" }
  | { type: "RESET_SELECTED_EVENT"; eventId?: string }
  | { type: "RESET_EVENT_CATEGORY"; eventType: EventType }
  | { type: "RESET_ALL_RESETTABLE" }
  | { type: "OPEN_MENU"; menuId?: PanelMenuId; nodeId?: string }
  | { type: "NAVIGATE_MENU_NODE"; nodeId: string }
  | { type: "SELECT_HIGHLIGHTED_MENU_ITEM" }
  | { type: "OPEN_EVENT_LIST"; menuId?: PanelMenuId; eventType?: EventType }
  | { type: "OPEN_EVENT_DETAILS"; eventId?: string }
  | { type: "GO_BACK" }
  | { type: "OPEN_LOGIN"; message?: string; pendingMenuNodeId?: string }
  | { type: "LOGIN_ACCESS_LEVEL"; accessLevel: AccessLevel }
  | { type: "LOGOUT" }
  | { type: "TOGGLE_DAY_NIGHT"; mode?: "day" | "night" }
  | { type: "COMPLETE_CHECKLIST_ITEM"; itemId: string }
  | { type: "RUN_SCENARIO"; scenarioId: string }
  | { type: "PRESS_KEYPAD"; key: string }
  | { type: "BYPASS_SELECTED_EVENT"; eventId?: string }
  | { type: "UNBYPASS_ELEMENT"; elementKey: string }
  | { type: "BLOCK_SELECTED_EVENT"; eventId?: string }
  | { type: "UNBLOCK_ELEMENT"; elementKey: string };

const logLimit = 120;

const standaloneEventTemplates: Record<
  "TRIGGER_FIRE_ALARM" | "TRIGGER_FAULT" | "TRIGGER_DISABLEMENT" | "TRIGGER_TEST_MODE",
  PanelEventTemplate
> = {
  TRIGGER_FIRE_ALARM: {
    type: "fire",
    severity: "high",
    zone: "Zone 2",
    element: "Smoke detector",
    address: "2.014",
    message: "FIRE ALARM - Smoke detector corridor floor 2",
    acknowledged: false,
    resettable: true,
  },
  TRIGGER_FAULT: {
    type: "fault",
    severity: "medium",
    zone: "Output group 1",
    element: "Sounder circuit",
    address: "OUT-01",
    message: "FAULT - Signaling device line open circuit",
    acknowledged: false,
    resettable: true,
  },
  TRIGGER_DISABLEMENT: {
    type: "disablement",
    severity: "medium",
    zone: "Zone 3",
    element: "Detector group",
    address: "3.xxx",
    message: "DISABLEMENT - Detector group disabled for maintenance",
    acknowledged: false,
    resettable: false,
  },
  TRIGGER_TEST_MODE: {
    type: "test",
    severity: "low",
    zone: "Zone 4",
    message: "TEST MODE - Zone 4 under maintenance",
    acknowledged: false,
    resettable: false,
  },
};

const addOperation = (
  state: PanelState,
  message: string,
  accessLevel = state.accessLevel,
  severity: PanelEvent["severity"] = "low",
): PanelEvent[] => [
  createOperationLog(message, accessLevel, severity),
  ...state.operationLog,
].slice(0, logLimit);

const copyChecklist = (checklist: TrainingChecklistItem[]): TrainingChecklistItem[] =>
  checklist.map((item) => ({ ...item }));

const completeChecklistItems = (
  checklist: TrainingChecklistItem[],
  itemIds: string[],
): TrainingChecklistItem[] =>
  checklist.map((item) =>
    itemIds.includes(item.id) ? { ...item, completed: true } : item,
  );

const selectedEventForType = (
  events: PanelEvent[],
  eventType?: EventType,
): PanelEvent | undefined => {
  const visibleEvents = eventType
    ? events.filter((event) => event.type === eventType)
    : events;

  return getPrioritizedEvent(visibleEvents.length > 0 ? visibleEvents : events);
};

const menuChecklistIds = (menuId?: PanelMenuId): string[] => {
  if (menuId === "alarms") {
    return ["open-alarm-list", "open-event-list"];
  }

  if (menuId === "faults" || menuId === "disablements" || menuId === "tests") {
    return ["open-event-list"];
  }

  return [];
};

const createEvents = (templates: PanelEventTemplate[]): PanelEvent[] =>
  templates.map((template) => createPanelEvent(template));

const eventStateFlags = (events: PanelEvent[]) => {
  const hasFire = events.some((event) => event.type === "fire");

  return {
    soundersActive: hasFire,
    transmissionActive: hasFire,
  };
};

const recalculateAfterEvents = (state: PanelState, activeEvents: PanelEvent[]): PanelState => {
  const flags = eventStateFlags(activeEvents);
  const selectedEventStillActive = activeEvents.some((event) => event.id === state.selectedEventId);

  return {
    ...state,
    activeEvents,
    mode: deriveModeFromEvents(activeEvents),
    soundersActive: flags.soundersActive && state.soundersActive,
    transmissionActive: flags.transmissionActive,
    selectedEventId: selectedEventStillActive
      ? state.selectedEventId
      : getPrioritizedEvent(activeEvents)?.id,
  };
};

const pushNavigation = (state: PanelState) =>
  [...state.navigationStack, createNavigationEntry(state)].slice(-20);

const enterScreen = (
  state: PanelState,
  next: Partial<Pick<
    PanelState,
    | "currentScreen"
    | "selectedMenu"
    | "selectedMenuNodeId"
    | "selectedEventCategory"
    | "selectedEventId"
    | "checklist"
    | "supportHint"
    | "loginMessage"
    | "pendingMenuNodeId"
  >>,
  logMessage?: string,
): PanelState => ({
  ...state,
  ...next,
  navigationStack: pushNavigation(state),
  operationLog: logMessage ? addOperation(state, logMessage) : state.operationLog,
});

const requireAccessOrNavigate = (
  state: PanelState,
  node: MenuNode,
): PanelState | undefined => {
  if (canAccessMenuNode(node, state.accessLevel)) {
    return undefined;
  }

  return enterScreen(
    state,
    {
      currentScreen: "login",
      selectedMenu: "login",
      selectedMenuNodeId: "login-logout",
      pendingMenuNodeId: node.id,
      loginMessage: "Higher access level required",
      supportHint: "Higher access level required",
    },
    `Access level ${node.requiredAccess} required for ${node.label}`,
  );
};

const resetEvents = (
  state: PanelState,
  predicate: (event: PanelEvent) => boolean,
  message: string,
): PanelState => {
  if (state.accessLevel < 2) {
    return enterScreen(
      state,
      {
        currentScreen: "login",
        selectedMenu: "login",
        selectedMenuNodeId: "login-logout",
        pendingMenuNodeId: "reset",
        loginMessage: "Higher access level required",
        supportHint: "Login required for reset.",
      },
      "Attempted reset without access level 2",
    );
  }

  const activeEvents = state.activeEvents.filter((event) => !predicate(event));
  const flags = eventStateFlags(activeEvents);
  const noActiveEvents = activeEvents.length === 0;

  return {
    ...state,
    activeEvents,
    mode: deriveModeFromEvents(activeEvents),
    buzzerMuted: false,
    soundersActive: flags.soundersActive,
    transmissionActive: flags.transmissionActive,
    selectedEventId: noActiveEvents ? undefined : getPrioritizedEvent(activeEvents)?.id,
    selectedEventCategory: noActiveEvents ? undefined : state.selectedEventCategory,
    selectedMenu: noActiveEvents ? "home" : state.selectedMenu,
    selectedMenuNodeId: noActiveEvents ? rootMenuNodeId : state.selectedMenuNodeId,
    currentScreen: noActiveEvents ? "home" : state.currentScreen,
    checklist: completeChecklistItems(state.checklist, ["reset-panel"]),
    supportHint: noActiveEvents
      ? "Panel returned to simulated normal condition."
      : `${message}. Remaining non-resettable events are still active.`,
    operationLog: addOperation(state, message),
  };
};

const executeMenuAction = (
  state: PanelState,
  node: MenuNode,
  action: MenuAction,
): PanelState => {
  switch (action.type) {
    case "openHome":
      return enterScreen(
        state,
        {
          currentScreen: "home",
          selectedMenu: "home",
          selectedMenuNodeId: node.id,
          selectedEventCategory: undefined,
          supportHint: "Opened home screen.",
        },
        "Opened home screen",
      );

    case "openEventList": {
      const selectedEvent = selectedEventForType(state.activeEvents, action.eventType);

      return enterScreen(
        state,
        {
          currentScreen: "eventList",
          selectedMenu: action.menuId,
          selectedMenuNodeId: node.id,
          selectedEventCategory: action.eventType,
          selectedEventId: selectedEvent?.id,
          checklist: completeChecklistItems(state.checklist, menuChecklistIds(action.menuId)),
          supportHint: selectedEvent
            ? `Opened ${node.label}. First relevant event is selected.`
            : `Opened ${node.label}. No matching events are active.`,
        },
        `Opened ${node.label}`,
      );
    }

    case "openView":
    case "placeholder":
      return enterScreen(
        state,
        {
          currentScreen: action.screen,
          selectedMenu: action.menuId,
          selectedMenuNodeId: node.id,
          supportHint: node.warning ?? `Opened ${node.label}.`,
        },
        `Opened ${node.label}`,
      );

    case "toggleDayNight": {
      const dayNightMode = state.dayNightMode === "day" ? "night" : "day";
      return {
        ...state,
        dayNightMode,
        selectedMenuNodeId: node.id,
        supportHint: `Switched to ${dayNightMode} mode.`,
        operationLog: addOperation(state, `Switched to ${dayNightMode} mode`),
      };
    }

    case "loginLogout":
      return state.accessLevel > 1
        ? panelReducer(state, { type: "LOGOUT" })
        : enterScreen(
            state,
            {
              currentScreen: "login",
              selectedMenu: "login",
              selectedMenuNodeId: node.id,
              loginMessage: "Select a simulated access level",
              supportHint: "Select simulated operator access level 2, 3 or 4.",
            },
            "Opened login screen",
          );

    case "resetCategory":
      return resetEvents(
        state,
        (event) => event.type === action.eventType && event.resettable,
        `Reset all ${action.eventType} resettable messages`,
      );

    case "resetAllResettable":
      return resetEvents(
        state,
        (event) => event.resettable,
        "Reset all resettable events",
      );

    default:
      return state;
  }
};

const navigateMenuNode = (state: PanelState, nodeId: string): PanelState => {
  const node = getMenuNode(nodeId);
  const accessBlockedState = requireAccessOrNavigate(state, node);

  if (accessBlockedState) {
    return accessBlockedState;
  }

  if (node.children && node.children.length > 0) {
    return enterScreen(
      state,
      {
        currentScreen: "mainMenu",
        selectedMenu: node.action?.type === "openView" ? node.action.menuId : state.selectedMenu,
        selectedMenuNodeId: node.id,
        supportHint: node.warning ?? `Opened ${node.label} menu.`,
      },
      `Opened ${node.label} menu`,
    );
  }

  if (node.action) {
    return executeMenuAction(state, node, node.action);
  }

  return enterScreen(
    state,
    {
      currentScreen: "mainMenu",
      selectedMenuNodeId: node.id,
      supportHint: `Opened ${node.label}.`,
    },
    `Opened ${node.label}`,
  );
};

const addTriggeredEvent = (
  state: PanelState,
  eventTemplate: PanelEventTemplate,
  message: string,
): PanelState => {
  const eventKey = getElementKey(eventTemplate);

  if (state.blockedElementIds.includes(eventKey)) {
    return {
      ...state,
      supportHint: `Scenario suppressed because ${eventTemplate.address ?? eventTemplate.element ?? "the element"} is blocked.`,
      operationLog: addOperation(state, `Suppressed blocked event: ${message}`, state.accessLevel, "medium"),
    };
  }

  const event = createPanelEvent(eventTemplate);
  const activeEvents = [event, ...state.activeEvents];
  const flags = eventStateFlags(activeEvents);

  return {
    ...state,
    activeEvents,
    eventHistory: [event, ...state.eventHistory].slice(0, logLimit),
    mode: deriveModeFromEvents(activeEvents),
    buzzerMuted: false,
    soundersActive: flags.soundersActive,
    transmissionActive: flags.transmissionActive,
    selectedEventId: event.id,
    supportHint: message,
    operationLog: addOperation(state, message),
  };
};

export const panelReducer = (state: PanelState, action: PanelAction): PanelState => {
  switch (action.type) {
    case "SELECT_PROFILE": {
      const profile = getPanelProfile(action.profileId);

      return {
        ...state,
        selectedProfileId: profile.id,
        accessLevel: profile.defaultAccessLevel,
        supportHint: `Selected ${profile.displayName}.`,
        operationLog: addOperation(state, `Selected profile ${profile.displayName}`),
      };
    }

    case "TRIGGER_FIRE_ALARM":
    case "TRIGGER_FAULT":
    case "TRIGGER_DISABLEMENT":
    case "TRIGGER_TEST_MODE":
      return addTriggeredEvent(
        state,
        standaloneEventTemplates[action.type],
        standaloneEventTemplates[action.type].message,
      );

    case "CLEAR_TO_NORMAL":
      return {
        ...state,
        mode: "normal",
        buzzerMuted: false,
        soundersActive: false,
        transmissionActive: false,
        activeEvents: [],
        selectedMenu: "home",
        selectedMenuNodeId: rootMenuNodeId,
        selectedEventCategory: undefined,
        selectedEventId: undefined,
        currentScreen: "home",
        navigationStack: [],
        pendingMenuNodeId: undefined,
        loginMessage: undefined,
        supportHint: "System is in simulated normal condition.",
        checklist: state.checklist.map((item) => ({ ...item, completed: false })),
        operationLog: addOperation(state, "Cleared simulator to normal standby"),
      };

    case "ACKNOWLEDGE_EVENT": {
      const eventId = action.eventId ?? state.selectedEventId ?? getPrioritizedEvent(state.activeEvents)?.id;

      if (!eventId) {
        return {
          ...state,
          supportHint: "No event selected to acknowledge.",
          operationLog: addOperation(state, "Acknowledge pressed without selected event"),
        };
      }

      return {
        ...state,
        activeEvents: state.activeEvents.map((event) =>
          event.id === eventId ? { ...event, acknowledged: true } : event,
        ),
        mode: state.activeEvents.some((event) => event.type === "fire")
          ? "alarmAcknowledged"
          : state.mode,
        selectedEventId: eventId,
        supportHint: "Selected event acknowledged in simulator.",
        operationLog: addOperation(state, "Acknowledged selected event"),
      };
    }

    case "SILENCE_BUZZER":
      return {
        ...state,
        buzzerMuted: true,
        checklist: completeChecklistItems(state.checklist, ["silence-buzzer"]),
        supportHint: "Internal buzzer silenced. Active events remain on the display.",
        operationLog: addOperation(state, "Silenced internal buzzer"),
      };

    case "SILENCE_SOUNDERS":
      if (state.accessLevel < 2) {
        return enterScreen(
          state,
          {
            currentScreen: "login",
            selectedMenu: "login",
            selectedMenuNodeId: "login-logout",
            pendingMenuNodeId: "reset",
            loginMessage: "Higher access level required",
            supportHint: "Higher access level required",
          },
          "Attempted to silence sounders without access level 2",
        );
      }

      return {
        ...state,
        soundersActive: false,
        mode: state.activeEvents.some((event) => event.type === "fire") ? "silenced" : state.mode,
        checklist: completeChecklistItems(state.checklist, ["silence-sounders"]),
        supportHint: "Sounders silenced in simulator. Alarm event remains active until reset.",
        operationLog: addOperation(state, "Silenced sounders"),
      };

    case "RESET_PANEL":
    case "RESET_ALL_RESETTABLE":
      return resetEvents(state, (event) => event.resettable, "Reset all resettable events");

    case "RESET_SELECTED_EVENT": {
      const eventId = action.eventId ?? state.selectedEventId ?? getPrioritizedEvent(state.activeEvents)?.id;
      return resetEvents(
        state,
        (event) => event.id === eventId && event.resettable,
        "Reset selected event",
      );
    }

    case "RESET_EVENT_CATEGORY":
      return resetEvents(
        state,
        (event) => event.type === action.eventType && event.resettable,
        `Reset all ${action.eventType} resettable messages`,
      );

    case "OPEN_MENU": {
      const nodeId = action.nodeId ?? menuIdToNodeId(action.menuId ?? "home");
      const node = getMenuNode(nodeId);

      if (node.id === rootMenuNodeId && action.menuId === "home") {
        return enterScreen(
          state,
          {
            currentScreen: "mainMenu",
            selectedMenu: "home",
            selectedMenuNodeId: rootMenuNodeId,
            supportHint: "Opened main menu.",
          },
          "Opened main menu",
        );
      }

      return navigateMenuNode(state, nodeId);
    }

    case "NAVIGATE_MENU_NODE":
      return navigateMenuNode(state, action.nodeId);

    case "SELECT_HIGHLIGHTED_MENU_ITEM": {
      if (state.currentScreen === "eventDetails") {
        return panelReducer(state, { type: "ACKNOWLEDGE_EVENT" });
      }

      const node = getMenuNode(state.selectedMenuNodeId);
      const firstChild = node.children?.[0];

      if (state.currentScreen === "mainMenu" && firstChild) {
        return navigateMenuNode(state, firstChild);
      }

      if (state.currentScreen === "eventList") {
        return panelReducer(state, { type: "OPEN_EVENT_DETAILS" });
      }

      return {
        ...state,
        supportHint: "OK pressed. Select a visible menu item or event first.",
        operationLog: addOperation(state, "Pressed OK"),
      };
    }

    case "OPEN_EVENT_LIST": {
      const menuId = action.menuId ?? eventTypeToMenuId(action.eventType ?? "fire");
      const eventType = action.eventType ?? eventTypesForMenu(menuId)[0];
      const selectedEvent = selectedEventForType(state.activeEvents, eventType);
      const nodeId = menuIdToNodeId(menuId);

      return enterScreen(
        state,
        {
          selectedMenu: menuId,
          selectedMenuNodeId: nodeId,
          selectedEventCategory: eventType,
          selectedEventId: selectedEvent?.id,
          currentScreen: "eventList",
          checklist: completeChecklistItems(state.checklist, menuChecklistIds(menuId)),
          supportHint: selectedEvent
            ? `Opened ${menuId} list. First relevant event is selected.`
            : `Opened ${menuId} list. No matching events are active.`,
        },
        `Opened ${menuId} event list`,
      );
    }

    case "OPEN_EVENT_DETAILS": {
      const eventId = action.eventId ?? state.selectedEventId ?? getPrioritizedEvent(state.activeEvents)?.id;

      return enterScreen(
        state,
        {
          selectedEventId: eventId,
          currentScreen: "eventDetails",
          checklist: completeChecklistItems(state.checklist, ["open-event-details"]),
          supportHint: eventId
            ? "Opened event details. Read zone, address and message aloud for support."
            : "No event details available.",
        },
        "Opened event details",
      );
    }

    case "GO_BACK": {
      const previous = state.navigationStack[state.navigationStack.length - 1];

      if (!previous) {
        return {
          ...state,
          currentScreen: "home",
          selectedMenu: "home",
          selectedMenuNodeId: rootMenuNodeId,
          supportHint: "Returned to home screen.",
          operationLog: addOperation(state, "Pressed Back"),
        };
      }

      return {
        ...state,
        ...previous,
        navigationStack: state.navigationStack.slice(0, -1),
        supportHint: "Returned to the previous simulator screen.",
        operationLog: addOperation(state, "Pressed Back"),
      };
    }

    case "OPEN_LOGIN":
      return enterScreen(
        state,
        {
          currentScreen: "login",
          selectedMenu: "login",
          selectedMenuNodeId: "login-logout",
          pendingMenuNodeId: action.pendingMenuNodeId,
          loginMessage: action.message ?? "Select a simulated access level",
          supportHint: action.message ?? "Select simulated operator access level 2, 3 or 4.",
        },
        "Opened login screen",
      );

    case "LOGIN_ACCESS_LEVEL": {
      const nextState: PanelState = {
        ...state,
        accessLevel: action.accessLevel,
        loginMessage: undefined,
        checklist: completeChecklistItems(
          state.checklist,
          action.accessLevel >= 2 ? ["login-level-2"] : [],
        ),
        supportHint: `Logged in at access level ${action.accessLevel}.`,
        operationLog: addOperation(state, `Logged in at access level ${action.accessLevel}`, action.accessLevel),
      };

      if (state.pendingMenuNodeId && canAccessMenuNode(getMenuNode(state.pendingMenuNodeId), action.accessLevel)) {
        return navigateMenuNode(
          { ...nextState, pendingMenuNodeId: undefined, navigationStack: state.navigationStack },
          state.pendingMenuNodeId,
        );
      }

      return {
        ...nextState,
        currentScreen: "home",
        selectedMenu: "home",
        selectedMenuNodeId: rootMenuNodeId,
        pendingMenuNodeId: undefined,
      };
    }

    case "LOGOUT": {
      const profile = getPanelProfile(state.selectedProfileId);

      return {
        ...state,
        accessLevel: profile.defaultAccessLevel,
        currentScreen: "home",
        selectedMenu: "home",
        selectedMenuNodeId: rootMenuNodeId,
        pendingMenuNodeId: undefined,
        loginMessage: undefined,
        supportHint: "Logged out. Access level returned to 1.",
        operationLog: addOperation(state, "Logged out"),
      };
    }

    case "TOGGLE_DAY_NIGHT": {
      if (state.accessLevel < 2) {
        return enterScreen(
          state,
          {
            currentScreen: "login",
            selectedMenu: "login",
            selectedMenuNodeId: "login-logout",
            pendingMenuNodeId: "day-night",
            loginMessage: "Higher access level required",
            supportHint: "Higher access level required",
          },
          "Attempted day/night switch without access level 2",
        );
      }

      const dayNightMode = action.mode ?? (state.dayNightMode === "day" ? "night" : "day");

      return {
        ...state,
        dayNightMode,
        currentScreen: "dayNight",
        selectedMenu: "dayNight",
        selectedMenuNodeId: "day-night",
        supportHint: `Switched to ${dayNightMode} mode.`,
        operationLog: addOperation(state, `Switched to ${dayNightMode} mode`),
      };
    }

    case "COMPLETE_CHECKLIST_ITEM":
      return {
        ...state,
        checklist: completeChecklistItems(state.checklist, [action.itemId]),
      };

    case "RUN_SCENARIO": {
      const scenario = scenarioById[action.scenarioId];

      if (!scenario) {
        return {
          ...state,
          supportHint: "Scenario was not found.",
          operationLog: addOperation(state, `Attempted to run missing scenario ${action.scenarioId}`),
        };
      }

      const createdEvents = createEvents(scenario.events);
      const activeEvents = createdEvents.filter(
        (event) => !state.blockedElementIds.includes(getElementKey(event)),
      );
      const suppressedCount = createdEvents.length - activeEvents.length;
      const flags = eventStateFlags(activeEvents);

      return {
        ...state,
        activeEvents,
        eventHistory: [...activeEvents, ...state.eventHistory].slice(0, logLimit),
        mode: deriveModeFromEvents(activeEvents),
        buzzerMuted: false,
        soundersActive: flags.soundersActive,
        transmissionActive: flags.transmissionActive,
        selectedMenu: "home",
        selectedMenuNodeId: rootMenuNodeId,
        selectedEventCategory: undefined,
        selectedEventId: getPrioritizedEvent(activeEvents)?.id,
        currentScreen: "home",
        navigationStack: [],
        supportHint: suppressedCount > 0
          ? `${scenario.supportHint} ${suppressedCount} blocked event(s) suppressed.`
          : scenario.supportHint,
        checklist: copyChecklist(scenario.checklist),
        operationLog: addOperation(state, `Started scenario: ${scenario.title}`),
      };
    }

    case "PRESS_KEYPAD":
      return {
        ...state,
        supportHint: `Key ${action.key} pressed. Numeric input is decorative in this MVP.`,
        operationLog: addOperation(state, `Pressed keypad ${action.key}`),
      };

    case "BYPASS_SELECTED_EVENT": {
      if (state.accessLevel < 2) {
        return panelReducer(state, {
          type: "OPEN_LOGIN",
          message: "Higher access level required",
          pendingMenuNodeId: "bypass",
        });
      }

      const event = state.activeEvents.find(
        (activeEvent) => activeEvent.id === (action.eventId ?? state.selectedEventId),
      ) ?? getPrioritizedEvent(state.activeEvents);

      if (!event) {
        return {
          ...state,
          supportHint: "No simulated event selected for bypass.",
          operationLog: addOperation(state, "Attempted bypass without selected event"),
        };
      }

      const elementKey = getElementKey(event);

      return {
        ...state,
        bypassedElementIds: Array.from(new Set([...state.bypassedElementIds, elementKey])),
        supportHint: `Simulated bypass active for ${event.address ?? event.element ?? event.zone}.`,
        operationLog: addOperation(state, `Bypassed simulated element ${event.address ?? event.element ?? elementKey}`),
      };
    }

    case "UNBYPASS_ELEMENT":
      return {
        ...state,
        bypassedElementIds: state.bypassedElementIds.filter((elementKey) => elementKey !== action.elementKey),
        supportHint: `Simulated bypass removed for ${action.elementKey}.`,
        operationLog: addOperation(state, `Removed bypass ${action.elementKey}`),
      };

    case "BLOCK_SELECTED_EVENT": {
      if (state.accessLevel < 2) {
        return panelReducer(state, {
          type: "OPEN_LOGIN",
          message: "Higher access level required",
          pendingMenuNodeId: "block",
        });
      }

      const event = state.activeEvents.find(
        (activeEvent) => activeEvent.id === (action.eventId ?? state.selectedEventId),
      ) ?? getPrioritizedEvent(state.activeEvents);

      if (!event) {
        return {
          ...state,
          supportHint: "No simulated event selected for blocking.",
          operationLog: addOperation(state, "Attempted block without selected event"),
        };
      }

      const elementKey = getElementKey(event);

      return {
        ...state,
        blockedElementIds: Array.from(new Set([...state.blockedElementIds, elementKey])),
        supportHint: `Simulated block active for ${event.address ?? event.element ?? event.zone}. Matching scenarios will be suppressed.`,
        operationLog: addOperation(state, `Blocked simulated element ${event.address ?? event.element ?? elementKey}`),
      };
    }

    case "UNBLOCK_ELEMENT":
      return {
        ...state,
        blockedElementIds: state.blockedElementIds.filter((elementKey) => elementKey !== action.elementKey),
        supportHint: `Simulated block removed for ${action.elementKey}.`,
        operationLog: addOperation(state, `Removed block ${action.elementKey}`),
      };

    default:
      return state;
  }
};
