/**
 * Free vs Broomer Pro ($1.99 one-time).
 *
 * PAYWALL_HOOK
 * ------------
 * This MVP stores the unlock in localStorage so the owner can test Free and
 * Unlocked immediately. Replace the bodies of `purchasePro` and
 * `restorePurchases` with a real store:
 *
 * - RevenueCat (recommended for Capacitor):
 *     Purchases.configure({ apiKey })
 *     const { customerInfo } = await Purchases.purchasePackage(pkg)
 *     unlocked = customerInfo.entitlements.active["broomer_pro"] != null
 *
 * - Apple StoreKit 2:
 *     const result = await product.purchase()
 *     unlocked = result is a verified transaction for "broomer.pro"
 *
 * - Google Play Billing:
 *     billingClient.launchBillingFlow(activity, params)
 *     unlock on Purchase.PurchaseState.PURCHASED for sku "broomer_pro"
 *
 * - Stripe Checkout (web):
 *     POST /api/checkout -> redirect to session.url
 *     webhook marks the customer as Pro; never trust the client alone
 *
 * After a real store is wired, keep `isProUnlocked()` as the single read
 * path the UI uses, and verify Broiler on the server before calling the LLM.
 */

export const PRO_PRICE_LABEL = "$1.99";
export const PRO_STORAGE_KEY = "broomer_pro";
export const PRO_PRODUCT_ID = "broomer_pro";
export const PRO_CHANGE_EVENT = "broomer-pro";

let memoryUnlocked = false;

export function isProUnlocked(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const stored = window.localStorage.getItem(PRO_STORAGE_KEY);
    if (stored === "1") return true;
    if (stored === "0") return false;
  } catch {
    // Fall through to the in-memory flag when storage is blocked.
  }
  return memoryUnlocked;
}

export function setProUnlocked(unlocked: boolean): void {
  if (typeof window === "undefined") return;
  memoryUnlocked = unlocked;
  try {
    window.localStorage.setItem(PRO_STORAGE_KEY, unlocked ? "1" : "0");
  } catch {
    // Private mode or blocked storage: keep the in-memory UI state only.
  }
  window.dispatchEvent(new Event(PRO_CHANGE_EVENT));
}

export function subscribePro(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(PRO_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(PRO_CHANGE_EVENT, onStoreChange);
  };
}

export async function purchasePro(): Promise<boolean> {
  // PAYWALL_HOOK: swap this demo unlock for RevenueCat / StoreKit /
  // Google Play Billing / Stripe. See the file header.
  setProUnlocked(true);
  return true;
}

export async function restorePurchases(): Promise<boolean> {
  // PAYWALL_HOOK: restore from the store, then persist with setProUnlocked.
  return isProUnlocked();
}
