import { describe, expect, it } from 'vitest';
import { countByStatus, filterChanges } from './filter';
import { makeRow } from '../test/fixtures';

const rows = [
  makeRow({ id: 'r1', enterprise_short_name: '星河智造', status: 'pending', submitted_at: '2026-12-02T10:24:00+08:00' }),
  makeRow({ id: 'r2', enterprise_short_name: '云栖禾木', status: 'pending', submitted_at: '2026-11-20T08:00:00+08:00' }),
  makeRow({ id: 'r3', enterprise_short_name: '青禾电子', status: 'approved', submitted_at: '2026-12-01T11:45:00+08:00' })
];

describe('filterChanges', () => {
  it('按状态 Tabs 过滤', () => {
    const result = filterChanges(rows, { status: 'approved', keyword: '', dateFrom: '', dateTo: '' });
    expect(result.map((row) => row.id)).toEqual(['r3']);
  });

  it('按企业名称模糊匹配简称与全称', () => {
    expect(filterChanges(rows, { status: 'pending', keyword: '云栖', dateFrom: '', dateTo: '' }).map((row) => row.id)).toEqual(['r2']);
    expect(filterChanges(rows, { status: 'pending', keyword: '示例有限公司', dateFrom: '', dateTo: '' }).map((row) => row.id)).toEqual(['r1', 'r2']);
    expect(filterChanges(rows, { status: 'pending', keyword: '  星河  ', dateFrom: '', dateTo: '' }).map((row) => row.id)).toEqual(['r1']);
  });

  it('按提交时间区间过滤（含边界日）', () => {
    const result = filterChanges(rows, { status: 'pending', keyword: '', dateFrom: '2026-12-01', dateTo: '2026-12-02' });
    expect(result.map((row) => row.id)).toEqual(['r1']);
    const boundary = filterChanges(rows, { status: 'pending', keyword: '', dateFrom: '2026-11-20', dateTo: '2026-11-20' });
    expect(boundary.map((row) => row.id)).toEqual(['r2']);
  });

  it('区间起点晚于终点时没有结果', () => {
    const result = filterChanges(rows, { status: 'pending', keyword: '', dateFrom: '2026-12-05', dateTo: '2026-12-01' });
    expect(result).toEqual([]);
  });
});

describe('countByStatus', () => {
  it('按状态计数，缺失状态为 0', () => {
    const counts = countByStatus(rows);
    expect(counts).toEqual({ pending: 2, approved: 1, partial: 0, rejected: 0, withdrawn: 0 });
  });
});
