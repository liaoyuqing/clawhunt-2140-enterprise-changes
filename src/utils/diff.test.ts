import { describe, expect, it } from 'vitest';
import { diffChars, diffTags } from './diff';

function textOf(segments: { value: string }[]): string {
  return segments.map((segment) => segment.value).join('');
}

describe('diffChars 字符级差异', () => {
  it('拼接后仍是原文，只标记新增与删除', () => {
    const result = diffChars('星河智造', '星河智造装备');
    expect(textOf(result.before)).toBe('星河智造');
    expect(textOf(result.after)).toBe('星河智造装备');
    expect(result.before.every((segment) => segment.type === 'same')).toBe(true);
    expect(result.after.filter((segment) => segment.type === 'added').map((segment) => segment.value).join('')).toBe('装备');
  });

  it('中间插入与替换都能定位到具体字符', () => {
    const inserted = diffChars('云杉路 88 号', '云杉路 88 号 3 层');
    expect(inserted.after.some((segment) => segment.type === 'added')).toBe(true);
    const replaced = diffChars('滨海新区云杉路', '滨海新区云杉街');
    const removed = replaced.before.filter((segment) => segment.type === 'removed').map((segment) => segment.value).join('');
    const added = replaced.after.filter((segment) => segment.type === 'added').map((segment) => segment.value).join('');
    expect(removed).toBe('路');
    expect(added).toBe('街');
  });

  it('只高亮真正变化的字符，共同的前后缀与中段保持 same', () => {
    const replaced = diffChars('星河路', '星河街道');
    const removed = replaced.before.filter((s) => s.type === 'removed').map((s) => s.value).join('');
    const added = replaced.after.filter((s) => s.type === 'added').map((s) => s.value).join('');
    expect(removed).toBe('路');
    expect(added).toBe('街道');
    expect(replaced.before[0]).toEqual({ value: '星河', type: 'same' });
    const mid = diffChars('滨海云杉路88号', '滨海云杉街88号');
    const midRemoved = mid.before.filter((s) => s.type === 'removed').map((s) => s.value).join('');
    const midAdded = mid.after.filter((s) => s.type === 'added').map((s) => s.value).join('');
    expect(midRemoved).toBe('路');
    expect(midAdded).toBe('街');
  });
  it('完全相同、空串与一侧为空都安全', () => {
    const same = diffChars('地址一致', '地址一致');
    expect(same.before.every((segment) => segment.type === 'same')).toBe(true);
    expect(same.after.every((segment) => segment.type === 'same')).toBe(true);
    const empty = diffChars('', '');
    expect(empty.before).toEqual([]);
    expect(empty.after).toEqual([]);
    const onlyAdded = diffChars('', '新增内容');
    expect(onlyAdded.before).toEqual([]);
    expect(onlyAdded.after).toEqual([{ value: '新增内容', type: 'added' }]);
    const onlyRemoved = diffChars('被删除', '');
    expect(onlyRemoved.before).toEqual([{ value: '被删除', type: 'removed' }]);
    expect(onlyRemoved.after).toEqual([]);
  });
});

describe('diffTags 标签差异', () => {
  it('新增与移除分别归位', () => {
    const result = diffTags(['机械加工', '设备租赁'], ['机械加工', '精密铸造']);
    expect(result.added).toEqual(['精密铸造']);
    expect(result.removed).toEqual(['设备租赁']);
  });

  it('无变化时两边都为空', () => {
    const result = diffTags(['甲', '乙'], ['乙', '甲']);
    expect(result.added).toEqual([]);
    expect(result.removed).toEqual([]);
  });

  it('一侧为空时全部计为新增或移除', () => {
    expect(diffTags([], ['甲'])).toEqual({ added: ['甲'], removed: [] });
    expect(diffTags(['甲'], [])).toEqual({ added: [], removed: ['甲'] });
  });
});