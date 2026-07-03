// Minimal markdown-to-HTML converter. Supports headings, bold/italic, links,
// inline/fenced code, unordered/ordered lists, and paragraphs. Not a full
// CommonMark implementation, but enough for personal blog posts.
function renderMarkdown(md) {
  const escapeHtml = (s) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const inline = (text) => {
    let out = escapeHtml(text);
    out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
    return out;
  };

  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const htmlParts = [];
  let i = 0;
  let paragraphBuf = [];
  let listBuf = [];
  let listType = null;

  const flushParagraph = () => {
    if (paragraphBuf.length) {
      htmlParts.push(`<p>${inline(paragraphBuf.join(" "))}</p>`);
      paragraphBuf = [];
    }
  };

  const flushList = () => {
    if (listBuf.length) {
      const tag = listType === "ol" ? "ol" : "ul";
      htmlParts.push(
        `<${tag}>${listBuf.map((li) => `<li>${inline(li)}</li>`).join("")}</${tag}>`
      );
      listBuf = [];
      listType = null;
    }
  };

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith("```")) {
      flushParagraph();
      flushList();
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      htmlParts.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
      i++;
      continue;
    }

    const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      flushParagraph();
      flushList();
      const level = headingMatch[1].length;
      htmlParts.push(`<h${level}>${inline(headingMatch[2])}</h${level}>`);
      i++;
      continue;
    }

    const ulMatch = line.match(/^[-*]\s+(.*)$/);
    const olMatch = line.match(/^\d+\.\s+(.*)$/);
    if (ulMatch || olMatch) {
      flushParagraph();
      const type = ulMatch ? "ul" : "ol";
      if (listType && listType !== type) flushList();
      listType = type;
      listBuf.push(ulMatch ? ulMatch[1] : olMatch[1]);
      i++;
      continue;
    }

    if (line.trim() === "") {
      flushParagraph();
      flushList();
      i++;
      continue;
    }

    flushList();
    paragraphBuf.push(line.trim());
    i++;
  }

  flushParagraph();
  flushList();

  return htmlParts.join("\n");
}
