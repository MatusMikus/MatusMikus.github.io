import { type CollectionEntry, getCollection } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

/** Drafts are shown while running `npm run dev`, but never in a production build. */
export function isVisible(post: Post) {
	return import.meta.env.DEV || !post.data.draft;
}

/** All posts that should be published, newest first. */
export async function getPublishedPosts() {
	const posts = await getCollection('blog', isVisible);
	return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

/**
 * Neighbours of a post within its series.
 * `next` is a published post; `upcoming` is the next part when it exists only as a draft.
 */
export async function getSeriesNav(post: Post) {
	const series = post.data.series;
	if (!series) return null;

	const parts = (await getCollection('blog', (p) => p.data.series?.name === series.name)).sort(
		(a, b) => a.data.series!.part - b.data.series!.part,
	);
	const i = parts.findIndex((p) => p.id === post.id);
	const prev = parts.slice(0, i).reverse().find(isVisible);
	const following = parts[i + 1];

	return {
		name: series.name,
		part: series.part,
		prev,
		next: following && isVisible(following) ? following : undefined,
		upcoming: following && !isVisible(following) ? following : undefined,
	};
}
