import { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import api, { setAuthToken } from '../../services/api';

const ROLES = ['super_admin', 'regional_manager', 'store_manager', 'sales_associate', 'delivery_personnel', 'customer'];

export default function UsersAdminPage() {
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState('customer');
  const [selectedStore, setSelectedStore] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) setAuthToken(token);
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [u, s] = await Promise.all([
        api.get('/admin/users'),
        api.get('/stores'),
      ]);
      setUsers(u.data.users || []);
      setStores(s.data.stores || []);
    } catch (err) {
      toast.error('Failed to load users');
    }
  };

  const assignRole = async (userId) => {
    setLoading(true);
    try {
      await api.post('/admin/users/' + userId + '/roles', {
        roleName: selectedRole,
        storeId: selectedStore || null,
      });
      toast.success('Role assigned');
      setSelectedUser(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const revokeRole = async (userId, roleId) => {
    if (!confirm('Remove this role?')) return;
    try {
      await api.delete('/admin/users/' + userId + '/roles/' + roleId);
      toast.success('Role revoked');
      loadData();
    } catch (err) {
      toast.error('Failed');
    }
  };

  return (
    <div>
      <Toaster position="top-right" />
      <h1 className="text-3xl font-bold text-gray-800 mb-6">User Management</h1>
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-4">User</th>
              <th className="p-4">Email</th>
              <th className="p-4">Roles</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id} className="border-t">
                <td className="p-4 font-medium">{user.email}</td>
                <td className="p-4 text-gray-500">{user.email}</td>
                <td className="p-4">
                  <div className="flex flex-wrap gap-1">
                    {user.roles?.map(role => (
                      <span key={role.id} className="px-2 py-1 bg-gray-100 rounded-full text-xs flex items-center gap-1">
                        {role.name}
                        {role.name !== 'customer' && (
                          <button onClick={() => revokeRole(user.id, role.id)} className="text-red-500 hover:text-red-700 ml-1">x</button>
                        )}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="p-4">
                  {selectedUser === user.id ? (
                    <div className="flex items-center gap-2">
                      <select value={selectedRole} onChange={e => setSelectedRole(e.target.value)} className="border rounded px-2 py-1 text-xs">
                        {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                      </select>
                      <select value={selectedStore} onChange={e => setSelectedStore(e.target.value)} className="border rounded px-2 py-1 text-xs">
                        <option value="">No store</option>
                        {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                      <button onClick={() => assignRole(user.id)} disabled={loading} className="bg-green-600 text-white px-3 py-1 rounded text-xs">Save</button>
                      <button onClick={() => setSelectedUser(null)} className="text-gray-400 text-xs">Cancel</button>
                    </div>
                  ) : (
                    <button onClick={() => setSelectedUser(user.id)} className="bg-amber-700 text-white px-3 py-1 rounded text-xs">+ Add Role</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
