/**
 * Nextpass Editorial Markdown & Article Formatter
 * 
 * Formats Markdown headings (##, ###), blockquotes (>), bullet lists (*, -),
 * numbered lists, inline formatting (**bold**, *italic*, `code`, [links](url)),
 * and ensures separate paragraphs with generous leading and bottom margin.
 */

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatInlineMarkdown(text: string): string {
  // Links: [text](url)
  let formatted = text.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-[#D97757] hover:underline font-medium">$1</a>'
  );

  // Bold: **text** or __text__
  formatted = formatted.replace(
    /(\*\*|__)(.*?)\1/g,
    '<strong class="font-bold text-[#1A1918] dark:text-[#F0EFEA]">$2</strong>'
  );

  // Italic: *text* or _text_
  formatted = formatted.replace(
    /(?<!\*|\w)(\*|_)(?!\s)(.+?)(?<!\s)\1(?!\*|\w)/g,
    '<em class="italic">$2</em>'
  );

  // Inline Code: `code`
  formatted = formatted.replace(
    /`([^`]+)`/g,
    '<code class="px-1.5 py-0.5 rounded bg-[#EAE8E1] dark:bg-[#262522] text-[#D97757] font-mono text-xs border border-[#E0DDD5] dark:border-[#363430]">$1</code>'
  );

  return formatted;
}

export function formatArticleContent(rawContent: string | undefined | null): string {
  if (!rawContent) return '';

  const trimmed = rawContent.trim();
  if (!trimmed) return '';

  // Standardize newlines
  const normalized = trimmed.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // If the content is purely HTML with tags throughout and no markdown headings/lists,
  // we still ensure any raw \n\n inside text nodes or un-paragraphed text renders nicely.
  // Check if it already contains HTML block tags
  const hasHtmlBlocks = /<(p|div|h[1-6]|ul|ol|table|blockquote|pre)[\s>]/i.test(normalized);

  // Split content into blocks by double newlines or code fences
  const codeBlocks: string[] = [];
  // Temporarily extract code fences
  let tokenized = normalized.replace(/```(?:[a-zA-Z0-9_-]+)?\n([\s\S]*?)```/g, (_, code) => {
    const idx = codeBlocks.length;
    codeBlocks.push(
      `<pre class="my-4 p-3.5 rounded-[8px] bg-[#1C1B19] text-[#F0EFEA] font-mono text-xs overflow-x-auto border border-[#363430]"><code>${escapeHtml(
        code.trim()
      )}</code></pre>`
    );
    return `__CODE_BLOCK_${idx}__`;
  });

  const rawBlocks = tokenized.split(/\n{2,}/);
  const processedBlocks: string[] = [];

  for (const rawBlock of rawBlocks) {
    const block = rawBlock.trim();
    if (!block) continue;

    // Check code placeholder
    if (block.startsWith('__CODE_BLOCK_') && block.endsWith('__')) {
      const idx = parseInt(block.replace('__CODE_BLOCK_', '').replace('__', ''), 10);
      if (!isNaN(idx) && codeBlocks[idx]) {
        processedBlocks.push(codeBlocks[idx]);
        continue;
      }
    }

    // Existing HTML block (e.g. <p>...</p>, <ul>...</ul>, <h3>...</h3>)
    if (/^<(p|div|h[1-6]|ul|ol|table|blockquote|pre|section|figure)[\s>]/i.test(block)) {
      // Enhance existing h2/h3 if needed
      let enhanced = block
        .replace(/<p>/gi, '<p class="mb-4 leading-relaxed text-[#1A1918] dark:text-[#F0EFEA]">')
        .replace(/<h3>/gi, '<h3 class="font-serif font-bold text-lg text-[#D97757] dark:text-[#E89578] mt-6 mb-2">')
        .replace(/<h2>/gi, '<h2 class="font-serif font-bold text-xl text-[#1A1918] dark:text-[#F0EFEA] mt-7 mb-3">')
        .replace(/<ul>/gi, '<ul class="my-3 space-y-1.5 list-disc list-inside pl-2 text-[#1A1918] dark:text-[#F0EFEA]">')
        .replace(/<ol>/gi, '<ol class="my-3 space-y-1.5 list-decimal list-inside pl-2 text-[#1A1918] dark:text-[#F0EFEA]">')
        .replace(/<li>/gi, '<li class="leading-relaxed marker:text-[#D97757]">')
        .replace(/<blockquote>/gi, '<blockquote class="my-4 border-l-4 border-[#D97757] pl-4 py-2.5 bg-[#EAE8E1]/60 dark:bg-[#262522]/60 rounded-r-[8px] italic text-[#1A1918]/90 dark:text-[#F0EFEA]/90 font-serif leading-relaxed">');
      processedBlocks.push(enhanced);
      continue;
    }

    // Markdown H1: # Title
    if (/^#\s+(.+)$/m.test(block) && !block.startsWith('##')) {
      const title = block.replace(/^#\s+/, '').trim();
      processedBlocks.push(
        `<h1 class="font-serif font-bold text-2xl text-[#1A1918] dark:text-[#F0EFEA] mt-7 mb-4 tracking-tight">${formatInlineMarkdown(
          title
        )}</h1>`
      );
      continue;
    }

    // Markdown H2: ## Heading
    if (/^##\s+(.+)$/m.test(block) && !block.startsWith('###')) {
      const heading = block.replace(/^##\s+/, '').trim();
      processedBlocks.push(
        `<h2 class="font-serif font-bold text-xl text-[#1A1918] dark:text-[#F0EFEA] mt-6 mb-3 flex items-center gap-2 tracking-tight"><span class="w-1.5 h-5 rounded-full bg-[#D97757] inline-block shrink-0"></span><span>${formatInlineMarkdown(
          heading
        )}</span></h2>`
      );
      continue;
    }

    // Markdown H3: ### Subheading
    if (/^###\s+(.+)$/m.test(block)) {
      const sub = block.replace(/^###\s+/, '').trim();
      processedBlocks.push(
        `<h3 class="font-serif font-bold text-lg text-[#D97757] dark:text-[#E89578] mt-5 mb-2 tracking-tight">${formatInlineMarkdown(
          sub
        )}</h3>`
      );
      continue;
    }

    // Markdown Blockquote: > Quote
    if (block.startsWith('>')) {
      const quoteLines = block
        .split('\n')
        .map((line) => line.replace(/^>\s?/, '').trim())
        .join('<br />');
      processedBlocks.push(
        `<blockquote class="my-4 border-l-4 border-[#D97757] pl-4 py-2.5 bg-[#EAE8E1]/60 dark:bg-[#262522]/60 rounded-r-[8px] italic text-[#1A1918]/90 dark:text-[#F0EFEA]/90 font-serif leading-relaxed">${formatInlineMarkdown(
          quoteLines
        )}</blockquote>`
      );
      continue;
    }

    // Markdown Bullet List: * item or - item
    const isBulletList = block
      .split('\n')
      .every((line) => /^\s*[-*]\s+/.test(line) || line.trim() === '');
    if (isBulletList) {
      const items = block
        .split('\n')
        .map((line) => line.replace(/^\s*[-*]\s+/, '').trim())
        .filter(Boolean)
        .map(
          (item) =>
            `<li class="leading-relaxed marker:text-[#D97757]">${formatInlineMarkdown(item)}</li>`
        )
        .join('');
      processedBlocks.push(
        `<ul class="my-3 space-y-1.5 list-disc list-inside pl-2 text-[#1A1918] dark:text-[#F0EFEA]">${items}</ul>`
      );
      continue;
    }

    // Markdown Numbered List: 1. item
    const isNumberedList = block
      .split('\n')
      .every((line) => /^\s*\d+\.\s+/.test(line) || line.trim() === '');
    if (isNumberedList) {
      const items = block
        .split('\n')
        .map((line) => line.replace(/^\s*\d+\.\s+/, '').trim())
        .filter(Boolean)
        .map(
          (item) =>
            `<li class="leading-relaxed marker:text-[#D97757]">${formatInlineMarkdown(item)}</li>`
        )
        .join('');
      processedBlocks.push(
        `<ol class="my-3 space-y-1.5 list-decimal list-inside pl-2 text-[#1A1918] dark:text-[#F0EFEA]">${items}</ol>`
      );
      continue;
    }

    // Standard paragraph with inline formatting and single line breaks preserved
    const lines = block
      .split('\n')
      .map((line) => formatInlineMarkdown(line.trim()))
      .join('<br />');
    processedBlocks.push(
      `<p class="mb-4 leading-relaxed text-[#1A1918] dark:text-[#F0EFEA]">${lines}</p>`
    );
  }

  return processedBlocks.join('\n');
}
