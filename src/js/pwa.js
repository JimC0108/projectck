// Invite-a-friend sharing, install prompt, and the offline service worker.
export const GAME_URL = "https://jimc0108.github.io/candy-math-kingdoms/";
const SHARE = { title: "Candy Math Kingdoms", text: "Come play Candy Math Kingdoms with me! Match candies and solve math.", url: GAME_URL };

let installEvent = null;
let sharing = false;

export function isStandalone() {
  return (typeof matchMedia === "function" && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
}

export function isIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

export function installState() {
  if (isStandalone()) return "installed";
  if (installEvent) return "prompt";
  if (isIOS()) return "ios";
  return "none";
}

async function copyLink() {
  try {
    await navigator.clipboard.writeText(GAME_URL);
    return true;
  } catch {
    const box = document.createElement("textarea");
    box.value = GAME_URL;
    box.setAttribute("readonly", "");
    box.style.cssText = "position:fixed;opacity:0;top:0;left:0";
    document.body.appendChild(box);
    box.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    box.remove();
    return ok;
  }
}

// Only the public game link is shared, never progress or names.
export async function inviteFriends(toast) {
  if (sharing) return;
  sharing = true;
  try {
    if (navigator.share) {
      try {
        await navigator.share(SHARE);
        return;
      } catch (error) {
        if (error && error.name === "AbortError") return;
      }
    }
    toast((await copyLink()) ? "Link copied! Send it to a friend." : `Share this link: ${GAME_URL}`);
  } finally {
    setTimeout(() => { sharing = false; }, 600);
  }
}

export async function installApp(toast) {
  if (installEvent) {
    const evt = installEvent;
    installEvent = null;
    syncInstallButtons();
    try {
      await evt.prompt();
    } catch { /* the kid closed it */ }
    return;
  }
  if (isIOS()) toast("On iPhone or iPad: tap Share, then Add to Home Screen.");
}

export function syncInstallButtons() {
  const state = installState();
  document.querySelectorAll("[data-install-btn]").forEach((el) => { el.hidden = state === "none" || state === "installed"; });
  document.querySelectorAll("[data-install-hint]").forEach((el) => { el.hidden = state !== "ios"; });
}

export function setupPWA() {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installEvent = event;
    syncInstallButtons();
  });
  window.addEventListener("appinstalled", () => {
    installEvent = null;
    syncInstallButtons();
  });
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register("sw.js").catch(() => { /* offline play just stays off */ });
  }
}

export function shareRowHTML() {
  return `<div class="share-row">
    <button class="btn blue wide" type="button" data-action="invite">💌 Invite friends</button>
    <button class="btn green wide" type="button" data-action="install" data-install-btn hidden>📲 Install the game</button>
    <p class="ios-hint" data-install-hint hidden>Install it: tap Share, then Add to Home Screen.</p>
  </div>`;
}
