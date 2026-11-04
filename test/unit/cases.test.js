suite('cases', function () {
  const $ = window.test_only_jquery;
  var mq, controller, cursor;
  setup(function () {
    mq = MQ.MathField($('<span></span>').appendTo('#mock')[0], {
      autoCommands: 'cases'
    });
    controller = mq.__controller;
    cursor = controller.cursor;
  });

  function casesBlock() {
    return controller.root.ends[L];
  }
  function cell(row, col) {
    var block = casesBlock();
    return block.blocks[row * block.colCount + col];
  }
  function assertCursorIn(row, col, message) {
    assert.equal(cursor.parent, cell(row, col), message);
  }
  function rowCount() {
    return casesBlock().realRowCount();
  }

  suite('latex', function () {
    test('round trips', function () {
      var latex = '\\begin{cases}-x&x<0\\\\x&x>0\\end{cases}';
      mq.latex(latex);
      assert.equal(mq.latex(), latex);
      assert.equal(rowCount(), 2);
    });

    test('pads a row without condition', function () {
      mq.latex('\\begin{cases}1&x<0\\\\2\\end{cases}');
      assert.equal(mq.latex(), '\\begin{cases}1&x<0\\\\2&\\end{cases}');
    });

    test('does not serialize the placeholder row', function () {
      mq.latex('\\begin{cases}1&x<0\\end{cases}');
      assert.equal(casesBlock().rowCount, 2, 'placeholder row exists');
      assert.equal(mq.latex(), '\\begin{cases}1&x<0\\end{cases}');
    });

    test('keeps trailing empty rows', function () {
      var latex = '\\begin{cases}1&x<0\\\\&\\end{cases}';
      mq.latex(latex);
      assert.equal(rowCount(), 2);
      assert.equal(mq.latex(), latex);
    });

    test('rejects more than two columns', function () {
      mq.latex('\\begin{cases}1&2&3\\end{cases}');
      assert.equal(mq.latex(), '');
    });

    test('rejects unknown environments', function () {
      mq.latex('\\begin{foo}1\\end{foo}');
      assert.equal(mq.latex(), '');
    });

    test('nests in other commands', function () {
      var latex =
        'f\\left(x\\right)=\\frac{\\begin{cases}1&x<0\\end{cases}}{2}';
      mq.latex(latex);
      assert.equal(mq.latex(), latex);
    });
  });

  suite('text', function () {
    test('lists values and conditions', function () {
      mq.latex('\\begin{cases}-x&x<0\\\\x&x>0\\end{cases}');
      assert.equal(mq.text(), 'piecewise(-x,x<0,x,x>0)');
    });

    test('drops the empty last condition', function () {
      mq.latex('\\begin{cases}-x&x<0\\\\x&\\end{cases}');
      assert.equal(mq.text(), 'piecewise(-x,x<0,x)');
    });
  });

  test('mathspeak', function () {
    mq.latex('\\begin{cases}1&x<0\\\\2&\\end{cases}');
    assert.equal(
      mq.mathspeak().replace(/ +/g, ' ').trim(),
      'Startcases, 1, "x" less than 0, NextRow, 2, , Endcases'
    );
  });

  suite('typing', function () {
    test('auto command inserts an empty cases block', function () {
      mq.typedText('cases');
      assert.ok(casesBlock() && casesBlock().env === 'cases');
      assertCursorIn(0, 0, 'cursor in the first value');
      assert.equal(mq.latex(), '\\begin{cases}&\\end{cases}');
    });

    test('typing in the placeholder row adds a new one', function () {
      mq.latex('\\begin{cases}1&x<0\\end{cases}');
      mq.keystroke('Home Right Down');
      assertCursorIn(1, 0, 'cursor in the placeholder row');
      mq.typedText('2');
      assert.equal(rowCount(), 2);
      assert.equal(casesBlock().rowCount, 3, 'new placeholder row');
      assert.equal(mq.latex(), '\\begin{cases}1&x<0\\\\2&\\end{cases}');
    });

    test('leaving removes trailing empty rows', function () {
      mq.latex('\\begin{cases}1&x<0\\end{cases}');
      mq.keystroke('Home Right Down');
      mq.typedText('2');
      mq.keystroke('Backspace');
      assertCursorIn(1, 0);
      assert.equal(rowCount(), 2, 'row with the cursor is kept');
      mq.keystroke('Up');
      assertCursorIn(0, 0);
      assert.equal(rowCount(), 1);
      assert.equal(mq.latex(), '\\begin{cases}1&x<0\\end{cases}');
    });
  });

  suite('cursor movement', function () {
    setup(function () {
      mq.latex('\\begin{cases}1&x<0\\\\2&x>0\\end{cases}');
    });

    test('Right enters the first value', function () {
      mq.keystroke('Home Right');
      assertCursorIn(0, 0);
    });

    test('Left enters the last condition', function () {
      mq.keystroke('End Left');
      assertCursorIn(1, 1);
      assert.equal(cursor[R], 0, 'at the end of the condition');
    });

    test('Left enters the last value when its condition is missing', function () {
      mq.latex('\\begin{cases}1&x<0\\\\2&\\end{cases}');
      mq.keystroke('End Left');
      assertCursorIn(1, 1, 'in the empty condition');
      mq.keystroke('Left');
      assertCursorIn(1, 0);
    });

    test('Left/Right leave at the ends of a row', function () {
      mq.keystroke('Home Right Down');
      assertCursorIn(1, 0);
      mq.keystroke('Left');
      assert.equal(cursor.parent, controller.root, 'Left leaves the block');
      assert.equal(cursor[R], casesBlock());

      mq.keystroke('Right Down Right Right');
      assertCursorIn(1, 1);
      mq.keystroke('Right Right Right Right');
      assert.equal(cursor.parent, controller.root, 'Right leaves the block');
      assert.equal(cursor[L], casesBlock());
    });

    test('Right moves from value to condition', function () {
      mq.keystroke('Home Right Right Right');
      assertCursorIn(0, 1);
    });

    test('Up/Down move between rows', function () {
      mq.keystroke('Home Right Down');
      assertCursorIn(1, 0);
      mq.keystroke('Up');
      assertCursorIn(0, 0);
    });
  });

  suite('clicking', function () {
    test('lands in the row under the click, next to a small cell', function () {
      mq.latex('\\begin{cases}x+1&x<0\\\\2&x>0\\end{cases}');
      var rect = cell(1, 0).domFrag().oneElement().getBoundingClientRect();
      // Right of the small value, but under the wider value of the first row
      controller.seek(
        casesBlock().gridEl,
        rect.right + 5,
        (rect.top + rect.bottom) / 2
      );
      assertCursorIn(1, 0);
    });
  });

  suite('comma separator', function () {
    function comma(row, col) {
      return getComputedStyle(
        cell(row, col).domFrag().oneElement(),
        '::before'
      );
    }

    test('is drawn before conditions only', function () {
      mq.latex('\\begin{cases}1&x<0\\\\2&x>0\\end{cases}');
      assert.equal(comma(0, 1).content, '","');
      assert.equal(comma(1, 1).content, '","');
      assert.equal(comma(0, 0).content, 'none');
    });

    test('is not part of the math', function () {
      mq.latex('\\begin{cases}1&x<0\\end{cases}');
      assert.equal(mq.latex(), '\\begin{cases}1&x<0\\end{cases}');
      assert.equal(mq.text(), 'piecewise(1,x<0)');
    });

    test('is hidden for a missing condition, unless editing', function () {
      mq.latex('\\begin{cases}1&x<0\\\\2&\\end{cases}');
      assert.equal(comma(0, 1).visibility, 'visible');
      assert.equal(comma(1, 1).visibility, 'hidden');

      mq.keystroke('Home Right');
      assert.equal(comma(1, 1).visibility, 'visible');
      assert.equal(comma(1, 1).opacity, '0.5', 'dimmed while editing');
      assert.equal(comma(0, 1).opacity, '1');
    });
  });

  suite('single column', function () {
    test('is parsed from rows without conditions', function () {
      var latex = '\\begin{cases}x+y=0\\\\x-y=0\\end{cases}';
      mq.latex(latex);
      assert.equal(casesBlock().colCount, 1);
      assert.equal(rowCount(), 2);
      assert.equal(mq.latex(), latex);
    });

    test('keeps two columns when a row has a condition', function () {
      mq.latex('\\begin{cases}1\\\\2&x>0\\end{cases}');
      assert.equal(casesBlock().colCount, 2);
      assert.equal(mq.latex(), '\\begin{cases}1&\\\\2&x>0\\end{cases}');
    });

    test('lists its rows as text', function () {
      mq.latex('\\begin{cases}x=1\\\\y=2\\end{cases}');
      assert.equal(mq.text(), '{x=1,y=2}');
    });

    test('draws no comma', function () {
      mq.latex('\\begin{cases}x=1\\\\y=2\\end{cases}');
      assert.equal(
        getComputedStyle(cell(1, 0).domFrag().oneElement(), '::before').content,
        'none'
      );
    });

    test('typing in the placeholder row adds a new one', function () {
      mq.latex('\\begin{cases}x=1\\end{cases}');
      mq.keystroke('Home Right Down');
      assertCursorIn(1, 0, 'cursor in the placeholder row');
      mq.typedText('y');
      assert.equal(mq.latex(), '\\begin{cases}x=1\\\\y\\end{cases}');
    });
  });

  suite('deleting', function () {
    test('Backspace at the start of an empty row removes it', function () {
      mq.latex('\\begin{cases}1&x<0\\\\&\\\\3&x>0\\end{cases}');
      mq.keystroke('Home Right Down');
      assertCursorIn(1, 0);
      mq.keystroke('Backspace');
      assert.equal(mq.latex(), '\\begin{cases}1&x<0\\\\3&x>0\\end{cases}');
      assertCursorIn(0, 1, 'cursor lands in the row above');
      assert.equal(cursor[R], 0, 'at the end of the condition');
    });

    test('Backspace in an empty condition moves to its value before removing the row', function () {
      mq.latex('\\begin{cases}&\\\\3&x>0\\end{cases}');
      mq.keystroke('Home Right Right');
      assertCursorIn(0, 1);
      mq.keystroke('Backspace');
      assertCursorIn(0, 0);
      assert.equal(rowCount(), 2, 'row is kept');
      mq.keystroke('Backspace');
      assert.equal(mq.latex(), '\\begin{cases}3&x>0\\end{cases}');
      assertCursorIn(0, 0);
      assert.equal(cursor[L], 0, 'at the start of the value');
    });

    test('Backspace at the start of a filled row moves to the condition above', function () {
      mq.latex('\\begin{cases}1&x<0\\\\2&x>0\\end{cases}');
      mq.keystroke('Home Right Down Backspace');
      assert.equal(mq.latex(), '\\begin{cases}1&x<0\\\\2&x>0\\end{cases}');
      assertCursorIn(0, 1);
      assert.equal(cursor[R], 0, 'at the end of the condition');
    });

    test('Backspace in the value of a single row removes the brace', function () {
      mq.latex('\\begin{cases}x+1&x<0\\end{cases}');
      mq.keystroke('Home Right Backspace');
      assert.equal(mq.latex(), 'x+1', 'the condition is dropped');
      assert.equal(cursor.parent, controller.root);
      assert.equal(cursor[L], 0, 'cursor stays left of the value');
    });

    test('Backspace in an empty block removes it', function () {
      mq.typedText('cases');
      mq.keystroke('Backspace');
      assert.equal(mq.latex(), '');
    });
  });
});
