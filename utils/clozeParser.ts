/**
 * Parses text like "The {{c1::capital}} of France is {{c2::Paris}}."
 * Returns a list of unique cloze indices found (e.g., [1, 2]).
 */
export const getClozeIndices = (text: string): number[] => {
  const regex = /{{c(\d+)::(.*?)}}/gs;
  const indices = new Set<number>();
  let match;
  regex.lastIndex = 0;
  while ((match = regex.exec(text)) !== null) {
    const num = parseInt(match[1], 10);
    if (!isNaN(num)) indices.add(num);
  }
  return Array.from(indices).sort((a, b) => a - b);
};

/**
 * Generates the Front and Back HTML for a specific card ordinal.
 * Robustly handles {{c1::Answer::Hint}} and {{c1::Answer}} formats.
 */
export const generateClozeContent = (text: string, ord: number): { front: string; back: string } => {
  // Regex to match the full cloze pattern: {{c1::Content}}
  // We capture the Number (1) and the Inner Content (Content)
  const regex = /{{c(\d+)::(.*?)}}/gs;

  const processText = (isFront: boolean) => {
    return text.replace(regex, (match, numStr, inside) => {
      const index = parseInt(numStr, 10);
      
      // Parse "Answer::Hint" vs "Answer"
      // We look for the FIRST occurrence of "::" to split answer/hint
      let answer = inside;
      let hint = "";
      const separatorIdx = inside.indexOf("::");
      
      if (separatorIdx !== -1) {
        answer = inside.substring(0, separatorIdx);
        hint = inside.substring(separatorIdx + 2);
      }

      if (index === ord) {
        // --- Active Cloze ---
        if (isFront) {
          // Front: Hide answer, show hint if exists, else [...]
          const display = hint ? `[${hint}]` : '[...]';
          return `<span class="cloze-hidden" title="Show Answer">${display}</span>`;
        } else {
          // Back: Show the answer highlighted
          return `<span class="cloze-revealed">${answer}</span>`;
        }
      } else {
        // --- Inactive Cloze (Siblings) ---
        // Anki behavior: Show the answer text plainly (strip braces)
        return answer;
      }
    });
  };

  const front = processText(true);
  const back = processText(false);

  return { front, back };
};