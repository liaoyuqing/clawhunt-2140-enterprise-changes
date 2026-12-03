import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EnterpriseChangesPage } from './EnterpriseChangesPage';
import type { ReviewApi } from '../api/reviewApi';
import { VIEWER_SESSION } from '../api/permissions';
import { makeRow } from '../test/fixtures';

const rows = [
  makeRow({ id: 'r1', enterprise_short_name: '星河智造', status: 'pending', submitted_at: '2026-12-02T10:24:00+08:00' }),
  makeRow({ id: 'r2', enterprise_short_name: '云栖禾木', status: 'pending', submitted_at: '2026-11-20T08:00:00+08:00' })
];

function createApi() {
  const listChanges = vi.fn().mockResolvedValue(rows);
  const getChange = vi.fn().mockResolvedValue(rows[0]);
  const approveChange = vi.fn().mockResolvedValue({ id: 'r1', status: 'approved' as const, accepted_fields: [], version: 4 });
  const rejectChange = vi.fn().mockResolvedValue({ ...rows[0], status: 'rejected' as const });
  const api: ReviewApi = { listChanges, getChange, approveChange, rejectChange };
  return { api, listChanges, getChange };
}

describe('企业资料变更列表页', () => {
  it('AC1：渲染五个状态 Tabs 与固定五列，默认进入待确认', async () => {
    const { api, listChanges } = createApi();
    render(<EnterpriseChangesPage api={api} />);

    expect(await screen.findByText('星河智造')).toBeInTheDocument();
    expect(listChanges).toHaveBeenCalledWith({ status: 'pending', keyword: '', dateFrom: '', dateTo: '' });

    const tabs = within(screen.getByTestId('status-tabs'));
    ['待确认', '已通过', '部分通过', '已驳回', '已撤回'].forEach((label) => {
      expect(tabs.getByText(label)).toBeInTheDocument();
    });

    const table = within(screen.getByTestId('changes-table'));
    ['企业简称', '提交人', '修改字段数', '提交时间', '状态'].forEach((title) => {
      expect(table.getByText(title)).toBeInTheDocument();
    });
    expect(screen.getByTestId('row-count')).toHaveTextContent('共 2 条');
  });

  it('切换状态 Tab 会带对应 status 重新查询', async () => {
    const { api, listChanges } = createApi();
    const user = userEvent.setup();
    render(<EnterpriseChangesPage api={api} />);
    await screen.findByText('星河智造');

    await user.click(within(screen.getByTestId('status-tabs')).getByText('已通过'));
    await waitFor(() => expect(listChanges).toHaveBeenLastCalledWith({ status: 'approved', keyword: '', dateFrom: '', dateTo: '' }));
  });

  it('按企业名称筛选会带 keyword 重新查询', async () => {
    const { api, listChanges } = createApi();
    const user = userEvent.setup();
    render(<EnterpriseChangesPage api={api} />);
    await screen.findByText('星河智造');

    const keywordInput = within(screen.getByTestId('filter-keyword')).getByRole('textbox');
    await user.type(keywordInput, '星');
    await waitFor(() => expect(listChanges).toHaveBeenLastCalledWith({ status: 'pending', keyword: '星', dateFrom: '', dateTo: '' }));
  });

  it('点击企业简称打开详情抽屉并展示变更字段', async () => {
    const { api } = createApi();
    const user = userEvent.setup();
    render(<EnterpriseChangesPage api={api} />);
    await user.click(await screen.findByText('星河智造'));
    expect(await screen.findByText('变更字段：4')).toBeInTheDocument();
    expect(screen.getByTestId('field-row-short_name')).toBeInTheDocument();
  });

  it('无审核权限时页面只读，抽屉内勾选框禁用', async () => {
    const { api } = createApi();
    const user = userEvent.setup();
    render(<EnterpriseChangesPage api={api} session={VIEWER_SESSION} />);

    expect(await screen.findByTestId('page-readonly-tag')).toBeInTheDocument();
    await user.click(await screen.findByText('星河智造'));
    expect(await screen.findByTestId('readonly-banner')).toBeInTheDocument();
    screen.getAllByRole('checkbox').forEach((box) => expect(box).toBeDisabled());
  });

  it('列表加载失败时展示错误而不是空表', async () => {
    const { api, listChanges } = createApi();
    listChanges.mockRejectedValueOnce(new Error('网络异常'));
    render(<EnterpriseChangesPage api={api} />);
    expect(await screen.findByRole('alert')).toHaveTextContent('网络异常');
  });
});
