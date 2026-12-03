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

/**
 * 字符级比较：先剥离公共前缀与公共后缀（这部分一律判为 same），再对剩余中段做最长公共子序列比较。
 * 这样只高亮真正发生变化的那几个字符，不会把两边相同的片段标成新增或删除。
 */
export function diffChars(before: string, after: string): CharDiffResult {
  const a = Array.from(before);
  const b = Array.from(after);
  let head = 0;
  while (head < a.length && head < b.length && a[head] === b[head]) head += 1;
  let tail = 0;
  while (
    tail < a.length - head &&
    tail < b.length - head &&
    a[a.length - 1 - tail] === b[b.length - 1 - tail]
  ) tail += 1;

  const beforeSegments: DiffSegment[] = [];
  const afterSegments: DiffSegment[] = [];
  push(beforeSegments, 'same', a.slice(0, head).join(''));
  push(afterSegments, 'same', b.slice(0, head).join(''));

  const midA = a.slice(head, a.length - tail);
  const midB = b.slice(head, b.length - tail);
  const m = midA.length;
  const n = midB.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      dp[i][j] = midA[i] === midB[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (midA[i] === midB[j]) {
      push(beforeSegments, 'same', midA[i]);
      push(afterSegments, 'same', midB[j]);
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      push(beforeSegments, 'removed', midA[i]);
      i += 1;
    } else {
      push(afterSegments, 'added', midB[j]);
      j += 1;
    }
  }
  while (i < m) {
    push(beforeSegments, 'removed', midA[i]);
    i += 1;
  }
  while (j < n) {
    push(afterSegments, 'added', midB[j]);
    j += 1;
  }

  push(beforeSegments, 'same', a.slice(a.length - tail).join(''));
  push(afterSegments, 'same', b.slice(b.length - tail).join(''));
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