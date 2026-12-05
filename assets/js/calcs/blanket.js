/* Electric blanket vs heating the room */
(function () {
  const { kit, applianceCost } = window.HMA; const { num, rate, bind, out, m, anyNull, table } = kit;
  const root = document.querySelector('[data-calc]');
  bind(root, () => {
    const v = { p: rate(root, 'rate'), bw: num(root, 'bw'), bh: num(root, 'bh'), hw: num(root, 'hw'), hh: num(root, 'hh'), n: num(root, 'nights'), wk: num(root, 'weeks') };
    if (anyNull(v)) return false;
    const a = applianceCost({ watts: v.bw, hours: v.bh, pencePerKwh: v.p }).pounds;
    const b = applianceCost({ watts: v.hw, hours: v.hh, pencePerKwh: v.p }).pounds;
    out(root, 'rate-label', `At ${v.p}p/kWh`);
    out(root, 'a', m(a)); out(root, 'b', m(b));
    root.querySelector('[data-box="a"]').classList.toggle('winner', a < b);
    root.querySelector('[data-box="b"]').classList.toggle('winner', b < a);
    const save = Math.abs(b - a) * v.n * v.wk;
    out(root, 'verdict', a <= b ? `Using the blanket instead saves about <span class="save">${m(save, { whole: save >= 10 })}</span> over ${v.wk} weeks.` : `With these figures, heating the room works out ${m(save)} cheaper over the winter.`);
    table(root, [['Per night', 1], ['Per week', v.n], ['Per month', v.n * 52 / 12], [`Winter (${v.wk} weeks)`, v.n * v.wk]], [a, b]);
  });
})();
