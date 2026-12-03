import { useState } from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ChangeDrawer } from './ChangeDrawer';
import { ApiError, type ReviewApi } from '../api/reviewApi';
import { SAMPLE_DETAIL } from '../test/fixtures';
import type { ChangeApplication } from '../types';

interface HarnessProps {
  api: ReviewApi;
  readonly: boolean;
}

function Harness({ api, readonly }: HarnessProps) {
  const [detail, setDetail] = useState<ChangeApplication>(SAMPLE_DETAIL);
  const [open, setOpen] = useState(true);
  const [flash, setFlash] = useState('');
  return (
    <div>
      <span data-testid="drawer-state">{open ? 'open' : 'closed'}</span>
      <span data-testid="flash-text">{flash}</span>
      <ChangeDrawer
        open={open}
        detail={detail}
        readonly={readonly}
        api={api}
        onClose={() => setOpen(false)}
        onChanged={setFlash}
        onRefresh={async (id: string) => {
          const next = await api.getChange(id);
          setDetail(next);
          return next;
        }}
      />
    </div>
  );
}

function createApi() {
  const listChanges = vi.fn().mockResolvedValue([]);
  const getChange = vi.fn().mockResolvedValue({ ...SAMPLE_DETAIL, version: 4 });
  const approveChange = vi.fn().mockResolvedValue({
    id: SAMPLE_DETAIL.id,
    status: 'approved' as const,
    accepted_fields: SAMPLE_DETAIL.fields.map((field) => field.key),
    version: 4
  });
  const rejectChange = vi.fn().mockResolvedValue({ ...SAMPLE_DETAIL, status: 'rejected' as const, version: 4 });
  const api: ReviewApi = { listChanges, getChange, approveChange, rejectChange };
  return { api, listChanges, getChange, approveChange, rejectChange };
}

function reasonBox(): HTMLElement {
  return within(screen.getByTestId('unaccepted-reason')).getByRole('textbox');
}

describe('变更详情抽屉', () => {
  let api: ReviewApi;
  let approveChange: ReturnType<typeof vi.fn>;
  let rejectChange: ReturnType<typeof vi.fn>;
  let getChange: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    const created = createApi();
    api = created.api;
    approveChange = created.approveChange;
    rejectChange = created.rejectChange;
    getChange = created.getChange;
  });

  it('默认全选，逐字段展示当前值/申请值差异（文本标红标绿、标签新增移除、图片左右并排）', async () => {
    render(<Harness api={api} readonly={false} />);

    const boxes = await screen.findAllByRole('checkbox');
    expect(boxes).toHaveLength(4);
    boxes.forEach((box) => expect(box).toBeChecked());

    const removed = document.querySelector('[data-testid="diff-current"] .seg--removed');
    const added = document.querySelector('[data-testid="diff-requested"] .seg--added');
    expect(removed).not.toBeNull();
    expect(added).not.toBeNull();
    expect(added?.textContent?.length).toBeGreaterThan(0);

    const tagRow = screen.getByTestId('field-row-business_scope');
    expect(within(tagRow).getByText('精密铸造').closest('.tag-chip--added')).not.toBeNull();
    expect(within(tagRow).getByText('设备租赁').closest('.tag-chip--removed')).not.toBeNull();

    const imageRow = screen.getByTestId('field-row-business_license');
    expect(within(imageRow).getByAltText('营业执照 当前值')).toBeInTheDocument();
    expect(within(imageRow).getByAltText('营业执照 申请值')).toBeInTheDocument();
  });

  it('AC2：取消勾选一个字段且原因为空时，确认按钮不可用；填写原因后恢复', async () => {
    const user = userEvent.setup();
    render(<Harness api={api} readonly={false} />);

    const approveButton = await screen.findByRole('button', { name: '确认通过' });
    expect(approveButton).toBeEnabled();

    const addressBox = screen.getByRole('checkbox', { name: '注册地址' });
    await user.click(addressBox);
    expect(addressBox).not.toBeChecked();

    expect(screen.getByRole('button', { name: '确认通过' })).toBeDisabled();
    expect(screen.getByTestId('approve-hint')).toHaveTextContent('取消勾选字段时必须填写原因');
    expect(screen.getByTestId('reason-state')).toHaveTextContent('取消勾选字段时必须填写原因');

    await user.type(reasonBox(), '地址变更需补充产权证明');
    expect(screen.getByRole('button', { name: '确认通过' })).toBeEnabled();

    await user.clear(reasonBox());
    expect(screen.getByRole('button', { name: '确认通过' })).toBeDisabled();
  });

  it('AC3：调用通过接口时 accepted_fields 与勾选结果完全一致', async () => {
    const user = userEvent.setup();
    render(<Harness api={api} readonly={false} />);

    await user.click(await screen.findByRole('checkbox', { name: '经营范围标签' }));
    await user.type(reasonBox(), '经营范围待补充材料');

    const checkedKeys = screen
      .getAllByRole('checkbox')
      .filter((box) => (box as HTMLInputElement).checked)
      .map((box) => (box as HTMLInputElement).closest('[data-testid]')?.getAttribute('data-testid'));
    expect(checkedKeys).toEqual(['field-row-short_name', 'field-row-registered_address', 'field-row-business_license']);

    await user.click(screen.getByRole('button', { name: '确认通过' }));
    await waitFor(() => expect(approveChange).toHaveBeenCalledTimes(1));

    expect(approveChange).toHaveBeenCalledWith(SAMPLE_DETAIL.id, {
      accepted_fields: ['short_name', 'registered_address', 'business_license'],
      reason: '经营范围待补充材料',
      version: 3
    });
    await waitFor(() => expect(screen.getByTestId('drawer-state')).toHaveTextContent('closed'));
  });

  it('全部勾选时 reason 传 null，accepted_fields 覆盖全部字段', async () => {
    const user = userEvent.setup();
    render(<Harness api={api} readonly={false} />);
    await user.click(await screen.findByRole('button', { name: '确认通过' }));
    await waitFor(() => expect(approveChange).toHaveBeenCalledTimes(1));
    expect(approveChange).toHaveBeenCalledWith(SAMPLE_DETAIL.id, {
      accepted_fields: ['short_name', 'registered_address', 'business_scope', 'business_license'],
      reason: null,
      version: 3
    });
  });

  it('409 STALE_CHANGE：弹窗提示并提供刷新按钮，刷新后版本前进', async () => {
    approveChange.mockRejectedValueOnce(new ApiError('STALE_CHANGE', '企业资料已被其他人修改', 409));
    const user = userEvent.setup();
    render(<Harness api={api} readonly={false} />);

    await user.click(await screen.findByRole('button', { name: '确认通过' }));
    expect(await screen.findByText('企业资料已被其他人修改，请刷新后重新确认')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '刷新' }));
    await waitFor(() => expect(getChange).toHaveBeenCalledWith(SAMPLE_DETAIL.id));
    expect(await screen.findByText('单据版本：v4')).toBeInTheDocument();
  });

  it('全部驳回：原因不足 5 字时按钮不可用，5-200 字时提交原因', async () => {
    const user = userEvent.setup();
    render(<Harness api={api} readonly={false} />);

    await user.click(await screen.findByRole('button', { name: '全部驳回' }));
    const box = within(screen.getByTestId('reject-reason')).getByRole('textbox');

    expect(screen.getByRole('button', { name: '确定驳回' })).toBeDisabled();
    await user.type(box, '资料不全');
    expect(screen.getByTestId('reject-reason-state')).toHaveTextContent('驳回原因至少 5 个字');
    expect(screen.getByRole('button', { name: '确定驳回' })).toBeDisabled();

    await user.type(box, '，请补充产权证明');
    expect(screen.getByRole('button', { name: '确定驳回' })).toBeEnabled();
    await user.click(screen.getByRole('button', { name: '确定驳回' }));

    await waitFor(() => expect(rejectChange).toHaveBeenCalledWith(SAMPLE_DETAIL.id, {
      reason: '资料不全，请补充产权证明',
      version: 3
    }));
  });

  it('无 enterprise_change.review 权限时只读：勾选框禁用、按钮禁用、提示只读', async () => {
    render(<Harness api={api} readonly />);

    expect(await screen.findByTestId('readonly-banner')).toHaveTextContent('只读模式');
    screen.getAllByRole('checkbox').forEach((box) => expect(box).toBeDisabled());
    expect(screen.getByRole('button', { name: '确认通过' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '全部驳回' })).toBeDisabled();
    expect(screen.getByTestId('approve-hint')).toHaveTextContent('只读模式');
    expect(approveChange).not.toHaveBeenCalled();
  });

  it('边界：取消勾选后只输入空格仍不可用（原因按去空格后计长）', async () => {
    const user = userEvent.setup();
    render(<Harness api={api} readonly={false} />);

    await user.click(await screen.findByRole('checkbox', { name: '注册地址' }));
    await user.type(reasonBox(), '    ');
    expect(screen.getByRole('button', { name: '确认通过' })).toBeDisabled();
    expect(screen.getByTestId('reason-state')).toHaveTextContent('取消勾选字段时必须填写原因');
  });

  it('边界：全部取消勾选时禁止提交，提示改用全部驳回', async () => {
    const user = userEvent.setup();
    render(<Harness api={api} readonly={false} />);

    const boxes = await screen.findAllByRole('checkbox');
    for (const box of boxes) {
      await user.click(box);
    }
    boxes.forEach((box) => expect(box).not.toBeChecked());
    expect(screen.getByRole('button', { name: '确认通过' })).toBeDisabled();
    expect(screen.getByTestId('reason-state')).toHaveTextContent('取消勾选字段时必须填写原因');

    await user.type(reasonBox(), '四项资料均需重新核对');
    expect(screen.getByRole('button', { name: '确认通过' })).toBeDisabled();
    expect(screen.getByTestId('approve-hint')).toHaveTextContent('至少要采纳一个字段');
  });

  it('边界：accepted_fields 按字段定义顺序排列，与点击顺序无关', async () => {
    const user = userEvent.setup();
    render(<Harness api={api} readonly={false} />);

    await user.click(await screen.findByRole('checkbox', { name: '营业执照' }));
    await user.click(screen.getByRole('checkbox', { name: '企业简称' }));
    await user.type(reasonBox(), '证照名称待换发');
    await user.click(screen.getByRole('button', { name: '确认通过' }));
    await waitFor(() => expect(approveChange).toHaveBeenCalledTimes(1));

    expect(approveChange).toHaveBeenCalledWith(SAMPLE_DETAIL.id, {
      accepted_fields: ['registered_address', 'business_scope'],
      reason: '证照名称待换发',
      version: 3
    });
  });
});
