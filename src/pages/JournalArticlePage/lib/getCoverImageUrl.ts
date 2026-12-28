export const getCoverImageUrl = (formats: unknown, fallback?: string | null) => {
  if (fallback) {
    return fallback;
  }

  const typedFormats = formats as Record<string, { url: string }> | undefined;

  return typedFormats?.large?.url ?? typedFormats?.medium?.url ?? typedFormats?.small?.url ?? '';
};
