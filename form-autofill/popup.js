const keys = ["name", "email", "phone", "city"];
const msg = document.getElementById("msg");

chrome.storage.local.get(keys, (data) => {
  keys.forEach((k) => { document.getElementById(k).value = data[k] || ""; });
});

document.getElementById("save").onclick = () => {
  const profile = {};
  keys.forEach((k) => { profile[k] = document.getElementById(k).value.trim(); });
  chrome.storage.local.set(profile, () => { msg.textContent = "Saved."; });
};

// Runs inside the page: fills inputs whose name, id or placeholder contains a key.
function fillFields(profile) {
  let count = 0;
  document.querySelectorAll("input, textarea").forEach((el) => {
    if (el.type === "hidden" || el.type === "password" || el.disabled) return;
    const hint = (el.name + " " + el.id + " " + (el.placeholder || "")).toLowerCase();
    for (const [key, value] of Object.entries(profile)) {
      if (value && hint.includes(key)) {
        el.value = value;
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        count++;
        break;
      }
    }
  });
  return count;
}

document.getElementById("fill").onclick = async () => {
  const profile = await chrome.storage.local.get(keys);
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const [res] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: fillFields,
    args: [profile],
  });
  msg.textContent = res.result + " field(s) filled.";
};
