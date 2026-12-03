import type { ChangeApplication } from '../types';

/**
 * 全部为虚构测试数据：企业名称、地址、联系人、资质与证照图片均为构造值，
 * 与任何真实企业、个人无关。
 */
export const MOCK_APPLICATIONS: ChangeApplication[] = [
  {
    id: '6f1b2c3d-4e5f-4a70-8b91-0c1d2e3f4a01',
    org_id: '0a7c5e21-3d44-4b90-9f18-2e6c7b8a1d01',
    site_id: 'c3d2a110-8b76-4e55-9a44-71f0e2c9bd01',
    created_at: '2026-11-28T09:12:00+08:00',
    created_by: 'emp-1041',
    updated_at: '2026-11-28T09:12:00+08:00',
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
        requestedText: '滨海新区云杉街 88 号 A 座 3 层 302 室'
      },
      {
        key: 'business_scope',
        label: '经营范围标签',
        type: 'tag',
        currentTags: ['机械加工', '设备租赁'],
        requestedTags: ['机械加工', '设备租赁', '精密铸造']
      },
      {
        key: 'qualification',
        label: '资质标签',
        type: 'tag',
        currentTags: ['质量管理体系', '环境管理体系', '职业健康体系'],
        requestedTags: ['质量管理体系', '环境管理体系']
      },
      {
        key: 'business_license',
        label: '营业执照',
        type: 'image',
        currentImage: { name: '营业执照-变更前', url: '/assets/business-license-before.svg' },
        requestedImage: { name: '营业执照-变更后', url: '/assets/business-license-after.svg' }
      }
    ]
  },
  {
    id: '6f1b2c3d-4e5f-4a70-8b91-0c1d2e3f4a02',
    org_id: '0a7c5e21-3d44-4b90-9f18-2e6c7b8a1d02',
    site_id: 'c3d2a110-8b76-4e55-9a44-71f0e2c9bd02',
    created_at: '2026-11-29T14:05:00+08:00',
    created_by: 'emp-1088',
    updated_at: '2026-11-29T14:05:00+08:00',
    deleted_at: null,
    enterprise_short_name: '云栖禾木',
    enterprise_full_name: '云栖禾木生态农业有限公司',
    submitter_name: '沈晚棠',
    submitted_at: '2026-12-02T15:47:00+08:00',
    status: 'pending',
    version: 1,
    concurrent_edit_on_submit: true,
    fields: [
      {
        key: 'legal_person',
        label: '法定代表人',
        type: 'text',
        currentText: '沈晚棠',
        requestedText: '沈青野'
      },
      {
        key: 'contact_phone',
        label: '联系电话',
        type: 'text',
        currentText: '000-0000-0001',
        requestedText: '000-0000-0002'
      },
      {
        key: 'plant_site',
        label: '生产基地标签',
        type: 'tag',
        currentTags: ['东篱基地'],
        requestedTags: ['东篱基地', '南屿基地']
      }
    ]
  },
  {
    id: '6f1b2c3d-4e5f-4a70-8b91-0c1d2e3f4a03',
    org_id: '0a7c5e21-3d44-4b90-9f18-2e6c7b8a1d03',
    site_id: 'c3d2a110-8b76-4e55-9a44-71f0e2c9bd03',
    created_at: '2026-11-26T11:30:00+08:00',
    created_by: 'emp-1102',
    updated_at: '2026-11-30T09:02:00+08:00',
    deleted_at: null,
    enterprise_short_name: '北辰铄石',
    enterprise_full_name: '北辰铄石新材料有限公司',
    submitter_name: '顾长风',
    submitted_at: '2026-11-30T09:02:00+08:00',
    status: 'approved',
    version: 5,
    fields: [
      {
        key: 'short_name',
        label: '企业简称',
        type: 'text',
        currentText: '北辰铄石',
        requestedText: '北辰铄石新材'
      },
      {
        key: 'business_license',
        label: '营业执照',
        type: 'image',
        currentImage: { name: '营业执照-变更前', url: '/assets/business-license-before.svg' },
        requestedImage: { name: '营业执照-变更后', url: '/assets/business-license-after.svg' }
      }
    ]
  },
  {
    id: '6f1b2c3d-4e5f-4a70-8b91-0c1d2e3f4a04',
    org_id: '0a7c5e21-3d44-4b90-9f18-2e6c7b8a1d04',
    site_id: 'c3d2a110-8b76-4e55-9a44-71f0e2c9bd04',
    created_at: '2026-11-24T16:20:00+08:00',
    created_by: 'emp-1130',
    updated_at: '2026-11-29T10:15:00+08:00',
    deleted_at: null,
    enterprise_short_name: '南屿轻工',
    enterprise_full_name: '南屿轻工制品有限公司',
    submitter_name: '苏答言',
    submitted_at: '2026-11-29T10:15:00+08:00',
    status: 'partial',
    version: 4,
    fields: [
      {
        key: 'registered_address',
        label: '注册地址',
        type: 'text',
        currentText: '南屿镇临江路 12 号',
        requestedText: '南屿镇临江路 12 号 2 号厂房'
      },
      {
        key: 'qualification',
        label: '资质标签',
        type: 'tag',
        currentTags: ['质量管理体系'],
        requestedTags: ['质量管理体系', '测量管理体系']
      }
    ]
  },
  {
    id: '6f1b2c3d-4e5f-4a70-8b91-0c1d2e3f4a05',
    org_id: '0a7c5e21-3d44-4b90-9f18-2e6c7b8a1d05',
    site_id: 'c3d2a110-8b76-4e55-9a44-71f0e2c9bd05',
    created_at: '2026-11-20T08:40:00+08:00',
    created_by: 'emp-1155',
    updated_at: '2026-11-27T17:31:00+08:00',
    deleted_at: null,
    enterprise_short_name: '临江织造',
    enterprise_full_name: '临江织造服饰有限公司',
    submitter_name: '闻人澈',
    submitted_at: '2026-11-27T17:31:00+08:00',
    status: 'rejected',
    version: 2,
    fields: [
      {
        key: 'legal_person',
        label: '法定代表人',
        type: 'text',
        currentText: '闻人澈',
        requestedText: '闻人清'
      }
    ]
  },
  {
    id: '6f1b2c3d-4e5f-4a70-8b91-0c1d2e3f4a06',
    org_id: '0a7c5e21-3d44-4b90-9f18-2e6c7b8a1d06',
    site_id: 'c3d2a110-8b76-4e55-9a44-71f0e2c9bd06',
    created_at: '2026-11-18T13:55:00+08:00',
    created_by: 'emp-1179',
    updated_at: '2026-11-25T09:08:00+08:00',
    deleted_at: null,
    enterprise_short_name: '东篱果蔬',
    enterprise_full_name: '东篱果蔬冷链有限公司',
    submitter_name: '陆知微',
    submitted_at: '2026-11-25T09:08:00+08:00',
    status: 'withdrawn',
    version: 2,
    fields: [
      {
        key: 'contact_phone',
        label: '联系电话',
        type: 'text',
        currentText: '000-0000-0011',
        requestedText: '000-0000-0012'
      }
    ]
  },
  {
    id: '6f1b2c3d-4e5f-4a70-8b91-0c1d2e3f4a07',
    org_id: '0a7c5e21-3d44-4b90-9f18-2e6c7b8a1d07',
    site_id: 'c3d2a110-8b76-4e55-9a44-71f0e2c9bd07',
    created_at: '2026-12-01T09:30:00+08:00',
    created_by: 'emp-1203',
    updated_at: '2026-12-03T08:16:00+08:00',
    deleted_at: null,
    enterprise_short_name: '白鹭精工',
    enterprise_full_name: '白鹭精工模具有限公司',
    submitter_name: '裴无咎',
    submitted_at: '2026-12-03T08:16:00+08:00',
    status: 'pending',
    version: 1,
    fields: [
      {
        key: 'short_name',
        label: '企业简称',
        type: 'text',
        currentText: '白鹭精工',
        requestedText: '白鹭精工模具'
      },
      {
        key: 'plant_site',
        label: '生产基地标签',
        type: 'tag',
        currentTags: ['白鹭一号厂区'],
        requestedTags: ['白鹭一号厂区', '白鹭二号厂区']
      }
    ]
  },
  {
    id: '6f1b2c3d-4e5f-4a70-8b91-0c1d2e3f4a08',
    org_id: '0a7c5e21-3d44-4b90-9f18-2e6c7b8a1d08',
    site_id: 'c3d2a110-8b76-4e55-9a44-71f0e2c9bd08',
    created_at: '2026-11-27T10:10:00+08:00',
    created_by: 'emp-1218',
    updated_at: '2026-12-01T11:45:00+08:00',
    deleted_at: null,
    enterprise_short_name: '青禾电子',
    enterprise_full_name: '青禾电子元器件有限公司',
    submitter_name: '温屿白',
    submitted_at: '2026-12-01T11:45:00+08:00',
    status: 'pending',
    version: 2,
    fields: [
      {
        key: 'registered_address',
        label: '注册地址',
        type: 'text',
        currentText: '青禾产业园 3 号楼',
        requestedText: '青禾产业园 3 号楼 5 层'
      },
      {
        key: 'business_scope',
        label: '经营范围标签',
        type: 'tag',
        currentTags: ['电子元器件'],
        requestedTags: ['电子元器件', '集成电路设计']
      },
      {
        key: 'business_license',
        label: '营业执照',
        type: 'image',
        currentImage: { name: '营业执照-变更前', url: '/assets/business-license-before.svg' },
        requestedImage: { name: '营业执照-变更后', url: '/assets/business-license-after.svg' }
      }
    ]
  }
];
