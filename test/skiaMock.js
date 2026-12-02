/* Skia draws natively; in Jest every Skia component renders nothing. */
const React = require('react');

const Null = () => null;
const Pass = ({ children }) => React.createElement(React.Fragment, null, children);

function builder() {
  const b = {};
  for (const m of ['moveTo', 'lineTo', 'quadTo', 'cubicTo', 'close', 'addCircle']) b[m] = () => b;
  b.build = () => ({});
  return b;
}

module.exports = {
  Canvas: Pass,
  Group: Pass,
  Path: Null,
  Circle: Null,
  Line: Null,
  Rect: Null,
  RoundedRect: Null,
  DashPathEffect: Null,
  vec: (x, y) => ({ x, y }),
  Skia: { PathBuilder: { Make: builder } },
};
