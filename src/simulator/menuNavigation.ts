import { menuTree, rootMenuNodeId } from "./menuTree";
import type { MenuNode, MenuNodeId, NavigationEntry } from "./menuTypes";
import type { AccessLevel, EventType, PanelMenuId, PanelState, ScreenId } from "./types";

export const getMenuNode = (nodeId: MenuNodeId): MenuNode =>
  menuTree[nodeId] ?? menuTree[rootMenuNodeId];

export const getMenuChildren = (nodeId: MenuNodeId): MenuNode[] =>
  (getMenuNode(nodeId).children ?? []).map(getMenuNode);

export const canAccessMenuNode = (node: MenuNode, accessLevel: AccessLevel): boolean =>
  accessLevel >= node.requiredAccess;

export const getBreadcrumb = (nodeId: MenuNodeId): string[] => {
  const crumbs: string[] = [];
  let cursor: MenuNode | undefined = getMenuNode(nodeId);

  while (cursor) {
    crumbs.unshift(cursor.label);
    cursor = cursor.parentId ? menuTree[cursor.parentId] : undefined;
  }

  return crumbs;
};

export const getBreadcrumbLabel = (nodeId: MenuNodeId): string =>
  getBreadcrumb(nodeId).join(" > ");

export const createNavigationEntry = (state: PanelState): NavigationEntry => ({
  currentScreen: state.currentScreen,
  selectedMenu: state.selectedMenu,
  selectedMenuNodeId: state.selectedMenuNodeId,
  selectedEventId: state.selectedEventId,
  selectedEventCategory: state.selectedEventCategory,
});

export const screenForMenuId = (menuId: PanelMenuId): ScreenId => {
  const screens: Partial<Record<PanelMenuId, ScreenId>> = {
    home: "home",
    alarms: "eventList",
    faults: "eventList",
    disablements: "eventList",
    tests: "eventList",
    bypass: "bypass",
    block: "block",
    diagnostics: "diagnostics",
    maintenance: "maintenance",
    monitoring: "controlMonitor",
    controlMonitor: "controlMonitor",
    reset: "resetConfirm",
    login: "login",
    dayNight: "dayNight",
    support: "supportGuide",
    configuration: "configuration",
  };

  return screens[menuId] ?? "mainMenu";
};

export const menuIdToNodeId = (menuId: PanelMenuId): MenuNodeId => {
  const mapping: Partial<Record<PanelMenuId, MenuNodeId>> = {
    home: "home",
    alarms: "alarms",
    faults: "faults",
    disablements: "disablements",
    tests: "maintenance",
    bypass: "bypass",
    block: "block",
    diagnostics: "diagnostics",
    maintenance: "maintenance",
    monitoring: "control-monitor",
    controlMonitor: "control-monitor",
    reset: "reset",
    login: "login-logout",
    dayNight: "day-night",
    support: "support-info",
    configuration: "configuration",
  };

  return mapping[menuId] ?? rootMenuNodeId;
};

export const eventTypesForMenu = (menuId?: PanelMenuId): EventType[] => {
  if (menuId === "alarms") {
    return ["fire"];
  }

  if (menuId === "faults") {
    return ["fault"];
  }

  if (menuId === "disablements") {
    return ["disablement"];
  }

  if (menuId === "tests" || menuId === "maintenance") {
    return ["test"];
  }

  return ["fire", "fault", "disablement", "test"];
};

export const eventTypeToMenuId = (eventType: EventType): PanelMenuId => {
  if (eventType === "fire") {
    return "alarms";
  }

  if (eventType === "fault") {
    return "faults";
  }

  if (eventType === "disablement") {
    return "disablements";
  }

  return "tests";
};
