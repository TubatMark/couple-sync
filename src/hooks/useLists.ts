"use client";

import { useState, useEffect, useCallback } from "react";
import { useConvex } from "@/lib/convex";
import { api } from "@/convex/_generated/api";
import { ListWithItems } from "@/types";

// Demo mode - set to true to use mock data without Convex
const DEMO_MODE = true;

// Cast api to any to bypass type issues until Convex is properly configured
const apiAny = api as any;

// Demo lists data - using any to bypass Id type issues in demo mode
const demoLists: ListWithItems[] = [
  {
    _id: "demo-groceries" as any,
    userId: "demo-user" as any,
    name: "Groceries",
    type: "groceries",
    isShared: true,
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now(),
    items: [
      {
        _id: "item-1" as any,
        listId: "demo-groceries" as any,
        userId: "demo-user" as any,
        text: "Milk",
        completed: false,
        order: 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
      {
        _id: "item-2" as any,
        listId: "demo-groceries" as any,
        userId: "demo-user" as any,
        text: "Eggs",
        completed: true,
        order: 1,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
      {
        _id: "item-3" as any,
        listId: "demo-groceries" as any,
        userId: "demo-user" as any,
        text: "Bread",
        completed: false,
        order: 2,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
    ],
  },
  {
    _id: "demo-todos" as any,
    userId: "demo-user" as any,
    name: "To-Do",
    type: "todos",
    isShared: false,
    createdAt: Date.now() - 172800000,
    updatedAt: Date.now(),
    items: [
      {
        _id: "item-4" as any,
        listId: "demo-todos" as any,
        userId: "demo-user" as any,
        text: "Call landlord",
        completed: false,
        order: 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
      {
        _id: "item-5" as any,
        listId: "demo-todos" as any,
        userId: "demo-user" as any,
        text: "Pay bills",
        completed: true,
        order: 1,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
    ],
  },
];

let demoListsInitialized = false;

export function useLists() {
  const [lists, setLists] = useState<ListWithItems[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all lists for user
  const fetchLists = useCallback(
    async (userId: string) => {
      setLoading(true);
      setError(null);

      if (DEMO_MODE) {
        // Demo mode - return mock data
        await new Promise((resolve) => setTimeout(resolve, 500));
        if (!demoListsInitialized) {
          demoListsInitialized = true;
        }
        setLists(demoLists);
        setLoading(false);
        return;
      }

      try {
        const convex = useConvex();
        const result = await convex.query(apiAny.lists.getLists, { userId });

        // Fetch items for each list
        const listsWithItems = await Promise.all(
          result.map(async (list: { _id: string }) => {
            const listWithItems = await convex.query(apiAny.lists.getListWithItems, {
              listId: list._id,
            });
            return listWithItems;
          })
        );

        setLists(listsWithItems.filter((l): l is ListWithItems => l !== null));
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to fetch lists";
        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [DEMO_MODE]
  );

  // Create a new list
  const createList = useCallback(
    async (
      userId: string,
      partnerId: string | undefined,
      name: string,
      type: "groceries" | "todos"
    ) => {
      if (DEMO_MODE) {
        // Demo mode - create local list
        const newList: ListWithItems = {
          _id: `list-${Date.now()}` as any,
          userId: userId as any,
          partnerId: partnerId as any,
          name,
          type,
          isShared: !!partnerId,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          items: [],
        };
        setLists((prev) => [...prev, newList]);
        return newList._id;
      }

      try {
        const convex = useConvex();
        const result = await convex.mutation(apiAny.lists.createList, {
          userId,
          partnerId,
          name,
          type,
        });
        return result.listId;
      } catch (err) {
        console.error("Error creating list:", err);
        throw err;
      }
    },
    [DEMO_MODE]
  );

  // Add item to list
  const addItem = useCallback(
    async (listId: string, userId: string, text: string) => {
      if (DEMO_MODE) {
        // Demo mode - add local item
        const newItem = {
          _id: `item-${Date.now()}` as any,
          listId: listId as any,
          userId: userId as any,
          text,
          completed: false,
          order: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        setLists((prev) =>
          prev.map((list) =>
            list._id === listId
              ? { ...list, items: [newItem, ...list.items], updatedAt: Date.now() }
              : list
          ) as ListWithItems[]
        );
        return;
      }

      try {
        const convex = useConvex();
        await convex.mutation(apiAny.lists.addListItem, { listId, userId, text });
      } catch (err) {
        console.error("Error adding item:", err);
        throw err;
      }
    },
    [DEMO_MODE]
  );

  // Toggle item completion
  const toggleItem = useCallback(
    async (itemId: string, completed: boolean) => {
      if (DEMO_MODE) {
        // Demo mode - toggle local item
        setLists((prev) =>
          prev.map((list) => ({
            ...list,
            items: list.items.map((item) =>
              item._id === itemId ? { ...item, completed, updatedAt: Date.now() } : item
            ),
            updatedAt: Date.now(),
          })) as ListWithItems[]
        );
        return;
      }

      try {
        const convex = useConvex();
        await convex.mutation(apiAny.lists.toggleListItem, { itemId, completed });
      } catch (err) {
        console.error("Error toggling item:", err);
        throw err;
      }
    },
    [DEMO_MODE]
  );

  // Update item text
  const updateItem = useCallback(
    async (itemId: string, text: string) => {
      if (DEMO_MODE) {
        // Demo mode - update local item
        setLists((prev) =>
          prev.map((list) => ({
            ...list,
            items: list.items.map((item) =>
              item._id === itemId ? { ...item, text, updatedAt: Date.now() } : item
            ),
            updatedAt: Date.now(),
          })) as ListWithItems[]
        );
        return;
      }

      try {
        const convex = useConvex();
        await convex.mutation(apiAny.lists.updateListItem, { itemId, text });
      } catch (err) {
        console.error("Error updating item:", err);
        throw err;
      }
    },
    [DEMO_MODE]
  );

  // Delete item
  const deleteItem = useCallback(
    async (itemId: string) => {
      if (DEMO_MODE) {
        // Demo mode - delete local item
        setLists((prev) =>
          prev.map((list) => ({
            ...list,
            items: list.items.filter((item) => item._id !== itemId),
            updatedAt: Date.now(),
          })) as ListWithItems[]
        );
        return;
      }

      try {
        const convex = useConvex();
        await convex.mutation(apiAny.lists.deleteListItem, { itemId });
      } catch (err) {
        console.error("Error deleting item:", err);
        throw err;
      }
    },
    [DEMO_MODE]
  );

  // Delete list
  const deleteList = useCallback(
    async (listId: string) => {
      if (DEMO_MODE) {
        // Demo mode - delete local list
        setLists((prev) => prev.filter((l) => l._id !== listId));
        return;
      }

      try {
        const convex = useConvex();
        await convex.mutation(apiAny.lists.deleteList, { listId });
        setLists((prev) => prev.filter((l) => l._id !== listId));
      } catch (err) {
        console.error("Error deleting list:", err);
        throw err;
      }
    },
    [DEMO_MODE]
  );

  return {
    lists,
    loading,
    error,
    fetchLists,
    createList,
    addItem,
    toggleItem,
    updateItem,
    deleteItem,
    deleteList,
  };
}
