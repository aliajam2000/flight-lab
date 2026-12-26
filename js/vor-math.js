(function (F) {
  'use strict';
  function norm(angle) {
    const a = ((angle % 360) + 360) % 360;
    return a > 180 ? a - 360 : a;
  }
  function indication(radial, distance, course = 90) {
    const delta = norm(radial - course);
    const abs = Math.abs(delta);
    if (distance < 20 || (abs >= 85 && abs <= 95)) return {flag:'OFF', needle:0};
    const from = abs < 85;
    const deviation = from ? -delta : norm(radial - course - 180);
    return {flag:from ? 'FROM' : 'TO', needle:Math.max(-1, Math.min(1, deviation / 10)) || 0};
  }
  function position(x, y) {
    const distance = Math.hypot(x - 200, y - 200);
    const radial = (Math.atan2(x - 200, 200 - y) * 180 / Math.PI + 360) % 360;
    return {radial, distance, ...indication(radial, distance)};
  }
  F.Vor = {norm, indication, position};
})(typeof window === 'undefined' ? module.exports : window.FlightLab);
