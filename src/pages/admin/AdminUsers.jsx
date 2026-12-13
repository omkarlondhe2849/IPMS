import React, { useState, useMemo } from 'react';
import { Users, Search, UserPlus } from 'lucide-react';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import {
  DataStateWrapper,
  ListStateToolbar,
  useListState,
} from '../../components/ui/DataStateWrapper';
import { useIPMS } from '../../context/IPMSContext';

export function AdminUsers() {
  const { users, addUser, updateUserRole, toggleUserStatus } = useIPMS();
  const { loading, error, reload, triggerError } = useListState(true);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'TPO',
    department: 'Training & Placement Cell',
  });
  const [formErrors, setFormErrors] = useState({});
  const [confirmDeactivate, setConfirmDeactivate] = useState(null);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter !== 'All' && u.role !== roleFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (
          !u.name.toLowerCase().includes(q) &&
          !u.email.toLowerCase().includes(q) &&
          !u.department.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [users, roleFilter, search]);

  const handleAddUser = (e) => {
    e.preventDefault();
    const errs = {};
    if (!newUser.name.trim()) errs.name = 'Full name is required.';
    if (!newUser.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newUser.email.trim())) {
      errs.email = 'Valid email address is required.';
    }
    if (!newUser.department.trim()) errs.department = 'Department is required.';

    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    setFormErrors({});
    addUser({
      name: newUser.name.trim(),
      email: newUser.email.trim(),
      role: newUser.role,
      department: newUser.department.trim(),
    });
    setNewUser({
      name: '',
      email: '',
      role: 'TPO',
      department: 'Training & Placement Cell',
    });
    setShowAddForm(false);
  };

  return (
    <PortalLayout role="Admin" title="User Management">
      <div className="space-y-6">
        <section className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#002068]">
                System Users ({filtered.length})
              </h2>
              <p className="text-sm text-[#6B7280]">
                Provision TPO or Admin accounts, update roles, and manage access status.
              </p>
            </div>
            <ListStateToolbar
              onRefresh={reload}
              onSimulateError={() => triggerError()}
              hasError={Boolean(error)}
              extra={
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => setShowAddForm((s) => !s)}
                >
                  <UserPlus className="w-4 h-4" aria-hidden="true" />
                  {showAddForm ? 'Close Form' : 'Add TPO / Admin'}
                </Button>
              }
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 relative">
              <Search
                className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                aria-label="Search users"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, or department..."
                className="w-full rounded-lg border border-[#E5E7EB] pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
              />
            </div>

            <select
              aria-label="Filter users by role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
            >
              <option value="All">All Roles</option>
              <option value="Student">Student</option>
              <option value="Recruiter">Recruiter</option>
              <option value="TPO">TPO</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
        </section>

        {showAddForm && (
          <form
            onSubmit={handleAddUser}
            noValidate
            className="bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] space-y-4"
          >
            <h3 className="text-xl font-bold text-[#002068]">Add TPO or Administrator</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label htmlFor="usr-name" className="block text-sm font-semibold text-[#374151] mb-1">
                  Full Name
                </label>
                <input
                  id="usr-name"
                  type="text"
                  value={newUser.name}
                  onChange={(e) => {
                    setNewUser((p) => ({ ...p, name: e.target.value }));
                    if (formErrors.name) setFormErrors((p) => ({ ...p, name: '' }));
                  }}
                  placeholder="Prof. Snehal Patil"
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                />
                {formErrors.name && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">{formErrors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="usr-email" className="block text-sm font-semibold text-[#374151] mb-1">
                  Email
                </label>
                <input
                  id="usr-email"
                  type="email"
                  value={newUser.email}
                  onChange={(e) => {
                    setNewUser((p) => ({ ...p, email: e.target.value }));
                    if (formErrors.email) setFormErrors((p) => ({ ...p, email: '' }));
                  }}
                  placeholder="snehal.patil@college.edu"
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                />
                {formErrors.email && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">{formErrors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="usr-role" className="block text-sm font-semibold text-[#374151] mb-1">
                  Role
                </label>
                <select
                  id="usr-role"
                  value={newUser.role}
                  onChange={(e) => setNewUser((p) => ({ ...p, role: e.target.value }))}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                >
                  <option value="TPO">TPO</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div>
                <label htmlFor="usr-dept" className="block text-sm font-semibold text-[#374151] mb-1">
                  Department
                </label>
                <input
                  id="usr-dept"
                  type="text"
                  value={newUser.department}
                  onChange={(e) => {
                    setNewUser((p) => ({ ...p, department: e.target.value }));
                    if (formErrors.department)
                      setFormErrors((p) => ({ ...p, department: '' }));
                  }}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                />
                {formErrors.department && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {formErrors.department}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowAddForm(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Create User
              </Button>
            </div>
          </form>
        )}

        <DataStateWrapper
          loading={loading}
          error={error}
          onRetry={reload}
          isEmpty={filtered.length === 0}
          emptyIcon={Users}
          emptyTitle="No users found"
          emptyDescription="Try clearing your search query or role filter."
        >
          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-2xl border border-[#E7EAF0] shadow-[0px_2px_12px_rgba(0,0,0,0.04)] overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8F9FF] border-b border-[#E7EAF0] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                  <th className="py-3.5 px-5">User</th>
                  <th className="py-3.5 px-4">Department</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7EAF0] text-sm">
                {filtered.map((user) => (
                  <tr key={user.id} className="hover:bg-[#F8F9FF]">
                    <td className="py-3.5 px-5">
                      <p className="font-bold text-[#002068]">{user.name}</p>
                      <p className="text-xs text-[#64748B]">{user.email}</p>
                    </td>
                    <td className="py-3.5 px-4 text-[#374151]">{user.department}</td>
                    <td className="py-3.5 px-4">
                      <select
                        aria-label={`Change role for ${user.name}`}
                        value={user.role}
                        onChange={(e) => updateUserRole(user.id, e.target.value)}
                        className="rounded-lg border border-[#E5E7EB] px-2.5 py-1 text-xs font-semibold text-[#002068] bg-white focus:outline-none focus:ring-2 focus:ring-[#0037b3]"
                      >
                        <option value="Student">Student</option>
                        <option value="Recruiter">Recruiter</option>
                        <option value="TPO">TPO</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={user.status} />
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      {user.status === 'Active' ? (
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          onClick={() => setConfirmDeactivate(user)}
                        >
                          Deactivate
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => toggleUserStatus(user.id)}
                        >
                          Reactivate
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Reflow */}
          <div className="md:hidden space-y-3">
            {filtered.map((user) => (
              <article
                key={user.id}
                className="bg-white rounded-2xl border border-[#E7EAF0] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-[#002068]">{user.name}</h3>
                    <p className="text-xs text-[#64748B]">
                      {user.email} • {user.department}
                    </p>
                  </div>
                  <StatusBadge status={user.status} />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <select
                    aria-label={`Change role for ${user.name}`}
                    value={user.role}
                    onChange={(e) => updateUserRole(user.id, e.target.value)}
                    className="rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-xs font-semibold text-[#002068] bg-white"
                  >
                    <option value="Student">Student</option>
                    <option value="Recruiter">Recruiter</option>
                    <option value="TPO">TPO</option>
                    <option value="Admin">Admin</option>
                  </select>

                  {user.status === 'Active' ? (
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => setConfirmDeactivate(user)}
                    >
                      Deactivate
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => toggleUserStatus(user.id)}
                    >
                      Reactivate
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </DataStateWrapper>
      </div>

      <ConfirmDialog
        open={Boolean(confirmDeactivate)}
        title="Deactivate User Account?"
        message={`Deactivate ${confirmDeactivate?.name} (${confirmDeactivate?.email})? They will no longer be able to sign in until reactivated.`}
        confirmLabel="Deactivate User"
        onConfirm={() => {
          if (confirmDeactivate) toggleUserStatus(confirmDeactivate.id);
        }}
        onClose={() => setConfirmDeactivate(null)}
      />
    </PortalLayout>
  );
}
