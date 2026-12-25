export function AdBanner({ visible }: { visible: boolean }) {
  if (!visible) return null;

  return (
    <aside
      className="border-t-2 border-ink bg-paper px-4 py-2"
      aria-label="Advertisement"
    >
      {/*
        AD_SLOT_HOOK
        ------------
        Free users see this banner. Hide it when Bromer Pro is unlocked.

        Capacitor + AdMob:
          import { AdMob, BannerAd } from "@capacitor-community/admob";
          await AdMob.initialize();
          await AdMob.showBanner({
            adId: process.env.NEXT_PUBLIC_ADMOB_BANNER_ID,
            position: BannerAdPosition.BOTTOM_CENTER,
          });

        AdSense (web):
          <ins className="adsbygoogle"
            style={{ display: "block" }}
            data-ad-client="ca-pub-xxxxxxxx"
            data-ad-slot="xxxxxxxxxx"
            data-ad-format="horizontal"
            data-full-width-responsive="true" />
          Load https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js
          and push (adsbygoogle = window.adsbygoogle || []).push({}).

        Keep the slot non-intrusive: one bottom banner, no interstitials on generate.
      */}
      <div className="sticker-sm mx-auto flex h-10 max-w-5xl items-center justify-between rounded-2xl bg-paper-2 px-3 text-xs text-ink-soft">
        <span className="font-display text-[11px] font-extrabold uppercase tracking-[0.16em] text-indigo">
          Ad
        </span>
        <span>Free users see a banner here</span>
      </div>
    </aside>
  );
}
