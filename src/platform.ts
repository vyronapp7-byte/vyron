import { useState, useEffect } from "react";

// This marker is inserted at build time only in the two packaged clients.
// file: alone is insufficient because the downloadable HTML is a web entry too.
export function useInstalled() {
  const modes =
    "(display-mode: standalone), (display-mode: minimal-ui), (display-mode: window-controls-overlay)";
  function detect() {
    return (
      NATIVE_BUILD ||
      document.documentElement.hasAttribute("data-native") ||
      !!(window as any).VyronLocal ||
      !!(window as any).chrome?.webview ||
      location.hostname === "appassets.androidplatform.net" ||
      !!(navigator as Navigator & { standalone?: boolean }).standalone ||
      matchMedia(modes).matches
    );
  }
  const [installed, set] = useState(detect);
  useEffect(() => {
    const media = matchMedia(modes);
    const change = () => set(detect());
    const installedNow = () => set(true);
    media.addEventListener("change", change);
    window.addEventListener("appinstalled", installedNow);
    return () => {
      media.removeEventListener("change", change);
      window.removeEventListener("appinstalled", installedNow);
    };
  }, []);
  return installed;
}
