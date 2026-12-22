export async function watchUpdates(isBusy = () => false) {
  if (!("serviceWorker" in navigator)) return;
  const hadController = !!navigator.serviceWorker.controller;
  let approved = false,
    changed = false;
  const banner = document.createElement("aside");
  banner.className = "app-update";
  banner.hidden = true;
  banner.setAttribute("role", "status");
  banner.innerHTML =
    '<span>有新版本可以更新</span><button type="button">更新</button>';
  document.body.append(banner);
  const button = banner.querySelector("button");
  const status = banner.querySelector("span");
  let timer;
  const reset = (message) => {
    clearTimeout(timer);
    approved = false;
    status.textContent = message;
    button.textContent = "更新";
    button.disabled = false;
  };
  const show = () => {
    banner.hidden = false;
  };
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (approved && !isBusy()) {
      clearTimeout(timer);
      location.reload();
    } else if (hadController) {
      changed = true;
      reset("新版已就緒，請完成編輯與同步後按更新");
      show();
    }
  });
  const registration = await navigator.serviceWorker.register("./sw.js", {
    scope: "./",
    updateViaCache: "none",
  });
  const inspect = () => {
    if (registration.waiting) show();
  };
  registration.addEventListener("updatefound", () => {
    const worker = registration.installing;
    worker?.addEventListener("statechange", inspect);
  });
  inspect();
  button.onclick = async () => {
    if (isBusy()) {
      reset("請先完成或關閉編輯，並等資料同步完成再更新");
      return;
    }
    if (changed && !registration.waiting) {
      location.reload();
      return;
    }
    button.disabled = true;
    button.textContent = "更新中…";
    status.textContent = "正在套用新版";
    timer = setTimeout(() => reset("更新逾時，請重試"), 15000);
    try {
      if (!registration.waiting) await registration.update();
      if (!button.disabled) return;
      if (isBusy()) return reset("請完成編輯與同步後再更新");
      if (!registration.waiting)
        return reset("新版尚未就緒，請稍後再試");
      approved = true;
      registration.waiting.postMessage({ type: "ACTIVATE_UPDATE" });
    } catch {
      reset("更新失敗，請確認網路後重試");
    }
  };
  const check = () => {
    if (navigator.onLine && document.visibilityState === "visible")
      registration.update().catch(() => {});
  };
  document.addEventListener("visibilitychange", check);
  window.addEventListener("online", check);
  setInterval(check, 5 * 60 * 1000);
  check();
}
