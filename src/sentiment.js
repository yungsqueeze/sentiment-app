// Sentiment Analysis Engine
// Uses AFINN word list approach + intensifiers + negation detection

const POSITIVE_WORDS = {
  excellent: 3, outstanding: 3, amazing: 3, fantastic: 3, wonderful: 3,
  superb: 3, brilliant: 3, exceptional: 3, perfect: 3, incredible: 3,
  great: 2, good: 2, love: 2, loved: 2, happy: 2, pleased: 2,
  satisfied: 2, recommend: 2, recommended: 2, impressed: 2,
  nice: 1, okay: 1, decent: 1, fine: 1, helpful: 1, fast: 1,
  clean: 1, friendly: 1, comfortable: 1, smooth: 1, easy: 1,
  best: 3, awesome: 3, delightful: 2, enjoyed: 2, enjoy: 2,
  beautiful: 2, elegant: 2, reliable: 2, efficient: 2, effective: 2,
  affordable: 2, value: 1, quality: 1, worth: 1, responsive: 1,
};

const NEGATIVE_WORDS = {
  terrible: -3, horrible: -3, awful: -3, disgusting: -3, dreadful: -3,
  worst: -3, hate: -3, hated: -3, useless: -3, broken: -3,
  bad: -2, poor: -2, disappointing: -2, disappointed: -2, waste: -2,
  slow: -2, rude: -2, expensive: -2, overpriced: -2, defective: -2,
  problem: -1, issue: -1, difficult: -1, hard: -1, annoying: -1,
  mediocre: -1, average: -1, lacking: -1, missing: -1, confusing: -1,
  never: -1, nothing: -1, wrong: -2, failure: -3, failed: -2,
  unhappy: -2, unacceptable: -3, unreliable: -2, frustrating: -2,
  ridiculous: -2, absurd: -2, scam: -3, fraud: -3, avoid: -2,
};

const INTENSIFIERS = {
  very: 1.5, extremely: 2, incredibly: 2, absolutely: 1.8,
  totally: 1.5, completely: 1.5, really: 1.3, quite: 1.2,
  somewhat: 0.7, slightly: 0.6, barely: 0.5, hardly: 0.5,
};

const NEGATORS = new Set(['not', 'no', "n't", 'never', 'neither', 'nor', 'nothing']);

export function analyzeSentiment(text) {
  const words = text.toLowerCase().replace(/[^\w\s']/g, '').split(/\s+/);
  let score = 0;
  let wordCount = 0;

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const prev = words[i - 1] || '';
    const prevPrev = words[i - 2] || '';
    const isNegated = NEGATORS.has(prev) || NEGATORS.has(prevPrev);
    const intensifier = INTENSIFIERS[prev] || INTENSIFIERS[prevPrev] || 1;

    if (POSITIVE_WORDS[word] !== undefined) {
      const val = POSITIVE_WORDS[word] * intensifier;
      score += isNegated ? -val : val;
      wordCount++;
    } else if (NEGATIVE_WORDS[word] !== undefined) {
      const val = NEGATIVE_WORDS[word] * intensifier;
      score += isNegated ? -val : val;
      wordCount++;
    }
  }

  // Normalize score
  const normalized = wordCount > 0 ? score / wordCount : 0;
  const confidence = Math.min(100, Math.round(Math.abs(normalized) * 30 + (wordCount * 5)));

  let label, emoji;
  if (normalized > 0.5) { label = 'Positive'; emoji = '😊'; }
  else if (normalized < -0.5) { label = 'Negative'; emoji = '😞'; }
  else { label = 'Neutral'; emoji = '😐'; }

  return { label, emoji, score: normalized, confidence, raw: score };
}

export function analyzeMultiple(reviews) {
  return reviews.map((text, i) => ({
    id: i + 1,
    text: text.trim(),
    ...analyzeSentiment(text),
  }));
}

export function getSummaryStats(results) {
  const positive = results.filter(r => r.label === 'Positive').length;
  const negative = results.filter(r => r.label === 'Negative').length;
  const neutral = results.filter(r => r.label === 'Neutral').length;
  const avgConfidence = Math.round(results.reduce((s, r) => s + r.confidence, 0) / results.length);
  return { positive, negative, neutral, total: results.length, avgConfidence };
}
