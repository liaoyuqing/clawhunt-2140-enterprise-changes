/** 企业资料变更确认相关类型定义。 */

export type ChangeStatus = 'pending' | 'approved' | 'partial' | 'rejected' | 'withdrawn';

export type FieldType = 'text' | 'tag' | 'image';

export interface ImageAsset {
  name: string;
  url: string;
}

export interface TextField {
  key: string;
  label: string;
  type: 'text';
  currentText: string;
  requestedText: string;
}

export interface TagField {
  key: string;
  label: string;
  type: 'tag';
  currentTags: string[];
  requestedTags: string[];
}

export interface ImageField {
  key: string;
  label: string;
  type: 'image';
  currentImage: ImageAsset | null;
  requestedImage: ImageAsset | null;
}

export type ChangeField = TextField | TagField | ImageField;

/** 业务表统一字段：id/org_id/site_id/created_at/created_by/updated_at/deleted_at。 */
export interface ChangeApplication {
  id: string;
  org_id: string;
  site_id: string;
  created_at: string;
  created_by: string;
  updated_at: string;
  deleted_at: string | null;
  enterprise_short_name: string;
  enterprise_full_name: string;
  submitter_name: string;
  submitted_at: string;
  status: ChangeStatus;
  /** 版本号，确认通过时回传，用于后端做并发校验。 */
  version: number;
  /** 仅 mock 使用：该样例把「打开抽屉到提交之间已被他人修改」演成一次真实 409。 */
  concurrent_edit_on_submit?: boolean;
  fields: ChangeField[];
}

export interface ApprovePayload {
  accepted_fields: string[];
  reason: string | null;
  version: number;
}

export interface RejectPayload {
  reason: string;
  version: number;
}

export interface ListQuery {
  status: ChangeStatus;
  keyword: string;
  dateFrom: string;
  dateTo: string;
}

export interface ApproveResult {
  id: string;
  status: ChangeStatus;
  accepted_fields: string[];
  version: number;
}

/** 表格列固定为：企业简称、提交人、修改字段数、提交时间、状态。 */
export interface ChangeRow extends ChangeApplication {
  field_count: number;
}
