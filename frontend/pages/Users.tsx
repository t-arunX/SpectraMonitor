import React, { useState } from 'react';
import { GlassCard, Button, Input, Badge } from '../components/GlassUI';
import { Search, Plus, MoreHorizontal, Shield, UserCheck, UserX, Trash2 } from 'lucide-react';
import { User, Role } from '../types';

const MOCK_USERS: User[] = [
  { id: '1', name: 'Alex Morgan', email: 'alex@watchdog.io', role: 'Administrator', status: 'active', lastActive: '2m', avatar: 'https://picsum.photos/40/40?1' },
  { id: '2', name: 'Sarah Connor', email: 'sarah@skynet.com', role: 'Read-only', status: 'inactive', lastActive: '2d', avatar: 'https://picsum.photos/40/40?2' },
  { id: '3', name: 'John Doe', email: 'john@doe.com', role: 'Standard', status: 'active', lastActive: '1h', avatar: 'https://picsum.photos/40/40?3' },
  { id: '4', name: 'Ellen Ripley', email: 'ellen@weyland.com', role: 'Custom', status: 'active', lastActive: 'Now', avatar: 'https://picsum.photos/40/40?4' },
  { id: '5', name: 'Bruce Wayne', email: 'bruce@wayne.corp', role: 'Standard', status: 'inactive', lastActive: '1w', avatar: 'https://picsum.photos/40/40?5' },
];

export const UsersPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [users, setUsers] = useState<User[]>(MOCK_USERS);

  const handleDelete = (id: string) => {
    if(window.confirm('Confirm deletion of identity?')) {
        setUsers(users.filter(u => u.id !== id));
    }
  };

  const getRoleVariant = (role: Role) => {
    switch (role) {
      case 'Administrator': return 'outline';
      case 'Custom': return 'success';
      default: return 'neutral';
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' ? true : user.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 pb-10 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tighter uppercase">Identities</h2>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">Directory Management</p>
        </div>
        <div className="flex gap-3">
            <Button variant="outline" size="sm" icon={Shield}>Roles</Button>
            <Button size="sm" icon={Plus}>Add_New</Button>
        </div>
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
         <GlassCard className="p-3 flex items-center gap-3">
             <div className="p-2 bg-brand-cyan text-black"><UserCheck size={20}/></div>
             <div>
                <div className="text-xl font-black text-white">{users.filter(u => u.status === 'active').length}</div>
                <div className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Active_Sessions</div>
             </div>
         </GlassCard>
         <GlassCard className="p-3 flex items-center gap-3">
             <div className="p-2 bg-surface border border-border text-gray-400"><UserX size={20}/></div>
             <div>
                <div className="text-xl font-black text-white">{users.filter(u => u.status === 'inactive').length}</div>
                <div className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Inactive</div>
             </div>
         </GlassCard>
         <GlassCard className="p-3 flex items-center gap-3">
             <div className="p-2 bg-brand-purple text-white"><Shield size={20}/></div>
             <div>
                <div className="text-xl font-black text-white">{users.filter(u => u.role === 'Administrator').length}</div>
                <div className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Admins</div>
             </div>
         </GlassCard>
      </div>

      {/* Filter Bar */}
      <GlassCard className="flex flex-col md:flex-row gap-4 p-2" noPadding>
        <div className="flex-1 p-2">
          <Input
            icon={Search}
            placeholder="SEARCH_DIRECTORY..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border-none bg-transparent h-10 focus:shadow-none"
          />
        </div>
        <div className="flex gap-4 items-center border-l-2 border-border pl-4 p-2 bg-surface/50">
            <span className="text-[10px] font-bold text-gray-500 uppercase">Status:</span>
            <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="bg-background text-xs text-white outline-none h-8 cursor-pointer border-2 border-border px-2 font-bold uppercase hover:border-brand-cyan"
            >
                <option value="all">All</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
            </select>
        </div>
      </GlassCard>

      {/* Dense Table */}
      <div className="border-2 border-border bg-surface">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-border bg-background">
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Identity</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Role</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Status</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Last_Seen</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-border">
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                        <img src={user.avatar} alt={user.name} className="w-8 h-8 grayscale contrast-125 border border-white/20" />
                        <div>
                            <div className="text-sm font-bold text-white group-hover:text-brand-cyan transition-colors uppercase">{user.name}</div>
                            <div className="text-[10px] text-gray-500">{user.email}</div>
                        </div>
                        </div>
                    </td>
                    <td className="px-6 py-4">
                        <Badge variant={getRoleVariant(user.role)}>{user.role}</Badge>
                    </td>
                    <td className="px-6 py-4">
                         <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 ${user.status === 'active' ? 'bg-brand-cyan animate-pulse' : 'bg-gray-600'}`} />
                            <span className="text-[10px] text-gray-300 font-bold uppercase tracking-wide">{user.status}</span>
                         </div>
                    </td>
                    <td className="px-6 py-4 text-[10px] text-gray-500 font-bold font-mono">
                        {user.lastActive}
                    </td>
                    <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button className="text-gray-500 hover:text-white p-2">
                                <MoreHorizontal size={16} />
                            </button>
                            <button onClick={() => handleDelete(user.id)} className="text-gray-500 hover:text-brand-pink p-2">
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </td>
                    </tr>
                ))
              ) : (
                <tr>
                    <td colSpan={5} className="p-12 text-center text-gray-500 text-xs font-bold uppercase tracking-widest">
                        // No_Data_Found
                    </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};