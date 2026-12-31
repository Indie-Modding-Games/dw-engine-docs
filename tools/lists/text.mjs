// < and > outside code as entities: VitePress reads a placeholder such as <n> as an HTML tag and stops.
export function escapeText(text) {
  return text
    .split("`")
    .map((part, index) => (index % 2 === 0 ? part.replaceAll("<", "&lt;").replaceAll(">", "&gt;") : part))
    .join("`");
}
