import { expect, test } from "bun:test";
import { nudged, positionOf, read, valueAt } from "../../system/core";

const none = { shiftKey: false, altKey: false };

test("a frequency is spread by ratio, so each octave takes the same share of a control", () => {
  const range = { min: 20, max: 20000, step: 1 };
  expect(valueAt("hertz", 0.5, range)).toBe(632);
  expect(positionOf("hertz", 880, range) - positionOf("hertz", 440, range)).toBeCloseTo(positionOf("hertz", 110, range) - positionOf("hertz", 55, range), 10);
});

test("a value reads in the unit that fits it, and never as a negative zero", () => {
  expect([440, 999.6, 11000].map((value) => read("hertz", value))).toEqual(["440 Hz", "1.0 kHz", "11.0 kHz"]);
  expect([-6, -0.04, 0, 0.04, 6].map((value) => read("decibel", value))).toEqual(["−6.0 dB", "0.0 dB", "0.0 dB", "0.0 dB", "+6.0 dB"]);
  expect([0.7, 12, 2400].map((value) => read("time", value))).toEqual(["0.7 ms", "12 ms", "2.4 s"]);
  expect([-50, -0.2, 0, 30].map((value) => read("pan", value))).toEqual(["L 50", "C", "C", "R 30"]);
  expect([4, 2.5].map((value) => read("ratio", value))).toEqual(["4:1", "2.5:1"]);
});

test("a key always moves a value, also when its steps are larger than the key's share of the range", () => {
  const range = { min: 0, max: 10, step: 1 };
  expect(nudged("plain", 5, range, 0.01, none)).toBe(6);
  expect(nudged("plain", 5, range, -0.01, { shiftKey: false, altKey: true })).toBe(4);
  expect(nudged("plain", 10, range, 0.01, none)).toBe(10);
});
