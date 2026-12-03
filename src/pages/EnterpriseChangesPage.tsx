import { useCallback, useEffect, useState } from 'react';
import { Button, DatePicker, Input, Table, Tabs, Tag } from 'tdesign-react';
import type { PrimaryTableCol } from 'tdesign-react';
import { SearchIcon } from 'tdesign-icons-react';
import { ChangeDrawer } from '../components/ChangeDrawer';
import { defaultReviewApi, type ReviewApi } from '../api/reviewApi';
import { canReviewEnterpriseChange, REVIEWER_SESSION, type MockSession } from '../api/permissions';
import { STATUS_LABELS, STATUS_ORDER, STATUS_THEME } from '../utils/filter';
import { formatDateTime } from '../utils/format';
import type { ChangeApplication, ChangeRow, ChangeStatus } from '../types';

const { TabPanel } = Tabs;

export interface EnterpriseChangesPageProps {
  api?: ReviewApi;
  session?: MockSession;
}

export function EnterpriseChangesPage({ api = defaultReviewApi, session = REVIEWER_SESSION }: EnterpriseChangesPageProps) {
  const [status, setStatus] = useState<ChangeStatus>('pending');
  const [keyword, setKeyword] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [rows, setRows] = useState<ChangeRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [flash, setFlash] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detail, setDetail] = useState<ChangeApplication | null>(null);

  const readonly = !canReviewEnterpriseChange(session);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await api.listChanges({ status, keyword, dateFrom, dateTo });
      setRows(data);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : '列表加载失败');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [api, status, keyword, dateFrom, dateTo]);

  useEffect(() => {
    void load();
  }, [load]);

  function openDetail(row: ChangeRow) {
    setDetail(row);
    setDrawerOpen(true);
  }

  async function refreshDetail(id: string): Promise<ChangeApplication> {
    const next = await api.getChange(id);
    setDetail(next);
    void load();
    return next;
  }

  function handleChanged(message: string) {
    setFlash(message);
    void load();
  }

  function resetFilters() {
    setKeyword('');
    setDateFrom('');
    setDateTo('');
  }

  const columns: PrimaryTableCol<ChangeRow>[] = [
    {
      colKey: 'enterprise_short_name',
      title: '企业简称',
      width: 200,
      cell: ({ row }) => (
        <button type="button" className="link-btn" onClick={() => openDetail(row)}>
          {row.enterprise_short_name}
        </button>
      )
    },
    { colKey: 'submitter_name', title: '提交人', width: 140 },
    {
      colKey: 'field_count',
      title: '修改字段数',
      width: 140,
      cell: ({ row }) => <span data-testid={`field-count-${row.id}`}>{row.field_count}</span>
    },
    {
      colKey: 'submitted_at',
      title: '提交时间',
      width: 200,
      cell: ({ row }) => formatDateTime(row.submitted_at)
    },
    {
      colKey: 'status',
      title: '状态',
      width: 140,
      cell: ({ row }) => (
        <Tag theme={STATUS_THEME[row.status]} variant="light">
          {STATUS_LABELS[row.status]}
        </Tag>
      )
    }
  ];

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1 className="page-title">企业资料变更确认</h1>
          <p className="page-subtitle">员工工作台 / 企业资料变更确认 · 当前登录：{session.employee_name}</p>
        </div>
        <div className="page-header__right">
          {readonly ? (
            <Tag theme="warning" variant="light" data-testid="page-readonly-tag">
              只读
            </Tag>
          ) : (
            <Tag theme="success" variant="light" data-testid="page-review-tag">
              审核权限正常
            </Tag>
          )}
        </div>
      </header>

      <section className="page-card">
        <div data-testid="status-tabs">
          <Tabs value={status} onChange={(value) => setStatus(value as ChangeStatus)}>
            {STATUS_ORDER.map((item) => (
              <TabPanel key={item} value={item} label={STATUS_LABELS[item]} />
            ))}
          </Tabs>
        </div>

        <div className="filter-bar">
          <div className="filter-item" data-testid="filter-keyword">
            <span className="filter-label">企业名称</span>
            <Input
              value={keyword}
              clearable
              prefixIcon={<SearchIcon />}
              style={{ width: 240 }}
              onChange={(value: string) => setKeyword(value)}
            />
          </div>
          <div className="filter-item">
            <span className="filter-label">提交时间</span>
            <DatePicker
              value={dateFrom}
              format="YYYY-MM-DD"
              style={{ width: 160 }}
              onChange={(value) => setDateFrom(typeof value === 'string' ? value : '')}
            />
            <span className="filter-sep">至</span>
            <DatePicker
              value={dateTo}
              format="YYYY-MM-DD"
              style={{ width: 160 }}
              onChange={(value) => setDateTo(typeof value === 'string' ? value : '')}
            />
          </div>
          <Button variant="outline" onClick={resetFilters}>
            重置筛选
          </Button>
          <span className="filter-count" data-testid="row-count">
            共 {rows.length} 条
          </span>
        </div>

        {flash ? (
          <p className="page-flash" role="status">
            {flash}
          </p>
        ) : null}
        {loadError ? (
          <p className="submit-error" role="alert">
            {loadError}
          </p>
        ) : null}

        <div data-testid="changes-table">
          <Table
            rowKey="id"
            columns={columns}
            data={rows}
            loading={loading}
            hover
            stripe
            size="medium"
            empty="当前筛选条件下没有变更单"
          />
        </div>
      </section>

      <ChangeDrawer
        open={drawerOpen}
        detail={detail}
        readonly={readonly}
        api={api}
        onClose={() => setDrawerOpen(false)}
        onChanged={handleChanged}
        onRefresh={refreshDetail}
      />
    </div>
  );
}
