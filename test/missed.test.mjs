// Checks which lessons come back first on the next visit, without a browser.
import assert from "node:assert/strict";
import { KEY, orderLessons, readMissed, recordResult } from "../missed.js";

function memory(raw = null) {
  const data = new Map(raw === null ? [] : [[KEY, raw]]);
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, v),
  };
}

assert.deepEqual(readMissed(memory()), []);
assert.deepEqual(readMissed(memory("{not json")), []);
assert.deepEqual(readMissed(memory('["a","b"]')), ["a", "b"]);

const store = memory();
assert.deepEqual(recordResult(store, "a", false), ["a"]);
assert.deepEqual(recordResult(store, "a", false), ["a"], "a repeat miss is not added twice");
assert.deepEqual(recordResult(store, "b", false), ["a", "b"]);
assert.deepEqual(recordResult(store, "a", true), ["b"], "a match clears the word");
assert.deepEqual(readMissed(store), ["b"], "the result is saved");

const refusing = { getItem: () => null, setItem: () => { throw new Error("quota"); } };
assert.deepEqual(recordResult(refusing, "a", false), ["a"], "storage that refuses does not stop the page");

const lessons = [{ word: "a" }, { word: "b" }, { word: "c" }];
assert.deepEqual(orderLessons(lessons, []).map((l) => l.word), ["a", "b", "c"]);
assert.deepEqual(orderLessons(lessons, ["c", "a"]).map((l) => l.word), ["a", "c", "b"]);

console.log("missed words: 11 checks passed");
