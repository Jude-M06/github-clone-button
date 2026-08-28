const DEFAULT_TARGET = "vscode";

// Figures out { owner, repo } from the URL, or null if this isn't a repo page
function parseRepoFromUrl() {
  const path = window.location.pathname.split("/").filter(Boolean);
  const reserved = new Set([
    "settings", "notifications", "marketplace", "issues", "pulls",
    "explore", "topics", "trending", "collections", "events",
    "sponsors", "orgs", "codespaces", "new"
  ]);

  if (path.length < 2) return null;
  if (reserved.has(path[0])) return null;

  const [owner, repo] = path;
  return { owner, repo };
}

function buildCloneUrl(target, owner, repo) {
  const httpsUrl = `https://github.com/${owner}/${repo}.git`;

  switch (target) {
    case "vscode":
      return `vscode://vscode.git/clone?url=${encodeURIComponent(httpsUrl)}`;
    case "github-desktop":
      return `x-github-client://openRepo/https://github.com/${owner}/${repo}`;
    default:
      return httpsUrl;
  }
}

function fireCloneProtocol(target, owner, repo) {
  const url = buildCloneUrl(target, owner, repo);

  // No reliable "did it work" event exists for protocol handlers.
  // Heuristic: if the tab loses focus shortly after, the OS probably
  // handed off to the target app successfully.
  let handled = false;
  const onBlur = () => { handled = true; };
  window.addEventListener("blur", onBlur, { once: true });

  window.location.href = url;

  setTimeout(() => {
    window.removeEventListener("blur", onBlur);
    if (!handled) showFallbackToast(target, url);
  }, 1200);
}

function showFallbackToast(target, url) {
  const appName = target === "vscode" ? "VS Code" : "GitHub Desktop";
  const toast = document.createElement("div");
  toast.className = "gh-clone-toast";
  toast.innerHTML = `
    <strong>Couldn't open ${appName}.</strong>
    <span>Is it installed?
      <button id="gh-clone-copy">Copy clone URL instead</button>
    </span>
  `;
  document.body.appendChild(toast);

  toast.querySelector("#gh-clone-copy").addEventListener("click", () => {
    navigator.clipboard.writeText(
      url.replace(/^vscode:\/\/vscode\.git\/clone\?url=/, "")
    );
    toast.querySelector("span").textContent = "Copied!";
  });

  setTimeout(() => toast.remove(), 6000);
}

function injectButton(owner, repo) {
  if (document.getElementById("gh-clone-button")) return;

  const anchor = document.querySelector(
    "#repository-details-container, .file-navigation"
  );
  if (!anchor) return;

  chrome.storage.sync.get(["cloneTarget"], (result) => {
    const target = result.cloneTarget || DEFAULT_TARGET;

    const btn = document.createElement("button");
    btn.id = "gh-clone-button";
    btn.className = "gh-clone-btn";
    btn.type = "button";
    btn.textContent =
      target === "vscode" ? "Clone in VS Code" : "Clone in GitHub Desktop";

    btn.addEventListener("click", () => fireCloneProtocol(target, owner, repo));
    anchor.prepend(btn);
  });
}

function tryInject() {
  const repoInfo = parseRepoFromUrl();
  if (repoInfo) injectButton(repoInfo.owner, repoInfo.repo);
}

tryInject();

// GitHub is a single-page app, so re-check on client-side navigation
const observer = new MutationObserver(() => {
  if (!document.getElementById("gh-clone-button")) tryInject();
});
observer.observe(document.body, { childList: true, subtree: true });