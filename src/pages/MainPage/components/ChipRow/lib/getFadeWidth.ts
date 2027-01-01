/** How much of each side of the row may lie under the fade. */
export const getFadeWidth = (row: HTMLElement) => parseFloat(getComputedStyle(row).scrollPaddingLeft) || 0;
