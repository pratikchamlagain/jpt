import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Briefcase, 
  Users, 
  DollarSign, 
  UserPlus,
  MessageCircle,
  Settings
} from 'lucide-react';

const Sidebar = () => {
  const navigation = [
    {
      name: 'Overview',
      path: '/admin/dashboard',
      icon: LayoutDashboard,
    },
    {
      name: 'All Jobs',
      path: '/admin/jobs',
      icon: Briefcase,
    },
    {
      name: 'All Technicians',
      path: '/admin/technicians',
      icon: Users,
    },
    {
      name: 'Revenue',
      path: '/admin/revenue',
      icon: DollarSign,
    },
    {
      name: 'Hire New Technician',
      path: '/admin/hire',
      icon: UserPlus,
    },
    {
      name: 'Messages',
      path: '/admin/messages',
      icon: MessageCircle,
    },
    {
      name: 'Settings',
      path: '/admin/settings',
      icon: Settings,
    },
  ];

  return (
    <div className="w-64 bg-white/5 backdrop-blur-lg border-r border-white/10 h-screen sticky top-0 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center">
            <span className="text-white text-2xl">🔧</span>
          </div>
          <div>
            <h1 className="text-white font-bold text-xl">Fixly</h1>
            <p className="text-white/50 text-xs">Admin Dashboard</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {navigation.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-lg'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon size={20} />
              <span className="font-medium">{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-white/10">
        <div className="text-white/50 text-xs text-center">
          <p>© 2026 Fixly</p>
          <p>Admin Panel v1.0</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;