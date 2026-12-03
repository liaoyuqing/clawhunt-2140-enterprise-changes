/**
 * 权限先用 mock：真实权限来自 S2-IAM（身份、角色与数据范围），
 * 本页只消费一个权限点 enterprise_change.review。
 */
export const REVIEW_PERMISSION = 'enterprise_change.review';

export interface MockSession {
  employee_name: string;
  permissions: string[];
}

export const REVIEWER_SESSION: MockSession = {
  employee_name: '值班审核员',
  permissions: [REVIEW_PERMISSION, 'enterprise_change.read']
};

export const VIEWER_SESSION: MockSession = {
  employee_name: '只读员工',
  permissions: ['enterprise_change.read']
};

export function hasPermission(session: MockSession, permission: string): boolean {
  return session.permissions.includes(permission);
}

export function canReviewEnterpriseChange(session: MockSession): boolean {
  return hasPermission(session, REVIEW_PERMISSION);
}

export type SessionMode = 'reviewer' | 'viewer';

export function resolveSession(search: string): MockSession {
  const params = new URLSearchParams(search);
  const role = params.get('role');
  return role === 'viewer' ? VIEWER_SESSION : REVIEWER_SESSION;
}
