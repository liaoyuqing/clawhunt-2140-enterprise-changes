import { EnterpriseChangesPage } from './pages/EnterpriseChangesPage';
import { resolveSession } from './api/permissions';

/**
 * 单页演示入口。真实工作台由 S2-IAM 注入登录态与权限点；
 * 这里用 ?role=viewer 切换「无 enterprise_change.review 权限」的只读样例。
 */
export default function App() {
  const session = resolveSession(window.location.search);
  return <EnterpriseChangesPage session={session} />;
}
