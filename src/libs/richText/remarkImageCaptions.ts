/**
 * 画像のタイトルをキャプションに変換する remark プラグイン（ビルド時のみ実行）
 *
 * 画像だけの段落に書いた `![代替テキスト](./photo.png "キャプション")` を
 * `<figure class="image-figure"><img ...><figcaption>キャプション</figcaption></figure>` に変換する。
 * タイトルのない画像や、文中に置いた画像はそのまま。
 */

type Node = {
	type: string;
	value?: string;
	title?: string | null;
	children?: Node[];
	data?: Record<string, unknown>;
};

/** 段落の中身が（前後の空白を除いて）画像 1 つだけなら、その画像を返す */
const getSoleImage = (node: Node): Node | null => {
	if (node.type !== "paragraph" || !node.children) return null;
	const children = node.children.filter(
		(child) => !(child.type === "text" && !child.value?.trim()),
	);
	if (children.length !== 1 || children[0].type !== "image") return null;
	return children[0];
};

const visitParents = (node: Node) => {
	for (const child of node.children ?? []) {
		const image = getSoleImage(child);
		const caption = image?.title?.trim();
		if (image && caption) {
			// title 属性として残すとツールチップでキャプションが二重に見えるため消す
			image.title = null;
			child.data = { hName: "figure", hProperties: { className: ["image-figure"] } };
			child.children = [
				image,
				{
					type: "imageCaption",
					data: { hName: "figcaption" },
					children: [{ type: "text", value: caption }],
				},
			];
			continue;
		}
		visitParents(child);
	}
};

export const remarkImageCaptions = () => {
	return (tree: Node) => {
		visitParents(tree);
	};
};
