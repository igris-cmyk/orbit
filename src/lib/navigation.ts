import {
    Calendar, MessageSquare, Package, Users, LayoutDashboard,
    FileText, Bell, Activity, Zap, Settings, ChevronLeft,
    ChevronRight, Search, LogOut
} from 'lucide-react';

export const navItems = [
    { label: 'Command Center', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Inbox', href: '/inbox', icon: MessageSquare },
    { label: 'Bookings', href: '/bookings', icon: Calendar },
    { label: 'Forms', href: '/forms', icon: FileText },
    { label: 'Inventory', href: '/inventory', icon: Package },
    { label: 'Staff', href: '/staff', icon: Users },
    { label: 'Alerts', href: '/alerts', icon: Bell },
    { label: 'Activity', href: '/activity', icon: Activity },
    { label: 'Automations', href: '/automations', icon: Zap },
] as const;

export const bottomNavItems = [
    { label: 'Settings', href: '/settings', icon: Settings },
] as const;

export {
    Calendar, MessageSquare, Package, Users, LayoutDashboard,
    FileText, Bell, Activity, Zap, Settings, ChevronLeft,
    ChevronRight, Search, LogOut
};
