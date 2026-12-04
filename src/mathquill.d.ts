declare namespace MathQuill {
  /** The global MathQuill object */
  interface MathQuill {
    getInterface(): v3.API;
  }

  type Direction = -1 | 1;

  namespace v3 {
    interface Config {
      ignoreNextMousedown?: (_el: MouseEvent) => boolean;
      substituteTextarea?: (tabbable?: boolean) => HTMLElement;

      restrictMismatchedBrackets?: boolean | 'none';
      typingSlashCreatesNewFraction?: boolean;
      charsThatBreakOutOfSupSub?: string;
      sumStartsWithNEquals?: boolean;
      autoSubscriptNumerals?: boolean;
      supSubsRequireOperand?: boolean;
      spaceBehavesLikeTab?: boolean;
      typingAsteriskWritesTimesSymbol?: boolean;
      typingSlashWritesDivisionSymbol?: boolean;
      typingPercentWritesPercentOf?: boolean;
      resetCursorOnBlur?: boolean | undefined;
      tabbable?: boolean;
      leftRightIntoCmdGoes?: 'up' | 'down';
      enableDigitGrouping?: boolean;
      tripleDotsAreEllipsis?: boolean;
      mouseEvents?: boolean;
      maxDepth?: number;
      disableCopyPaste?: boolean;
      statelessClipboard?: boolean;
      onPaste?: () => void;
      onCut?: () => void;
      overrideTypedText?: (text: string) => void;
      overrideKeystroke?: (key: string, event: KeyboardEvent) => void;
      autoOperatorNames?: string;
      infixOperatorNames?: string;
      prefixOperatorNames?: string;
      autoCommands?: string;
      logAriaAlerts?: boolean;
      autoParenthesizedFunctions?: string;
      quietEmptyDelimiters?: string;
      disableAutoSubstitutionInSubscripts?: boolean | { except: string };
      interpretTildeAsSim?: boolean;
      handlers?: HandlerOptions;
    }

    type HandlersWithDirection = 'moveOutOf' | 'deleteOutOf' | 'selectOutOf';
    type HandlersWithoutDirection =
      | 'reflow'
      | 'enter'
      | 'upOutOf'
      | 'downOutOf'
      | 'edited'
      | 'edit';
    type HandlerOptions = Partial<
      {
        [K in HandlersWithDirection]: (
          dir: Direction,
          mq: BaseMathQuill
        ) => void;
      } & {
        [K in HandlersWithoutDirection]: (mq: BaseMathQuill) => void;
      }
    >;
    type HandlerName = keyof HandlerOptions;

    interface EmbedOptions {
      latex?: () => string;
      text?: () => string;
      htmlString?: string;
    }
    type EmbedOptionsData = any;

    interface BaseMathQuill {
      id: number;
      __controller: any;
      innerFields?: EditableMathQuill[];
      data: { [key: string]: any };
      revert: () => HTMLElement;
      reflow: () => void;
      el: () => HTMLElement;
      getAriaLabel(): string;
      html: () => string;
      mathspeak: () => string;
      text(): string;
      selection(): {
        latex: string;
        startIndex: number;
        endIndex: number;
      };
      select: () => BaseMathQuill;
      cursorClientX(): number;

      //chainable methods
      config(opts: Config): this;
      latex(latex: string): this;
      latex(): string;
      setAriaLabel(str: string): this;
      blur(): this;
      focus(): this;
    }

    interface EditableMathQuill extends BaseMathQuill {
      select: () => EditableMathQuill;
      moveToDirEnd: (dir: Direction) => EditableMathQuill;
      moveToRightEnd: () => EditableMathQuill;
      moveToLeftEnd: () => EditableMathQuill;
      moveToClientX: (clientX: number) => EditableMathQuill;
      cmd: (latex: string) => EditableMathQuill;
      write: (latex: string) => EditableMathQuill;
      keystroke: (key: string, evt?: KeyboardEvent) => EditableMathQuill;
      typedText: (text: string) => EditableMathQuill;
      clearSelection: () => EditableMathQuill;
      deleteSelection: () => EditableMathQuill;
      getAriaPostLabel: () => string;
      setAriaPostLabel: (str: string, timeout?: number) => EditableMathQuill;
      ignoreNextMousedown: (func: () => boolean) => EditableMathQuill;
      clickAt: (x: number, y: number, el: HTMLElement) => EditableMathQuill;
    }

    interface API {
      (el: HTMLElement): BaseMathQuill | null;

      StaticMath(el: null | undefined): null;
      StaticMath(el: HTMLElement, config?: Config): BaseMathQuill;

      MathField(el: null | undefined): null;
      MathField(el: HTMLElement, config?: Config): EditableMathQuill;

      InnerMathField(el: null | undefined): null;
      InnerMathField(el: HTMLElement, config?: Config): EditableMathQuill;

      TextField?: {
        (el: null | undefined): null;
        (el: HTMLElement, config?: Config): EditableMathQuill;
      };

      L: -1;
      R: 1;
      config(options: Config): void;
      registerEmbed(
        name: string,
        options: (data: EmbedOptionsData) => EmbedOptions
      ): void;
    }
  }
}
