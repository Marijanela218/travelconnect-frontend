import { useEffect, useState } from "react";
import { getAdminUsers, updateUserRoles, deleteUser } from "../api/api";

type RoleName = "admin" | "super_admin";

const SuperAdminPanel = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    setErr("");

    try {
      const usersRes = await getAdminUsers();

      // backend: { users: [...] }
      const list = usersRes.data?.users ?? usersRes.data ?? [];
      setUsers(Array.isArray(list) ? list : []);
    } catch (e: any) {
      console.error("SuperAdminPanel load error:", e);
      setErr(e?.response?.data?.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleRole = async (userId: number, role: RoleName) => {
    const u = users.find((x) => x.id === userId);
    const current: string[] = Array.isArray(u?.roles) ? u.roles.map((r: any) => r.name) : [];

    const next = current.includes(role)
      ? current.filter((r) => r !== role)
      : [...current, role];

    setBusyId(userId);
    try {
      await updateUserRoles(userId, { roles: next }); // backend expects {roles:[string]}
      await load();
    } catch (e: any) {
      console.error(e);
      alert(e?.response?.data?.message || "Role update failed");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (userId: number) => {
    const ok = confirm("Delete this user? This cannot be undone.");
    if (!ok) return;

    setBusyId(userId);
    try {
      await deleteUser(userId);
      await load();
    } catch (e: any) {
      console.error(e);
      alert(e?.response?.data?.message || "Delete failed.");
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <div className="text-muted">Loading users…</div>;
  if (err) return <div className="alert alert-danger">{err}</div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-2">
        <div style={{ fontWeight: 800 }}>Manage users</div>
        <button className="btn btn-sm btn-outline-secondary" onClick={load}>
          Refresh
        </button>
      </div>

      <div className="table-responsive">
        <table className="table table-sm align-middle">
          <thead>
            <tr>
              <th>User</th>
              <th>Roles</th>
              <th style={{ width: 320 }}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.map((u: any) => {
              const roleNames: string[] = Array.isArray(u.roles) ? u.roles.map((r: any) => r.name) : [];

              return (
                <tr key={u.id}>
                  <td>
                    <div style={{ fontWeight: 700 }}>{u.username ?? u.name ?? "—"}</div>
                    <div className="text-muted" style={{ fontSize: 12 }}>
                      {u.email}
                    </div>
                  </td>

                  <td>
                    {roleNames.length ? roleNames.join(", ") : <span className="text-muted">none</span>}
                  </td>

                  <td>
                    <div className="d-flex gap-2 flex-wrap">
                      <button
                        className="btn btn-sm btn-outline-warning"
                        disabled={busyId === u.id}
                        onClick={() => toggleRole(u.id, "admin")}
                      >
                        Toggle admin
                      </button>

                      <button
                        className="btn btn-sm btn-outline-danger"
                        disabled={busyId === u.id}
                        onClick={() => toggleRole(u.id, "super_admin")}
                      >
                        Toggle super_admin
                      </button>

                      <button
                        className="btn btn-sm btn-danger"
                        disabled={busyId === u.id}
                        onClick={() => handleDelete(u.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {!users.length && (
              <tr>
                <td colSpan={3} className="text-muted">
                  No users returned from API.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SuperAdminPanel;