"use strict";
function sample({ hz, rate, phase, amp }) {
  if (rate <= 0 || hz < 0)
    throw Error("Use a positive sample rate and a nonnegative frequency.");
  const alias = hz - Math.round(hz / rate) * rate;
  const wave = (f, t) =>
    amp * Math.sin(2 * Math.PI * f * t + (phase * Math.PI) / 180);
  const points = Array.from({ length: 13 }, (_, n) => [
    n / rate,
    wave(hz, n / rate),
  ]);
  return { alias, points, wave };
}
if (typeof module !== "undefined") module.exports = { sample };
