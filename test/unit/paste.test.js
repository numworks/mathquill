suite('paste', function () {
  const $ = window.test_only_jquery;
  var mq;
  setup(function () {
    mq = MQ.MathField($('<span></span>').appendTo('#mock')[0]);
  });

  function prayWellFormedPoint(pt) {
    prayWellFormed(pt.parent, pt[L], pt[R]);
  }

  function assertLatex(latex) {
    prayWellFormedPoint(mq.__controller.cursor);
    assert.equal(mq.latex(), latex);
  }

  function simulatePaste(mq, value) {
    const textarea = mq.el().querySelector('textarea');
    trigger.paste(textarea);
    textarea.value = value;
    trigger.input(textarea);
  }

  suite('√', function () {
    test('sqrt symbol in empty latex', function () {
      simulatePaste(mq, '√');
      assertLatex('\\sqrt{ }');
    });
    test('sqrt symbol in non-empty latex', function () {
      mq.latex('1+');
      simulatePaste(mq, '√');
      assertLatex('1+\\sqrt{ }');
    });
    test('sqrt symbol at start of non-empty latex', function () {
      mq.latex('1+');
      mq.moveToLeftEnd();
      simulatePaste(mq, '√');
      assertLatex('\\sqrt{ }1+');
    });
  });

  suite('√2', function () {
    test('sqrt symbol in empty latex', function () {
      simulatePaste(mq, '√2');
      assertLatex('\\sqrt{ }2');
    });
    test('sqrt symbol in non-empty latex', function () {
      mq.latex('1+');
      simulatePaste(mq, '√2');
      assertLatex('1+\\sqrt{ }2');
    });
    test('sqrt symbol at start of non-empty latex', function () {
      mq.latex('1+');
      mq.moveToLeftEnd();
      simulatePaste(mq, '√2');
      assertLatex('\\sqrt{ }21+');
    });
  });

  suite('sqrt text', function () {
    test('sqrt symbol in empty latex', function () {
      simulatePaste(mq, 'sqrt');
      assertLatex('sqrt');
    });
    test('sqrt symbol in non-empty latex', function () {
      mq.latex('1+');
      simulatePaste(mq, 'sqrt');
      assertLatex('1+sqrt');
    });
    test('sqrt symbol at start of non-empty latex', function () {
      mq.latex('1+');
      mq.moveToLeftEnd();
      simulatePaste(mq, 'sqrt');
      assertLatex('sqrt1+');
    });
  });

  suite('mathematical alphanumeric symbols', function () {
    test('styled letters and digits', function () {
      simulatePaste(mq, '𝑦=2𝑥+𝟏');
      assertLatex('y=2x+1');
    });
    test('italic h from the letterlike symbols block', function () {
      simulatePaste(mq, 'ℎ');
      assertLatex('h');
    });
    test('styled greek letters', function () {
      simulatePaste(mq, '2𝜋');
      assertLatex('2\\pi');
    });
    test('through the latex API', function () {
      mq.latex('𝐱^2');
      assertLatex('x^{2}');
    });
  });

  suite('full-width forms', function () {
    test('pasted as their ASCII counterparts', function () {
      simulatePaste(mq, 'ｙ＝２ｘ－１');
      assertLatex('y=2x-1');
    });
  });

  suite('invisible operators', function () {
    test('function application after a function name', function () {
      simulatePaste(mq, 'sin\u2061(𝑥)');
      assertLatex('\\sin(x)');
    });
    test('invisible times', function () {
      simulatePaste(mq, '2\u2062𝑥');
      assertLatex('2x');
    });
  });

  suite('superscripts and subscripts', function () {
    test('negative exponent', function () {
      simulatePaste(mq, '𝑥⁻¹');
      assertLatex('x^{-1}');
    });
    test('consecutive superscripts form a single exponent', function () {
      simulatePaste(mq, 'x²³');
      assertLatex('x^{23}');
    });
    test('subscript index', function () {
      simulatePaste(mq, 'uₙ₊₁=2uₙ');
      assertLatex('u_{n+1}=2u_{n}');
    });
    test('subscript followed by superscript', function () {
      simulatePaste(mq, 'x₁²');
      assertLatex('x_{1}^{2}');
    });
    test('kept as is in text', function () {
      mq.latex('\\text{χ²}');
      assertLatex('\\text{χ²}');
    });
  });

  suite('multiplication dots', function () {
    test('middle dot, dot operator and bullet operator', function () {
      simulatePaste(mq, '2·3⋅4');
      assertLatex('2\\cdot3\\cdot4');
    });
  });

  suite('prime', function () {
    test('prime symbol', function () {
      simulatePaste(mq, 'f′(x)');
      assertLatex("f'(x)");
    });
  });
});
