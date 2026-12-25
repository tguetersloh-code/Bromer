export function AdBanner({ visible }: { visible: boolean }) {
  if (!visible) return null;

  return (
    <aside
      className="sticky bottom-0 z-20 border-t border-line bg-paper-2/95 px-4 py-3 backdrop-blur"
      aria-label="Advertisement"
    >
      {/*
        AD_SLOT_HOOK
        ------------
        Free users see this banner. Hide it when Broomer Pro is unlocked.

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
      <div className="mx-auto flex h-12 max-w-lg items-center justify-between rounded-xl border border-dashed border-line bg-paper px-3 text-xs text-ink-soft">
        <span className="uppercase tracking-[0.16em]">Ad</span>
        <span>Free users see a banner here</span>
      </div>
    </aside>
  );
}
