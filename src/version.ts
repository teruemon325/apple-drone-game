// Newest first. Every update that goes public adds one entry at the top:
// 1.0 -> 1.1 for additions and fixes, 1.9 -> 1.10, and 2.0 for a big renewal.
// Keep "version" in package.json the same (1.1 -> 1.1.0).
export type Release = { version: string; date: string; notes: string[] };
export const releases: Release[] = [
  { version: '1.1', date: '2027-01-02', notes: ['農業支援AIロボットの名前が「ファムロボくん」になりました'] },
  { version: '1.0', date: '2027-01-01', notes: ['正式公開'] },
];
export const releaseDate = (date: string) => {
  const [year, month, day] = date.split('-').map(Number);
  return `${year}年${month}月${day}日`;
};
export const versionLabel = `バージョン ${releases[0].version}（${releaseDate(releases[0].date)}）`;
