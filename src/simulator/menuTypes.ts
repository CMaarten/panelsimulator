import type { AccessLevel, EventType, PanelMenuId, ScreenId } from "./types";

export type MenuNodeId = string;

export type MenuAction =
  | { type: "openHome" }
  | { type: "openEventList"; eventType: EventType; menuId: PanelMenuId }
  | { type: "openView"; screen: ScreenId; menuId: PanelMenuId }
  | { type: "toggleDayNight" }
  | { type: "loginLogout" }
  | { type: "resetAllResettable" }
  | { type: "resetCategory"; eventType: EventType }
  | { type: "placeholder"; screen: ScreenId; menuId: PanelMenuId };

export type MenuNode = {
  id: MenuNodeId;
  label: string;
  parentId?: MenuNodeId;
  requiredAccess: AccessLevel;
  description?: string;
  children?: MenuNodeId[];
  action?: MenuAction;
  warning?: string;
};

export type NavigationEntry = {
  currentScreen: ScreenId;
  selectedMenu: PanelMenuId;
  selectedMenuNodeId: MenuNodeId;
  selectedEventId?: string;
  selectedEventCategory?: EventType;
};
