// biome-ignore-all lint/suspicious/noConsole: CLI スクリプトのため
/**
 * 公開時刻を迎えたのにサイトへ反映されていない予約投稿があるか調べる
 * （GitHub Actions の scheduled-publish.yml から実行される）
 *
 * 使い方:
 *   node scripts/check-scheduled-posts.js --site-url https://example.com [--lookback-days 7]
 *
 * - publishedAt が「現在時刻 - lookback」より後かつ現在時刻以前の記事のうち、
 *   公開中のサイトの RSS（/rss.xml）に載っていないものを「公開待ち」とみなす
 * - 実際のサイトの状態と比べるため、定期実行が失敗・欠落しても次回以降の実行で再ビルドされる
 * - lookback は確認対象を最近の記事に絞るためのもの（それより前の記事は公開済みとみなす）
 * - publishedAt を解釈できない記事があるとエラー終了する（公開されないまま気づけなくなるのを防ぐ）
 * - GitHub Actions 上では結果を $GITHUB_OUTPUT に due=true|false として書き出す
 * - 外部パッケージは使わず、frontmatter は publishedAt の行だけを読む
 */
import { appendFile, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { BLOG_CONTENT_DIR } from "../src/libs/blogImage.ts";

const { values } = parseArgs({
	options: {
		"site-url": { type: "string" },
		"lookback-days": { type: "string", default: "7" },
	},
});

const fail = (message) => {
	console.error(`error: ${message}`);
	process.exit(1);
};

const siteUrl = values["site-url"]?.trim().replace(/\/$/, "");
if (!siteUrl) fail("--site-url を指定してください");

const lookbackDays = Number(values["lookback-days"]);
if (!Number.isFinite(lookbackDays) || lookbackDays <= 0) {
	fail("--lookback-days には正の数を指定してください");
}

/**
 * frontmatter の publishedAt の値（文字列）を Date にする
 *
 * Astro（YAML）と同じく、日付のみ・タイムゾーン指定なしの値は UTC として解釈する。
 * 1 行で書かれた日付・日時のみ対応し、それ以外（ブロックスカラーなど）は null を返す。
 */
const parseDate = (raw) => {
	let value = raw.replace(/^(["'])(.*)\1$/, "$2").trim();
	if (/^\d{4}-\d{2}-\d{2}$/.test(value)) value += "T00:00:00Z";
	else if (/^\d{4}-\d{2}-\d{2}[T ]\d{1,2}:\d{2}/.test(value)) {
		value = value.replace(" ", "T");
		if (!/(?:Z|[+-]\d{2}(?::?\d{2})?)$/i.test(value)) value += "Z";
	} else return null;

	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? null : date;
};

/** frontmatter の publishedAt の行（無ければ null） */
const readPublishedAt = (markdown) => {
	const frontmatter = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1];
	return frontmatter?.match(/^publishedAt:[ \t]*(.*?)[ \t]*(?:#.*)?$/m)?.[1] ?? null;
};

/** Astro の glob ローダーと同じく、<slug>/index.md と <slug>.md から記事 ID を得る */
const toId = (file) => {
	const withoutExt = file.replace(/\.md$/, "");
	return (path.basename(withoutExt) === "index" ? path.dirname(withoutExt) : withoutExt)
		.split(path.sep)
		.join("/");
};

const blogDir = path.join(process.cwd(), BLOG_CONTENT_DIR);
const files = (await readdir(blogDir, { recursive: true })).filter((file) => file.endsWith(".md"));

const now = new Date();
const from = new Date(now.getTime() - lookbackDays * 24 * 60 * 60 * 1000);

const candidates = [];
const invalid = [];
for (const file of files) {
	const raw = readPublishedAt(await readFile(path.join(blogDir, file), "utf-8"));
	const publishedAt = raw === null ? null : parseDate(raw);
	if (publishedAt === null) {
		invalid.push(`${path.join(BLOG_CONTENT_DIR, file)}（publishedAt: ${raw ?? "なし"}）`);
	} else if (publishedAt > from && publishedAt <= now) {
		candidates.push({ id: toId(file), file, publishedAt });
	}
}

if (invalid.length > 0) {
	fail(
		[
			"publishedAt を解釈できない記事があります。1 行で `2026-12-24` か `2026-12-24T18:00:00+09:00` の形式で書いてください",
			...invalid.map((item) => `  - ${item}`),
		].join("\n"),
	);
}

console.log(
	`checked ${files.length} posts, ${candidates.length} published between ${from.toISOString()} and ${now.toISOString()}`,
);

let due = [];
if (candidates.length > 0) {
	// 公開中の記事は RSS にすべて載る（src/pages/rss.xml.js）
	const rssUrl = `${siteUrl}/rss.xml`;
	const response = await fetch(rssUrl, { headers: { "Cache-Control": "no-cache" } });
	if (!response.ok) fail(`${rssUrl} の取得に失敗しました（HTTP ${response.status}）`);
	const rss = await response.text();

	const liveIds = new Set(
		[...rss.matchAll(/<link>([^<]*)<\/link>/g)]
			.map(([, link]) => link.match(/\/blogs\/(.+?)\/?$/)?.[1])
			.filter(Boolean),
	);
	due = candidates.filter(({ id }) => !liveIds.has(id));

	for (const { id, publishedAt } of candidates) {
		const state = liveIds.has(id) ? "live" : "due";
		console.log(`${state}: ${id} (${publishedAt.toISOString()})`);
	}
}

if (process.env.GITHUB_OUTPUT) {
	await appendFile(process.env.GITHUB_OUTPUT, `due=${due.length > 0}\n`);
}
