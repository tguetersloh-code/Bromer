/**
 * Free vs Bromer Pro ($1.99 one-time).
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
 *     unlocked = customerInfo.entitlements.active["bromer_pro"] != null
 *
 * - Apple StoreKit 2:
 *     const result = await product.purchase()
 *     unlocked = result is a verified transaction for "bromer.pro"
 *
 * - Google Play Billing:
 *     billingClient.launchBillingFlow(activity, params)
 *     unlock on Purchase.PurchaseState.PURCHASED for sku "bromer_pro"
 *
 * - Stripe Checkout (web):
 *     POST /api/checkout -> redirect to session.url
 *     webhook marks the customer as Pro; never trust the client alone
 *
 * After a real store is wired, keep `isProUnlocked()` as the single read
 * path the UI uses, and verify Broiler on the server before calling the LLM.
 */

export const PRO_PRICE_LABEL = "$1.99";
export const PRO_STORAGE_KEY = "bromer_pro";
export const PRO_PRODUCT_ID = "bromer_pro";
export const PRO_CHANGE_EVENT = "bromer-pro";

export const BROILER_PASS_KEY = "bromer_broiler_pass";
export const BROILER_PASS_EVENT = "bromer-broiler-pass";
export const REWARDED_AD_SECONDS = 3;

/**
 * REWARDED_AD_HOOK
 * ----------------
 * Free users can watch one rewarded video for 1 Broiler roast.
 * The web MVP simulates that watch with a 3-second preview overlay.
 * Replace `showRewardedAd` with Google AdMob Rewarded Ads after the Capacitor wrap:
 *
 *   import { AdMob, RewardAdPluginEvents } from "@capacitor-community/admob";
 *   await AdMob.initialize();
 *   await AdMob.prepareRewardVideoAd({
 *     adId: process.env.NEXT_PUBLIC_ADMOB_REWARDED_ID,
 *   });
 *   const reward = await AdMob.showRewardVideoAd();
 *   // Grant the pass only when the reward callback fires:
 *   // RewardAdPluginEvents.Rewarded
 *   return reward != null;
 *
 * Do not grant a Broiler pass if the user closes the ad early.
 * Keep `grantBroilerPass()` as the only write path the UI uses after a completed reward.
 */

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

let memoryBroilerPass = 0;

function readBroilerPass(): number {
  if (typeof window === "undefined") return 0;
  try {
    const stored = window.localStorage.getItem(BROILER_PASS_KEY);
    if (stored === "1") return 1;
    if (stored === "0") return 0;
  } catch {
    // Fall through to the in-memory flag when storage is blocked.
  }
  return memoryBroilerPass;
}

function writeBroilerPass(count: number): void {
  if (typeof window === "undefined") return;
  memoryBroilerPass = count > 0 ? 1 : 0;
  try {
    window.localStorage.setItem(BROILER_PASS_KEY, memoryBroilerPass ? "1" : "0");
  } catch {
    // Private mode or blocked storage: keep the in-memory UI state only.
  }
  window.dispatchEvent(new Event(BROILER_PASS_EVENT));
}

export function getBroilerPassCount(): number {
  return readBroilerPass();
}

export function grantBroilerPass(): void {
  writeBroilerPass(1);
}

export function consumeBroilerPass(): boolean {
  if (readBroilerPass() < 1) return false;
  writeBroilerPass(0);
  return true;
}

export function clearBroilerPass(): void {
  writeBroilerPass(0);
}

export function subscribeBroilerPass(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(BROILER_PASS_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(BROILER_PASS_EVENT, onStoreChange);
  };
}

export async function showRewardedAd(
  onTick?: (secondsLeft: number) => void,
): Promise<boolean> {
  // REWARDED_AD_HOOK: swap this preview timer for AdMob rewarded video.
  // Resolve true only after the reward is earned. See the file header.
  for (let secondsLeft = REWARDED_AD_SECONDS; secondsLeft > 0; secondsLeft -= 1) {
    onTick?.(secondsLeft);
    await new Promise((resolve) => {
      window.setTimeout(resolve, 1000);
    });
  }
  onTick?.(0);
  return true;
}
