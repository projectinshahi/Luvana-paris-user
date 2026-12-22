"use client";

// Which product variants are in the signed-in visitor's wishlist, shared by every heart and
// the wishlist drawer. A module store read through useSyncExternalStore: no provider, one
// fetch per sign-in, and every view re-renders together when anything changes.
import { useSyncExternalStore } from "react";
import type { AxiosError } from "axios";
import { toast } from "react-toastify";
import api from "@/lib/axios";

type Saved = ReadonlyMap<string, string>; // variant id → wishlist item id ("" while being added)
type Item = { _id: string; variant?: { _id: string } | null };

const EMPTY: Saved = new Map();
let saved: Saved = EMPTY;
let loadedFor: string | null = null; // the token `saved` was loaded for
const listeners = new Set<() => void>();

const publish = (next: Saved) => {
  saved = next;
  for (const listener of listeners) listener();
};
const edit = (change: (m: Map<string, string>) => void) => {
  const next = new Map(saved);
  change(next);
  publish(next);
};

/** Replace the store with a list fetched from the server. */
export const setWishlist = (items: Item[]) =>
  publish(new Map(items.flatMap((i) => (i.variant?._id ? [[i.variant._id, i._id] as const] : []))));

/** Forget a wishlist item removed elsewhere (the drawer). */
export const forgetWishlistItem = (itemId: string) =>
  edit((m) => {
    for (const [variant, id] of m) if (id === itemId) m.delete(variant);
  });

/** Load once per sign-in and clear on sign-out; cheap to call whenever auth may have changed. */
export async function syncWishlist() {
  const token = localStorage.getItem("token");
  if (token === loadedFor) return;
  loadedFor = token;
  if (!token) return publish(EMPTY);
  try {
    const res = await api.get("/user/wishlist");
    if (loadedFor === token) setWishlist(res.data?.items ?? []);
  } catch {
    loadedFor = null; // retry on the next call
  }
}

/** Add or remove a variant. The heart changes at once; a failed request puts it back. */
export async function toggleWishlist(variantId: string, isAr: boolean) {
  if (!localStorage.getItem("token")) {
    toast.info(isAr ? "يرجى تسجيل الدخول لحفظ المنتجات" : "Please login to save items");
    return;
  }
  const itemId = saved.get(variantId);
  if (itemId === "") return; // an add for this variant is still on its way

  if (itemId === undefined) {
    edit((m) => m.set(variantId, ""));
    try {
      const res = await api.post("/user/wishlist", { variant: variantId });
      edit((m) => m.set(variantId, res.data.wishlistItem._id));
    } catch (err) {
      if ((err as AxiosError).response?.status === 409) {
        // Already saved (another tab or device): reload to learn its id.
        loadedFor = null;
        await syncWishlist();
        if (saved.get(variantId) !== "") return;
      }
      edit((m) => m.delete(variantId));
      toast.error(isAr ? "تعذر الحفظ في المفضلة" : "Couldn't save to wishlist");
    }
    return;
  }

  edit((m) => m.delete(variantId));
  try {
    await api.delete(`/user/wishlist/${itemId}`);
  } catch (err) {
    if ((err as AxiosError).response?.status === 404) return; // already gone
    edit((m) => m.set(variantId, itemId));
    toast.error(isAr ? "تعذرت الإزالة من المفضلة" : "Couldn't remove from wishlist");
  }
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** Variant id → wishlist item id for everything saved. */
export const useWishlist = () => useSyncExternalStore(subscribe, () => saved, () => EMPTY);
