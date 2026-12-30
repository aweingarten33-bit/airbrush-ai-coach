const SIGNS =
  /\b(suicid\w*|kill (myself|himself|herself|themsel\w+)|end (my|his|her|their|it) (own )?(life|all)|(want|wants|wanted|wish) (to die|i was dead|i were dead)|don'?t want to (live|be here|go on)|no reason to live|better off dead|can'?t go on|hurt(ing)? myself|self.?harm)\b/i;

/** Decided here and not by the AI, so it still shows when the AI is slow, wrong or switched off. */
export const inCrisis = (text: string) => SIGNS.test(text.replace(/’/g, "'"));
