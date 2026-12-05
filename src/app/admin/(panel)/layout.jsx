import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";
import AdminShell from "./AdminNav";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }) {
  const session = await requireAdmin();
  return (
    <AdminShell email={session.email} logoutAction={logout}>
      {children}
    </AdminShell>
  );
}
