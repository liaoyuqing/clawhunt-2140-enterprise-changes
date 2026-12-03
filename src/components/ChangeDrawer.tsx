import { useState } from 'react';
import { Button, Checkbox, Dialog, Drawer, Tag, Textarea } from 'tdesign-react';
import { FieldDiff } from './FieldDiff';
import { isStaleChangeError, type ReviewApi } from '../api/reviewApi';
import { charLength, formatDateTime } from '../utils/format';
import { STATUS_LABELS, STATUS_THEME } from '../utils/filter';
import type { ChangeApplication } from '../types';

const TYPE_LABELS: Record<string, string> = {
  text: '文本',
  tag: '标签',
  image: '图片'
};

const REASON_MAX = 200;
const REJECT_MIN = 5;

export interface ChangeDrawerProps {
  open: boolean;
  detail: ChangeApplication | null;
  readonly: boolean;
  api: ReviewApi;
  onClose: () => void;
  onChanged: (message: string) => void;
  onRefresh: (id: string) => Promise<ChangeApplication>;
}

interface ReviewPanelProps extends Omit<ChangeDrawerProps, 'open'> {
  detail: ChangeApplication;
}

export function ReviewPanel({ detail, readonly, api, onClose, onChanged, onRefresh }: ReviewPanelProps) {
  const [checkedKeys, setCheckedKeys] = useState<string[]>(() => detail.fields.map((field) => field.key));
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [conflictOpen, setConflictOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [errorText, setErrorText] = useState('');

  const acceptedFields = detail.fields.filter((field) => checkedKeys.includes(field.key)).map((field) => field.key);
  const uncheckedCount = detail.fields.length - acceptedFields.length;
  const reasonLength = charLength(reason.trim());
  const reasonRequired = uncheckedCount > 0;

  const reasonError = !reasonRequired
    ? ''
    : reasonLength === 0
      ? '取消勾选字段时必须填写原因'
      : reasonLength > REASON_MAX
        ? `未采纳原因为 ${REASON_MAX} 字以内`
        : '';

  const approveDisabled = readonly || busy || acceptedFields.length === 0 || reasonError !== '';
  const approveHint = readonly
    ? '只读模式：没有 enterprise_change.review 权限，不可提交'
    : reasonError !== ''
      ? reasonError
      : acceptedFields.length === 0
        ? '至少要采纳一个字段才能确认通过，如需全部否决请使用「全部驳回」'
        : busy
          ? '提交中'
          : '确认后按勾选结果采纳字段，未勾选字段保持原值';

  const rejectLength = charLength(rejectReason.trim());
  const rejectError =
    rejectLength === 0 ? '' : rejectLength < REJECT_MIN ? `驳回原因至少 ${REJECT_MIN} 个字` : rejectLength > REASON_MAX ? `驳回原因不超过 ${REASON_MAX} 字` : '';
  const rejectDisabled = readonly || busy || rejectLength < REJECT_MIN || rejectLength > REASON_MAX;

  function toggleField(key: string, next: boolean) {
    setErrorText('');
    setCheckedKeys((previous) =>
      next ? detail.fields.filter((field) => previous.includes(field.key) || field.key === key).map((field) => field.key) : previous.filter((item) => item !== key)
    );
  }

  async function handleApprove() {
    setBusy(true);
    setErrorText('');
    try {
      const result = await api.approveChange(detail.id, {
        accepted_fields: acceptedFields,
        reason: reasonRequired ? reason.trim() : null,
        version: detail.version
      });
      onChanged(`已确认通过：${acceptedFields.length}/${detail.fields.length} 个字段被采纳，单据状态 ${STATUS_LABELS[result.status]}`);
      onClose();
    } catch (error) {
      if (isStaleChangeError(error)) {
        setConflictOpen(true);
      } else {
        setErrorText(error instanceof Error ? error.message : '提交失败，请重试');
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleReject() {
    setBusy(true);
    setErrorText('');
    try {
      await api.rejectChange(detail.id, { reason: rejectReason.trim(), version: detail.version });
      onChanged('已全部驳回');
      setRejectOpen(false);
      onClose();
    } catch (error) {
      if (isStaleChangeError(error)) {
        setRejectOpen(false);
        setConflictOpen(true);
      } else {
        setErrorText(error instanceof Error ? error.message : '驳回失败，请重试');
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleRefresh() {
    setConflictOpen(false);
    setBusy(true);
    try {
      await onRefresh(detail.id);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="review-panel">
      {readonly ? (
        <div className="readonly-banner" role="status" data-testid="readonly-banner">
          只读模式：当前员工没有企业资料变更审核权限（enterprise_change.review），仅可查看。
        </div>
      ) : null}

      <div className="review-meta">
        <Tag theme={STATUS_THEME[detail.status]} variant="light">
          {STATUS_LABELS[detail.status]}
        </Tag>
        <span>提交人：{detail.submitter_name}</span>
        <span>提交时间：{formatDateTime(detail.submitted_at)}</span>
        <span>变更字段：{detail.fields.length}</span>
        <span>单据版本：v{detail.version}</span>
      </div>

      <p className="review-tip">逐个字段核对「当前值 / 申请值」，取消勾选的字段不会被采纳。</p>

      <ul className="field-list">
        {detail.fields.map((field) => {
          const isChecked = checkedKeys.includes(field.key);
          return (
            <li
              key={field.key}
              className={isChecked ? 'field-item' : 'field-item field-item--dropped'}
              data-testid={`field-row-${field.key}`}
            >
              <div className="field-item__head">
                <Checkbox
                  checked={isChecked}
                  disabled={readonly}
                  onChange={(value: boolean) => toggleField(field.key, value)}
                >
                  {field.label}
                </Checkbox>
                <span className="field-item__type">{TYPE_LABELS[field.type]}</span>
                {isChecked ? null : (
                  <Tag theme="warning" variant="light">
                    未采纳
                  </Tag>
                )}
              </div>
              <FieldDiff field={field} />
            </li>
          );
        })}
      </ul>

      <div className="reason-block">
        <div className="reason-block__head">
          <label>未采纳字段原因</label>
          <span className="reason-block__rule">
            {reasonRequired
              ? `已取消勾选 ${uncheckedCount} 个字段，原因为必填项，${REASON_MAX} 字以内`
              : `当前全部采纳，未采纳原因可不填，${REASON_MAX} 字以内`}
          </span>
        </div>
        <div data-testid="unaccepted-reason">
          <Textarea
            value={reason}
            maxlength={REASON_MAX}
            autosize={{ minRows: 2, maxRows: 4 }}
            disabled={readonly}
            onChange={(value: string) => setReason(value)}
          />
        </div>
        <div className="reason-block__meta">
          <span className={reasonError ? 'reason-error' : 'reason-ok'} data-testid="reason-state">
            {reasonError || (reasonRequired ? '原因已填写' : '全部字段均已采纳，无需填写原因')}
          </span>
        </div>
      </div>

      {errorText ? (
        <p className="submit-error" role="alert">
          {errorText}
        </p>
      ) : null}

      <div className="drawer-actions">
        <span className="drawer-actions__hint" data-testid="approve-hint">
          {approveHint}
        </span>
        <Button
          tag="button"
          variant="outline"
          disabled={readonly || busy}
          onClick={() => setRejectOpen(true)}
          data-testid="reject-all"
        >
          全部驳回
        </Button>
        <Button
          tag="button"
          theme="primary"
          disabled={approveDisabled}
          loading={busy}
          onClick={handleApprove}
          data-testid="approve"
        >
          确认通过
        </Button>
      </div>

      {rejectOpen ? (
      <Dialog
        visible
        header="全部驳回"
        width={520}
        footer={null}
        onClose={() => setRejectOpen(false)}
      >
        <p className="dialog-tip">驳回后本次变更全部不生效，员工需要重新提交。原因会展示给提交人。</p>
        <div data-testid="reject-reason">
          <Textarea
            value={rejectReason}
            maxlength={REASON_MAX}
            autosize={{ minRows: 3, maxRows: 5 }}
            onChange={(value: string) => setRejectReason(value)}
          />
        </div>
        <div className="reason-block__meta">
          <span className={rejectError ? 'reason-error' : 'reason-ok'} data-testid="reject-reason-state">
            {rejectError || (rejectLength === 0 ? `需 ${REJECT_MIN}-${REASON_MAX} 字` : '字数符合要求')}
          </span>
        </div>
        <div className="dialog-actions">
          <Button variant="outline" onClick={() => setRejectOpen(false)}>
            取消
          </Button>
          <Button tag="button" theme="danger" disabled={rejectDisabled} onClick={handleReject}>
            确定驳回
          </Button>
        </div>
      </Dialog>
      ) : null}

      {conflictOpen ? (
      <Dialog
        visible
        header="企业资料已变更"
        width={480}
        footer={null}
        onClose={() => setConflictOpen(false)}
      >
        <p className="dialog-tip" data-testid="conflict-text">
          企业资料已被其他人修改，请刷新后重新确认
        </p>
        <p className="dialog-sub">当前单据版本 v{detail.version}，服务端返回 409 STALE_CHANGE。</p>
        <div className="dialog-actions">
          <Button variant="outline" onClick={() => setConflictOpen(false)}>
            稍后处理
          </Button>
          <Button theme="primary" onClick={handleRefresh}>
            刷新
          </Button>
        </div>
      </Dialog>
      ) : null}
    </div>
  );
}

export function ChangeDrawer(props: ChangeDrawerProps) {
  const { open, detail, onClose } = props;
  const header = detail ? (
    <div className="drawer-header">
      <span className="drawer-header__title">{detail.enterprise_short_name}</span>
      <span className="drawer-header__sub">{detail.enterprise_full_name}</span>
    </div>
  ) : (
    '企业资料变更详情'
  );

  return (
    <Drawer
      visible={open && detail !== null}
      size="860px"
      header={header}
      footer={null}
      destroyOnClose
      onClose={onClose}
    >
      {detail ? <ReviewPanel key={`${detail.id}-v${detail.version}`} {...props} detail={detail} /> : null}
    </Drawer>
  );
}
