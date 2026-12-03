/** 字符级差异与标签差异计算。 */

export type SegmentType = 'same' | 'added' | 'removed';

export interface DiffSegment {
  value: string;
  type: SegmentType;
}

function push(list: DiffSegment[], type: SegmentType, value: string): void {
  if (value === '') return;
  const last = list[list.length - 1];
  if (last && last.type === type) {
    last.value += value;
  } else {
    list.push({ value, type });
  }
}

export interface CharDiffResult {
  before: DiffSegment[];
  after: DiffSegment[];
}

/** 以最长公共子序列做字符级比较，before 侧标出被删除的字符，after 侧标出新增的字符。 */
export function diffChars(before: string, after: string): CharDiffResult {
  const a = Array.from(before);
  const b = Array.from(after);
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const beforeSegments: DiffSegment[] = [];
  const afterSegments: DiffSegment[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      push(beforeSegments, 'same', a[i]);
      push(afterSegments, 'same', b[j]);
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      push(beforeSegments, 'removed', a[i]);
      i += 1;
    } else {
      push(afterSegments, 'added', b[j]);
      j += 1;
    }
  }
  while (i < m) {
    push(beforeSegments, 'removed', a[i]);
    i += 1;
  }
  while (j < n) {
    push(afterSegments, 'added', b[j]);
    j += 1;
  }
  return { before: beforeSegments, after: afterSegments };
}

export interface TagDiffResult {
  added: string[];
  removed: string[];
}

/** 标签字段：申请值中存在、当前值中不存在 = 新增；反之 = 移除。 */
export function diffTags(currentTags: string[], requestedTags: string[]): TagDiffResult {
  const current = new Set(currentTags);
  const requested = new Set(requestedTags);
  return {
    added: requestedTags.filter((tag) => !current.has(tag)),
    removed: currentTags.filter((tag) => !requested.has(tag))
  };
}
