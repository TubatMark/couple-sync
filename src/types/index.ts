export interface User {
  _id: Id<"users">;
  email: string;
  name?: string;
  partnerId?: Id<"users">;
  pairingCode: string;
  nudgeCount: number;
  lastNudgeDate?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Nudge {
  _id: Id<"nudges">;
  userId: Id<"users">;
  partnerId: Id<"users">;
  timestamp: number;
  synced: boolean;
  direction?: "sent" | "received";
}

export interface List {
  _id: Id<"lists">;
  userId: Id<"users">;
  partnerId?: Id<"users">;
  name: string;
  type: "groceries" | "todos";
  isShared: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface ListItem {
  _id: Id<"listItems">;
  listId: Id<"lists">;
  userId: Id<"users">;
  text: string;
  completed: boolean;
  order: number;
  createdAt: number;
  updatedAt: number;
}

export interface ListWithItems extends List {
  items: ListItem[];
}

export interface SyncQueueItem {
  id: string;
  type: "nudge" | "list_item_add" | "list_item_update" | "list_item_delete";
  data: any;
  timestamp: number;
}

export interface UserData {
  id: string;
  email: string;
  name?: string;
  gender?: "male" | "female" | "non-binary" | "other" | "prefer-not-to-say";
  userId: string;
  isPaired: boolean;
  partnerId?: string;
}

export type Id<T extends string> = string & { __id: T };
