// Rebuild supported markup in a fresh tree. Never copy attributes, URLs or embeds.
export function cleanRecipe(value) {
  if (typeof document === "undefined") return "";
  const template = document.createElement("template");
  const out = document.createElement("div");
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed?.blocks)) {
      for (const block of parsed.blocks) {
        const p = document.createElement("p");
        p.textContent = block.text || "";
        out.append(p);
      }
      return out.innerHTML;
    }
  } catch {
    /* Quill HTML */
  }
  template.innerHTML = String(value || "");
  function copy(node, parent, depth) {
    if (node.nodeType === 3) {
      parent.append(node.textContent);
      return;
    }
    if (depth > 40 || node.nodeType !== 1) return;
    const tag = node.tagName.toLowerCase();
    if (["script", "style", "svg", "math", "iframe", "object"].includes(tag))
      return;
    const target =
      /^(p|ul|ol|li|br|b|strong|em|i|u|s|blockquote|pre|code|h[1-6])$/.test(tag)
        ? document.createElement(tag)
        : parent;
    if (target !== parent) parent.append(target);
    for (const child of node.childNodes) copy(child, target, depth + 1);
  }
  for (const node of template.content.childNodes) copy(node, out, 0);
  return out.innerHTML;
}
// Only explicit ingredient quantities at the beginning of a line qualify.
export function portion(html, factor) {
  const safe = cleanRecipe(html);
  if (factor === 1 || !safe) return safe;
  const root = document.createElement("div");
  root.innerHTML = safe;
  for (const row of root.querySelectorAll("p,li")) {
    const first = row.firstChild;
    if (first?.nodeType !== 3) continue;
    first.textContent = first.textContent.replace(
      /^(\s*)(\d+\/\d+|\d+(?:\.\d+)?|[½¼¾])(?=\s*(?:cups?|tbsp|tsp|kg|g|ml|litres?|tablespoons?|teaspoons?)\b)/i,
      (_, space, amount) => {
        const [a, b = 1] = amount.split("/").map(Number);
        const n = { "½": 0.5, "¼": 0.25, "¾": 0.75 }[amount] ?? a / b;
        return (
          space +
          (Number.isFinite(n) ? Number((n * factor).toFixed(3)) : amount)
        );
      },
    );
  }
  return root.innerHTML;
}
