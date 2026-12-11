import React from "react";
import { createRoot, Root } from "react-dom/client";
import { NepaliDatePicker } from "../components/DatePicker";

/**
 * Mounts the NepaliDatePicker component into a DOM element.
 * This helper allows using the date picker without writing React code.
 * Browser only (it needs the DOM); requires React 18+.
 *
 * @param element The DOM element (or selector) to mount into
 * @param props DatePicker props (onChange, theme, etc.)
 */
export function mountNepaliDatePicker(
  element: HTMLElement | string,
  props: any = {}
) {
  if (typeof document === "undefined") {
    console.error("NepaliDatePicker: mountNepaliDatePicker needs a browser DOM");
    return null;
  }

  const target =
    typeof element === "string" ? document.querySelector(element) : element;

  if (!target) {
    console.error("NepaliDatePicker: Target element not found", element);
    return null;
  }

  let root: Root | null = createRoot(target);

  const render = (newProps: any) => {
    root?.render(
      React.createElement(NepaliDatePicker, { ...props, ...newProps })
    );
  };

  // Initial render
  render(props);

  return {
    unmount: () => {
      root?.unmount();
      root = null;
    },
    setValue: (val: string) => {
      render({ value: val });
    },
  };
}
