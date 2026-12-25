// Words the learner did not say right, kept between visits so they come back first.
export const KEY = "board-padho-missed";

export function readMissed(storage) {
  try {
    const words = JSON.parse(storage.getItem(KEY));
    return Array.isArray(words) ? words : [];
  } catch {
    return [];
  }
}

export function recordResult(storage, word, matched) {
  const missed = readMissed(storage).filter((w) => w !== word);
  if (!matched) missed.push(word);
  try {
    storage.setItem(KEY, JSON.stringify(missed));
  } catch {
    // Private browsing can refuse storage; the page still works without memory.
  }
  return missed;
}

// Missed lessons first, each keeping its place in the lesson order.
export function orderLessons(lessons, missed) {
  return [
    ...lessons.filter((l) => missed.includes(l.word)),
    ...lessons.filter((l) => !missed.includes(l.word)),
  ];
}
