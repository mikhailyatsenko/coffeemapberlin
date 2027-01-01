/** What a browser says when the person closed its window, or when one is open already. */
const NO_ERRORS = ['AbortError', 'InvalidStateError'];

/** The browser's own window for sharing; false when it has none or doesn't open it here. */
export const openShareWindow = async (data: { title: string; url: string }) => {
  // Missing in some browsers and on an unsafe connection, whatever the types say.
  if (!(navigator.share as Navigator['share'] | undefined)) return false;
  try {
    await navigator.share(data);
    return true;
  } catch (error) {
    return error instanceof DOMException && NO_ERRORS.includes(error.name);
  }
};
