export interface NavigatorOptions {
  count: number;
  start?: number;
  /** Pages that can't be hurried or skipped while their words come in. */
  holds?(index: number): boolean;
  /** `written` means show it complete, with no word-by-word entrance. */
  onShow(index: number, written: boolean): void;
  /** Hurry the words that are still appearing. */
  onFinish(): void;
}

export interface Navigator {
  begin(): void;
  next(): void;
  prev(): void;
  jump(index: number): void;
  /** The stage calls this when a moment's words are all in. */
  settled(index: number): void;
  readonly index: number;
}

export function createNavigator(options: NavigatorOptions): Navigator {
  const { count, onShow, onFinish } = options;
  let index = options.start ?? 0;
  let writing = true;

  const show = (target: number, written: boolean) => {
    index = target;
    writing = !written;
    onShow(target, written);
  };

  return {
    begin: () => show(index, false),
    next() {
      if (writing) {
        if (options.holds?.(index)) return;
        writing = false;
        onFinish();
      } else if (index < count - 1) {
        show(index + 1, false);
      }
    },
    prev() {
      if (index > 0) show(index - 1, true);
    },
    jump(target) {
      if (target === index || target < 0 || target >= count) return;
      show(target, target < index);
    },
    settled(target) {
      if (target === index) writing = false;
    },
    get index() {
      return index;
    },
  };
}
