import type { ReactElement } from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import App, { BLANK_ROOT_TEST_ID } from "../../src/App";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

class MissingBlankRootError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MissingBlankRootError";
  }
}

class UnexpectedVisibleContentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnexpectedVisibleContentError";
  }
}

function assertBlankRoot(container: HTMLElement): HTMLElement {
  const roots = container.querySelectorAll<HTMLElement>(
    `main[data-testid="${BLANK_ROOT_TEST_ID}"]`,
  );

  if (roots.length === 0) {
    throw new MissingBlankRootError(
      "Expected the CheapApp main root to be mounted, but no matching main element was found.",
    );
  }

  if (roots.length > 1) {
    throw new Error(`Expected one main root, found ${roots.length}.`);
  }

  const main = roots[0];
  if (main === undefined) {
    throw new MissingBlankRootError("Expected the CheapApp main root to be mounted.");
  }

  if (main.childElementCount > 0) {
    throw new UnexpectedVisibleContentError(
      `Expected intentional blankness, but the main root contains ${main.childElementCount} visible child element(s).`,
    );
  }

  if ((main.textContent ?? "") !== "") {
    throw new UnexpectedVisibleContentError(
      `Expected intentional blankness, but the main root contains visible text: ${JSON.stringify(main.textContent)}.`,
    );
  }

  return main;
}

describe("CheapApp blank root", () => {
  let container: HTMLElement;
  let root: Root | null;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement("div");
    document.body.appendChild(container);
    root = null;
  });

  afterEach(async () => {
    if (root !== null) {
      await act(async () => {
        root?.unmount();
      });
    }
    container.remove();
    document.body.innerHTML = "";
  });

  async function render(element: ReactElement): Promise<void> {
    root = createRoot(container);
    await act(async () => {
      root?.render(element);
    });
  }

  it("mounts one empty main element with the internal test identifier", async () => {
    await render(<App />);

    const main = assertBlankRoot(container);
    expect(main.tagName).toBe("MAIN");
    expect(main.getAttribute("data-testid")).toBe(BLANK_ROOT_TEST_ID);
    expect(main.childNodes).toHaveLength(0);
    expect(main.textContent).toBe("");
    expect(container.children).toHaveLength(1);
  });

  it("contains no starter content, controls, links, or media", async () => {
    await render(<App />);

    expect(
      container.querySelector(
        "button, a, input, textarea, select, img, svg, video, audio, canvas, h1, h2, p",
      ),
    ).toBeNull();
    expect(container.textContent).toBe("");
  });

  it("distinguishes a missing mount from intentional blankness", async () => {
    await render(<div data-testid="wrong-root" />);

    expect(() => assertBlankRoot(container)).toThrow(MissingBlankRootError);
    expect(() => assertBlankRoot(container)).toThrow(/to be mounted/);
  });

  it("distinguishes a visible child fixture from intentional blankness", async () => {
    await render(
      <main data-testid={BLANK_ROOT_TEST_ID}>
        <span>Welcome to the starter template</span>
      </main>,
    );

    expect(() => assertBlankRoot(container)).toThrow(UnexpectedVisibleContentError);
    expect(() => assertBlankRoot(container)).toThrow(/visible child element/);
  });

  it("distinguishes visible text from intentional blankness", async () => {
    await render(<main data-testid={BLANK_ROOT_TEST_ID}>Getting started</main>);

    expect(() => assertBlankRoot(container)).toThrow(UnexpectedVisibleContentError);
    expect(() => assertBlankRoot(container)).toThrow(/visible text/);
  });

  it("fails loudly when the root mount element is missing", async () => {
    expect(document.getElementById("root")).toBeNull();

    await expect(import("../../src/main")).rejects.toThrow(
      /missing #root mount element/,
    );
  });
});
