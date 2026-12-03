import type { ChangeApplication, ChangeRow } from '../types';

export const SAMPLE_DETAIL: ChangeApplication = {
  id: 'aa11bb22-cc33-4d44-8e55-ff6600112233',
  org_id: 'aa11bb22-cc33-4d44-8e55-ff6600112201',
  site_id: 'aa11bb22-cc33-4d44-8e55-ff6600112202',
  created_at: '2026-12-01T09:00:00+08:00',
  created_by: 'emp-2001',
  updated_at: '2026-12-02T10:24:00+08:00',
  deleted_at: null,
  enterprise_short_name: '星河智造',
  enterprise_full_name: '星河智造装备技术有限公司',
  submitter_name: '林一舟',
  submitted_at: '2026-12-02T10:24:00+08:00',
  status: 'pending',
  version: 3,
  fields: [
    {
      key: 'short_name',
      label: '企业简称',
      type: 'text',
      currentText: '星河智造',
      requestedText: '星河智造装备'
    },
    {
      key: 'registered_address',
      label: '注册地址',
      type: 'text',
      currentText: '滨海新区云杉路 88 号 A 座',
      requestedText: '滨海新区云杉路 88 号 B 座'
    },
    {
      key: 'business_scope',
      label: '经营范围标签',
      type: 'tag',
      currentTags: ['机械加工', '设备租赁'],
      requestedTags: ['机械加工', '精密铸造']
    },
    {
      key: 'business_license',
      label: '营业执照',
      type: 'image',
      currentImage: { name: '营业执照-变更前', url: '/assets/business-license-before.svg' },
      requestedImage: { name: '营业执照-变更后', url: '/assets/business-license-after.svg' }
    }
  ]
};

export function toRow(detail: ChangeApplication): ChangeRow {
  return { ...detail, field_count: detail.fields.length };
}

export function makeRow(overrides: Partial<ChangeRow> & Pick<ChangeRow, 'id' | 'enterprise_short_name' | 'status'>): ChangeRow {
  const shortName = overrides.enterprise_short_name;
  return {
    ...SAMPLE_DETAIL,
    enterprise_full_name: `${shortName}示例有限公司`,
    ...overrides,
    field_count: overrides.field_count ?? overrides.fields?.length ?? SAMPLE_DETAIL.fields.length
  };
}
