import { MOCK_APPLICATIONS } from '../mock/dataset';
import { filterChanges } from '../utils/filter';
import type {
  ApprovePayload,
  ApproveResult,
  ChangeApplication,
  ChangeRow,
  ListQuery,
  RejectPayload
} from '../types';

/** 接口层错误：code 与后端返回的业务码一致（例如 STALE_CHANGE）。 */
export class ApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status = 400) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

export function isStaleChangeError(error: unknown): boolean {
  return error instanceof ApiError && error.code === 'STALE_CHANGE';
}

/** 页面依赖的最小接口集合；测试直接注入实现，无需打桩网络。 */
export interface ReviewApi {
  listChanges(query: ListQuery): Promise<ChangeRow[]>;
  getChange(id: string): Promise<ChangeApplication>;
  approveChange(id: string, payload: ApprovePayload): Promise<ApproveResult>;
  rejectChange(id: string, payload: RejectPayload): Promise<ChangeApplication>;
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/**
 * 内存 mock 实现，语义与「员工确认企业资料变更接口」对齐：
 * - 通过：只采纳 accepted_fields 中的字段，全部采纳 -> approved，部分采纳 -> partial；
 * - 驳回：整单 rejected，原因 5-200 字；
 * - 版本不一致：返回 409 STALE_CHANGE，由前端弹窗提示刷新。
 */
export function createMockApi(latencyMs = 120): ReviewApi {
  const store: ChangeApplication[] = clone(MOCK_APPLICATIONS);

  function find(id: string): ChangeApplication {
    const found = store.find((item) => item.id === id);
    if (!found) throw new ApiError('NOT_FOUND', '变更单不存在', 404);
    return found;
  }

  return {
    async listChanges(query: ListQuery): Promise<ChangeRow[]> {
      await delay(latencyMs);
      const rows: ChangeRow[] = store.map((item) => ({ ...clone(item), field_count: item.fields.length }));
      return filterChanges(rows, query);
    },

    async getChange(id: string): Promise<ChangeApplication> {
      await delay(latencyMs);
      return clone(find(id));
    },

    async approveChange(id: string, payload: ApprovePayload): Promise<ApproveResult> {
      await delay(latencyMs);
      const record = find(id);
      if (record.concurrent_edit_on_submit) {
        record.concurrent_edit_on_submit = false;
        record.version += 1;
      }
      if (record.version !== payload.version) {
        throw new ApiError('STALE_CHANGE', '企业资料已被其他人修改', 409);
      }
      if (payload.accepted_fields.length === 0) {
        throw new ApiError('INVALID_ACCEPTED_FIELDS', '至少需要一个采纳字段', 400);
      }
      const accepted = new Set(payload.accepted_fields);
      const allAccepted = record.fields.every((field) => accepted.has(field.key));
      record.status = allAccepted ? 'approved' : 'partial';
      record.version += 1;
      record.updated_at = new Date().toISOString();
      return {
        id: record.id,
        status: record.status,
        accepted_fields: record.fields.filter((field) => accepted.has(field.key)).map((field) => field.key),
        version: record.version
      };
    },

    async rejectChange(id: string, payload: RejectPayload): Promise<ChangeApplication> {
      await delay(latencyMs);
      const record = find(id);
      if (record.version !== payload.version) {
        throw new ApiError('STALE_CHANGE', '企业资料已被其他人修改', 409);
      }
      const length = Array.from(payload.reason.trim()).length;
      if (length < 5 || length > 200) {
        throw new ApiError('INVALID_REASON', '驳回原因需 5-200 字', 400);
      }
      record.status = 'rejected';
      record.version += 1;
      record.updated_at = new Date().toISOString();
      return clone(record);
    }
  };
}

export const defaultReviewApi: ReviewApi = createMockApi();
