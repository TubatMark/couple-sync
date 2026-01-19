import { openDB, DBSchema, IDBPDatabase } from "idb";

interface SyncQueueItem {
  id: string;
  type: "nudge" | "list_item_add" | "list_item_update" | "list_item_delete";
  data: any;
  timestamp: number;
}

interface UserData {
  id: string;
  email: string;
  name?: string;
  userId: string;
  isPaired: boolean;
  partnerId?: string;
}

interface CoupleSyncDB extends DBSchema {
  syncQueue: {
    key: string;
    value: SyncQueueItem;
    indexes: { byTimestamp: number };
  };
  userData: {
    key: string;
    value: UserData;
  };
  localLists: {
    key: string;
    value: {
      id: string;
      name: string;
      type: string;
      items: Array<{
        id: string;
        text: string;
        completed: boolean;
        order: number;
      }>;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<CoupleSyncDB>> | null = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<CoupleSyncDB>("couple-sync", 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("syncQueue")) {
          const syncStore = db.createObjectStore("syncQueue", { keyPath: "id" });
          syncStore.createIndex("byTimestamp", "timestamp");
        }
        
        if (!db.objectStoreNames.contains("userData")) {
          db.createObjectStore("userData", { keyPath: "id" });
        }
        
        if (!db.objectStoreNames.contains("localLists")) {
          db.createObjectStore("localLists", { keyPath: "id" });
        }
      },
    });
  }
  return dbPromise;
}

export async function addToSyncQueue(item: SyncQueueItem): Promise<void> {
  const db = await getDB();
  await db.put("syncQueue", item);
}

export async function getSyncQueue(): Promise<SyncQueueItem[]> {
  const db = await getDB();
  return db.getAllFromIndex("syncQueue", "byTimestamp");
}

export async function removeFromSyncQueue(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("syncQueue", id);
}

export async function clearSyncQueue(): Promise<void> {
  const db = await getDB();
  await db.clear("syncQueue");
}

export async function saveUserData(userData: UserData): Promise<void> {
  const db = await getDB();
  await db.put("userData", { ...userData, id: "currentUser" });
}

export async function getUserData(): Promise<UserData | null> {
  const db = await getDB();
  const data = await db.get("userData", "currentUser");
  return data ?? null;
}

export async function clearUserData(): Promise<void> {
  const db = await getDB();
  await db.delete("userData", "currentUser");
}

export async function saveLocalList(list: {
  id: string;
  name: string;
  type: string;
  items: Array<{
    id: string;
    text: string;
    completed: boolean;
    order: number;
  }>;
}): Promise<void> {
  const db = await getDB();
  await db.put("localLists", list);
}

export async function getLocalList(id: string) {
  const db = await getDB();
  return db.get("localLists", id);
}

export async function getAllLocalLists() {
  const db = await getDB();
  return db.getAll("localLists");
}

export async function deleteLocalList(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("localLists", id);
}

export async function clearAllLocalData(): Promise<void> {
  const db = await getDB();
  await db.clear("syncQueue");
  await db.clear("userData");
  await db.clear("localLists");
}
