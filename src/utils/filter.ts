import type { ChangeRow, ChangeStatus, ListQuery } from '../types';

export const STATUS_LABELS: Record<ChangeStatus, string> = {
  pending: '待确认',
  approved: '已通过',
  partial: '部分通过',
  rejected: '已驳回',
  withdrawn: '已撤回'
};

export const STATUS_ORDER: ChangeStatus[] = ['pending', 'approved', 'partial', 'rejected', 'withdrawn'];

export const STATUS_THEME: Record<ChangeStatus, 'primary' | 'success' | 'warning' | 'danger' | 'default'> = {
  pending: 'warning',
  approved: 'success',
  partial: 'primary',
  rejected: 'danger',
  withdrawn: 'default'
};

function dateOf(iso: string): string {
  return iso.slice(0, 10);
}

/** 状态 + 企业名称关键字 + 提交时间区间的联合筛选。 */
export function filterChanges(rows: ChangeRow[], query: ListQuery): ChangeRow[] {
  const keyword = query.keyword.trim().toLowerCase();
  return rows.filter((row) => {
    if (row.status !== query.status) return false;
    if (keyword !== '') {
      const haystack = `${row.enterprise_short_name} ${row.enterprise_full_name}`.toLowerCase();
      if (!haystack.includes(keyword)) return false;
    }
    const day = dateOf(row.submitted_at);
    if (query.dateFrom && day < query.dateFrom) return false;
    if (query.dateTo && day > query.dateTo) return false;
    return true;
  });
}

export function countByStatus(rows: ChangeRow[]): Record<ChangeStatus, number> {
  const result: Record<ChangeStatus, number> = {
    pending: 0,
    approved: 0,
    partial: 0,
    rejected: 0,
    withdrawn: 0
  };
  rows.forEach((row) => {
    result[row.status] += 1;
  });
  return result;
}
