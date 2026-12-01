// Runs inside the page: returns every table as CSV text.
function collectTables() {
  const esc = (s) => '"' + s.replace(/\s+/g, " ").trim().replace(/"/g, '""') + '"';
  return Array.from(document.querySelectorAll("table")).map((table) =>
    Array.from(table.rows)
      .map((row) => Array.from(row.cells).map((c) => esc(c.innerText)).join(","))
      .join("\n")
  );
}

document.getElementById("go").onclick = async () => {
  const msg = document.getElementById("msg");
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const [res] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: collectTables,
  });
  const tables = res.result;
  if (!tables.length) { msg.textContent = "No tables on this page."; return; }
  const blob = new Blob(["\ufeff" + tables.join("\n\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "tables.csv";
  a.click();
  msg.textContent = tables.length + " table(s) exported.";
};
