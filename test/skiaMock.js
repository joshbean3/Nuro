/* Skia draws natively; in Jest every Skia component renders nothing. */
const React = require('react');
const Null = () => null;
const pathStub = () => ({
  moveTo() {},
  lineTo() {},
  quadTo() {},
  cubicTo() {},
  close() {},
  addCircle() {},
});
module.exports = {
  Canvas: ({ children }) => React.createElement(React.Fragment, null, children),
  Path: Null,
  Circle: Null,
  Line: Null,
  Group: ({ children }) => React.createElement(React.Fragment, null, children),
  DashPathEffect: Null,
  RoundedRect: Null,
  Rect: Null,
  vec: (x, y) => ({ x, y }),
  Skia: { PathBuilder: { Make: builder } },
};
