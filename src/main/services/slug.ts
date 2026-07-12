const DIACRITICS_PATTERN = new RegExp('[̀-ͯ]', 'g');

export function slugify(input: string): string {
  const normalized = input
    .normalize('NFKD')
    .replace(DIACRITICS_PATTERN, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return normalized.length > 0 ? normalized : 'app';
}

export function makeUniqueSlug(base: string, existingIds: readonly string[]): string {
  const slug = slugify(base);
  if (!existingIds.includes(slug)) {
    return slug;
  }

  let suffix = 2;
  while (existingIds.includes(`${slug}-${suffix}`)) {
    suffix += 1;
  }
  return `${slug}-${suffix}`;
}
