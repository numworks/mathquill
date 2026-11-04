suite('matrix', function () {
  const $ = window.test_only_jquery;
  var mq, controller, cursor;
  setup(function () {
    mq = MQ.MathField($('<span></span>').appendTo('#mock')[0], {
      autoCommands: 'matrix'
    });
    controller = mq.__controller;
    cursor = controller.cursor;
  });

  function matrixBlock() {
    return controller.root.ends[L];
  }
  function cell(row, col) {
    var block = matrixBlock();
    return block.blocks[row * block.colCount + col];
  }
  function assertCursorIn(row, col, message) {
    assert.equal(cursor.parent, cell(row, col), message);
  }
  function assertSize(rows, cols) {
    assert.equal(matrixBlock().realRowCount(), rows, 'row count');
    assert.equal(matrixBlock().realColCount(), cols, 'column count');
  }

  suite('latex', function () {
    test('round trips', function () {
      var latex = '\\begin{bmatrix}1&2&3\\\\4&5&6\\end{bmatrix}';
      mq.latex(latex);
      assert.equal(mq.latex(), latex);
      assertSize(2, 3);
    });

    test('pads ragged rows', function () {
      mq.latex('\\begin{bmatrix}1&2\\\\3\\end{bmatrix}');
      assert.equal(mq.latex(), '\\begin{bmatrix}1&2\\\\3&\\end{bmatrix}');
    });

    test('does not serialize the placeholder row and column', function () {
      mq.latex('\\begin{bmatrix}1\\end{bmatrix}');
      assert.equal(matrixBlock().rowCount, 2, 'placeholder row exists');
      assert.equal(matrixBlock().colCount, 2, 'placeholder column exists');
      assert.equal(mq.latex(), '\\begin{bmatrix}1\\end{bmatrix}');
    });

    test('Parse \\begin{name} … \\end{name} blocks (environment blocks)', function () {
      mq.latex('\\begin{bmatrix}1\\end{bmatrix}+\\begin{cases}1&\\end{cases}');
      assert.equal(
        mq.latex(),
        '\\begin{bmatrix}1\\end{bmatrix}+\\begin{cases}1&\\end{cases}'
      );
    });
  });

  test('text', function () {
    mq.latex('\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}');
    assert.equal(mq.text(), '[[1,2][3,4]]');
  });

  suite('typing', function () {
    test('auto command inserts an empty matrix', function () {
      mq.typedText('matrix');
      assert.ok(matrixBlock() && matrixBlock().env === 'bmatrix');
      assertCursorIn(0, 0, 'cursor in the first cell');
      assert.equal(mq.latex(), '\\begin{bmatrix}\\end{bmatrix}');
    });

    test('typing in a placeholder adds a new one', function () {
      mq.typedText('matrix');
      mq.typedText('1');
      assertSize(1, 1);
      assert.equal(matrixBlock().rowCount, 2);
      assert.equal(matrixBlock().colCount, 2);

      mq.keystroke('Right');
      assertCursorIn(0, 1, 'cursor in the placeholder column');
      mq.typedText('2');
      assertSize(1, 2);
      assert.equal(matrixBlock().colCount, 3, 'new placeholder column');

      mq.keystroke('Down');
      assertCursorIn(1, 1, 'cursor in the placeholder row');
      mq.typedText('4');
      assertSize(2, 2);
      assert.equal(matrixBlock().rowCount, 3, 'new placeholder row');
      assert.equal(mq.latex(), '\\begin{bmatrix}1&2\\\\&4\\end{bmatrix}');
    });

    test('leaving removes trailing empty rows and columns', function () {
      mq.latex('\\begin{bmatrix}1\\end{bmatrix}');
      mq.keystroke('Home Right Right Right');
      assertCursorIn(0, 1);
      mq.typedText('2');
      mq.keystroke('Backspace');
      assertSize(1, 2);
      mq.keystroke('Left Left');
      assertCursorIn(0, 0);
      assertSize(1, 1);
      assert.equal(mq.latex(), '\\begin{bmatrix}1\\end{bmatrix}');
    });
  });

  suite('cursor movement', function () {
    setup(function () {
      mq.latex('\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}');
    });

    test('Right enters the first cell', function () {
      mq.keystroke('Home Right');
      assertCursorIn(0, 0);
    });

    test('Left enters the last real cell', function () {
      mq.keystroke('Left');
      assertCursorIn(1, 1);
    });

    test('Up/Down move between rows', function () {
      mq.keystroke('Home Right Down');
      assertCursorIn(1, 0);
      mq.keystroke('Up');
      assertCursorIn(0, 0);
    });

    test('Left leaves at the start of a row', function () {
      mq.keystroke('Home Right Down Left');
      assert.equal(cursor.parent, controller.root);
      assert.equal(cursor[R], matrixBlock());
    });
  });

  suite('clicking', function () {
    test('lands in the cell whose column spans the click', function () {
      mq.latex('\\begin{bmatrix}100000000\\\\2\\end{bmatrix}');
      // Shows the placeholder column, which is closer than the small cell
      mq.keystroke('Home Right');
      var wide = cell(0, 0).domFrag().oneElement().getBoundingClientRect();
      var small = cell(1, 0).domFrag().oneElement().getBoundingClientRect();
      // Under the end of the wide cell
      controller.seek(
        matrixBlock().gridEl,
        wide.right - 2,
        (small.top + small.bottom) / 2
      );
      assertCursorIn(1, 0);
      assert.equal(cursor[R], 0, 'at the end of the cell');
    });
  });

  suite('deleting', function () {
    test('Backspace at the start of an empty row removes it', function () {
      mq.latex('\\begin{bmatrix}1&2\\\\&\\\\5&6\\end{bmatrix}');
      mq.keystroke('Home Right Down');
      assertCursorIn(1, 0);
      mq.keystroke('Backspace');
      assert.equal(mq.latex(), '\\begin{bmatrix}1&2\\\\5&6\\end{bmatrix}');
      assertCursorIn(0, 1, 'cursor lands in the last cell of the row above');
      assert.equal(cursor[R], 0, 'at the end of the cell');
    });

    test('Backspace at the start of an empty first row lands in the row below', function () {
      mq.latex('\\begin{bmatrix}&\\\\5&6\\end{bmatrix}');
      mq.keystroke('Home Right Backspace');
      assert.equal(mq.latex(), '\\begin{bmatrix}5&6\\end{bmatrix}');
      assertCursorIn(0, 0);
      assert.equal(cursor[L], 0, 'at the start of the cell');
    });

    test('Backspace in an empty row moves to its first cell before removing it', function () {
      mq.latex('\\begin{bmatrix}1&2\\\\&\\\\5&6\\end{bmatrix}');
      mq.keystroke('Home Right Down Right');
      assertCursorIn(1, 1);
      mq.keystroke('Backspace');
      assertCursorIn(1, 0);
      assert.equal(
        mq.latex(),
        '\\begin{bmatrix}1&2\\\\&\\\\5&6\\end{bmatrix}',
        'row is kept'
      );
    });

    test('Backspace at the start of an empty column removes it', function () {
      mq.latex('\\begin{bmatrix}1&&3\\\\4&&6\\end{bmatrix}');
      mq.keystroke('Home Right Right Right');
      assertCursorIn(0, 1);
      mq.keystroke('Backspace');
      assert.equal(mq.latex(), '\\begin{bmatrix}1&3\\\\4&6\\end{bmatrix}');
      assertCursorIn(0, 0, 'cursor lands in the column on the left');
      assert.equal(cursor[R], 0, 'at the end of the cell');
    });

    test('Backspace at the start of a filled row skips the placeholder column', function () {
      mq.latex('\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}');
      mq.keystroke('Home Right Down Backspace');
      assert.equal(mq.latex(), '\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}');
      assertCursorIn(
        0,
        1,
        'cursor lands in the last real cell of the row above'
      );
      assert.equal(cursor[R], 0, 'at the end of the cell');
    });

    test('Del at the end of a filled row skips the placeholder column', function () {
      mq.latex('\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}');
      mq.keystroke('Home Right Right Right Right Del');
      assert.equal(mq.latex(), '\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}');
      assertCursorIn(1, 0, 'cursor lands in the first cell of the row below');
      assert.equal(cursor[L], 0, 'at the start of the cell');
    });

    test('Backspace at the start of the first cell leaves the matrix', function () {
      mq.latex('\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}');
      mq.keystroke('Home Right Backspace');
      assert.equal(mq.latex(), '\\begin{bmatrix}1&2\\\\3&4\\end{bmatrix}');
      assert.equal(cursor.parent, controller.root);
      assert.equal(cursor[R], matrixBlock());
    });

    test('Backspace in a single cell removes the brackets', function () {
      mq.latex('2+\\begin{bmatrix}3x\\end{bmatrix}');
      mq.keystroke('Home Right Right Right Backspace');
      assert.equal(mq.latex(), '2+3x');
      assert.equal(cursor.parent, controller.root);
      assert.equal(cursor[R].latex(), '3', 'cursor stays left of the content');
    });

    test('Del in a single cell removes the brackets', function () {
      mq.latex('\\begin{bmatrix}3\\end{bmatrix}+2');
      mq.keystroke('Home Right Right Del');
      assert.equal(mq.latex(), '3+2');
      assert.equal(cursor[L].latex(), '3', 'cursor stays right of the content');
    });

    test('Backspace in an empty matrix removes it', function () {
      mq.typedText('matrix');
      mq.keystroke('Backspace');
      assert.equal(mq.latex(), '');
    });
  });
});
