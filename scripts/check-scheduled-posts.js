// biome-ignore-all lint/suspicious/noConsole: CLI スクリプトのため
/**
 * 公開時刻を迎えた予約投稿があるか調べる（GitHub Actions の scheduled-publish.yml から実行される）
 *
 * 使い方:
 *   node scripts/check-scheduled-posts.js [--window-minutes 120]
 *
 * - publishedAt が「現在時刻 - window」より後かつ現在時刻以前の記事を、公開時刻を迎えた予約投稿とみなす
 * - 定期実行の遅延や取りこぼしに備え、window は実行間隔より長めにとる（再ビルドが重複しても問題ない）
 * - GitHub Actions 上では結果を $GITHUB_OUTPUT に due=true|false として書き出す
 * - frontmatter の解析は外部パッケージを使わず publishedAt の行だけを読む
 */
import { appendFile, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { BLOG_CONTENT_DIR } from "../src/libs/blogImage.ts";

const { values } = parseArgs({
	options: {
		"window-minutes": { type: "string", default: "120" },
	},
});

const windowMinutes = Number(values["window-minutes"]);
if (!Number.isFinite(windowMinutes) || windowMinutes <= 0) {
	console.error("error: --window-minutes には正の数を指定してください");
	process.exit(1);
}

/**
 * frontmatter の publishedAt を Date にする
 *
 * Astro（YAML）と同じく、日付のみ・タイムゾーン指定なしの値は UTC として解釈する。
 */
const parsePublishedAt = (markdown) => {
	const frontmatter = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1];
	const raw = frontmatter?.match(/^publishedAt:\s*(.+?)\s*(?:#.*)?$/m)?.[1];
	if (!raw) return null;

	let value = raw.replace(/^(["'])(.*)\1$/, "$2").trim();
	if (/^\d{4}-\d{2}-\d{2}$/.test(value)) value += "T00:00:00Z";
	else if (!/(?:Z|[+-]\d{2}:?\d{2})$/i.test(value)) value = `${value.replace(" ", "T")}Z`;

	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? null : date;
};

const blogDir = path.join(process.cwd(), BLOG_CONTENT_DIR);
const files = (await readdir(blogDir, { recursive: true })).filter((file) => file.endsWith(".md"));

const now = new Date();
const from = new Date(now.getTime() - windowMinutes * 60 * 1000);

const due = [];
for (const file of files) {
	const publishedAt = parsePublishedAt(await readFile(path.join(blogDir, file), "utf-8"));
	if (publishedAt && publishedAt > from && publishedAt <= now) {
		due.push({ file, publishedAt });
	}
}

console.log(
	`checked ${files.length} posts (${from.toISOString()} < publishedAt <= ${now.toISOString()})`,
);
for (const { file, publishedAt } of due) {
	console.log(`due: ${path.join(BLOG_CONTENT_DIR, file)} (${publishedAt.toISOString()})`);
}

if (process.env.GITHUB_OUTPUT) {
	await appendFile(process.env.GITHUB_OUTPUT, `due=${due.length > 0}\n`);
}
