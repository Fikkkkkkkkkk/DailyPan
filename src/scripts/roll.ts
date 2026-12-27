/** Sets the text and marks the digits that changed, so CSS can roll them into place. Digits are compared from the right: 10:00 -> 9:59. */
export function roll(element: HTMLElement | null, text: string): void {
  if (!element || element.textContent === text) return;
  const before = element.textContent?.match(/\d/g) ?? [];
  let left = text.match(/\d/g)?.length ?? 0;
  element.replaceChildren(
    ...text.split(/(\d)/).filter(Boolean).map((part) => {
      if (!/^\d$/.test(part)) return part;
      const digit = document.createElement('span');
      digit.textContent = part;
      digit.className = 'inline-block';
      digit.toggleAttribute('data-rolled', before.at(-left) !== part);
      left -= 1;
      return digit;
    }),
  );
}
