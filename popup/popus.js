const radios = document.querySelectorAll('input[name="cloneTarget"]');
const status = document.getElementById("status");

chrome.storage.sync.get(["cloneTarget"], (result) => {
  const current = result.cloneTarget || "vscode";
  radios.forEach((r) => { if (r.value === current) r.checked = true; });
});

radios.forEach((radio) => {
  radio.addEventListener("change", (e) => {
    chrome.storage.sync.set({ cloneTarget: e.target.value }, () => {
      status.textContent = "Saved. Refresh GitHub tabs to apply.";
      setTimeout(() => (status.textContent = ""), 2500);
    });
  });
});