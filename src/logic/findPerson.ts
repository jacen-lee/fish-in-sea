export type FoundPerson = {
  name: string;
  about: string;
  photo: string | null;
};

type SearchPage = {
  title?: string;
  description?: string | null;
  excerpt?: string;
  thumbnail?: { url?: string } | null;
};

export async function findPeople(name: string, company: string): Promise<FoundPerson[]> {
  const query = [name.trim(), company.trim()].filter((part) => part.length > 0).join(' ');
  if (query.length === 0) {
    return [];
  }
  const url = `https://en.wikipedia.org/w/rest.php/v1/search/page?q=${encodeURIComponent(query)}&limit=6`;
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'FishInSea/1.0 (public figure lookup)',
    },
  });
  if (!response.ok) {
    throw new Error('Search failed');
  }
  const body = (await response.json()) as { pages?: SearchPage[] };
  const pages = body.pages ?? [];
  return pages
    .map((page) => ({
      name: page.title?.trim() ?? '',
      about: page.description?.trim() || plain(page.excerpt ?? ''),
      photo: photoUrl(page.thumbnail?.url),
    }))
    .filter((person) => person.name.length > 0)
    .sort((a, b) => rank(b, name, company) - rank(a, name, company))
    .slice(0, 4);
}

function rank(person: FoundPerson, name: string, company: string) {
  const title = person.name.toLowerCase();
  const wanted = name.trim().toLowerCase();
  const studio = company.trim().toLowerCase();
  let score = 0;
  if (title === wanted) {
    score += 6;
  } else if (wanted.length > 0 && title.includes(wanted)) {
    score += 3;
  }
  if (studio.length > 1 && person.about.toLowerCase().includes(studio)) {
    score += 4;
  }
  if (person.photo) {
    score += 1;
  }
  return score;
}

function photoUrl(url: string | undefined) {
  if (!url) {
    return null;
  }
  const full = url.startsWith('//') ? `https:${url}` : url;
  return full.replace(/\/\d+px-/, '/320px-');
}

function plain(html: string) {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}
