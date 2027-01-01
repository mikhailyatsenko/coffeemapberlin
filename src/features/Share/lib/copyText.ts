/** Whether the text is in the clipboard now: the browser may refuse, or have none on an unsafe connection. */
export const copyText = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
};
