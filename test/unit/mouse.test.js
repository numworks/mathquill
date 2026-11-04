suite('mouse', function () {
  const $ = window.test_only_jquery;
  var mq;
  setup(function () {
    mq = MQ.MathField($('<span></span>').appendTo('#mock')[0]);
    mq.latex('12.5x+\\sin\\left(ab\\right)');
  });

  function mousedown(el, detail, button = 0) {
    el.dispatchEvent(
      new MouseEvent('mousedown', { bubbles: true, detail, button })
    );
    el.dispatchEvent(
      new MouseEvent('mouseup', { bubbles: true, detail, button })
    );
  }

  function selectedLatex() {
    const { latex, startIndex, endIndex } = mq.selection();
    return latex.slice(startIndex, endIndex);
  }

  test('double click selects digits and letters together', function () {
    mousedown(mq.el().querySelectorAll('.mq-digit')[1], 2);
    assert.equal(selectedLatex(), '12.5x');
  });

  test('double click selects letters', function () {
    mousedown(mq.el().querySelector('.mq-bracket-middle var'), 2);
    assert.equal(selectedLatex(), 'ab');
  });

  test('double click selects a single operator', function () {
    mousedown(mq.el().querySelector('.mq-binary-operator'), 2);
    assert.equal(selectedLatex(), '+');
  });

  test('double click selects the negative sign with the word', function () {
    mq.latex('3-12\\cdot-5x');
    mousedown(mq.el().querySelectorAll('.mq-digit')[1], 2);
    assert.equal(selectedLatex(), '12');
    mousedown(mq.el().querySelectorAll('.mq-digit')[3], 2);
    assert.equal(selectedLatex(), '-5x');
  });

  test('double click on a negative sign selects its word', function () {
    mq.latex('-12');
    mousedown(mq.el().querySelector('.mq-root-block > span'), 2);
    assert.equal(selectedLatex(), '-12');
  });

  test('triple click selects the whole field', function () {
    mousedown(mq.el().querySelector('.mq-digit'), 3);
    assert.equal(selectedLatex(), mq.latex());
  });

  test('right click keeps the selection', function () {
    mousedown(mq.el().querySelectorAll('.mq-digit')[1], 2);
    mousedown(mq.el().querySelector('.mq-binary-operator'), 1, 2);
    assert.equal(selectedLatex(), '12.5x');
  });
});
