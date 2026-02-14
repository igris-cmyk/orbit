import {
    Calendar, MessageSquare, Package, Users, LayoutDashboard,
    FileText, Bell, Activity, Zap, Settings, ChevronLeft,
    ChevronRight, Search, LogOut
} from 'lucide-react';

export interface NavItem {
    label: string;
    href: string;
    icon: any;
    roles: ('owner' | 'staff')[];
}

export const navItems: NavItem[] = [
    { label: 'Command Center', href: '/dashboard', icon: LayoutDashboard, roles: ['owner'] },
    { label: 'My Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['staff'] },
    { label: 'Inbox', href: '/inbox', icon: MessageSquare, roles: ['owner', 'staff'] },
    { label: 'Bookings', href: '/bookings', icon: Calendar, roles: ['owner', 'staff'] },
    { label: 'Forms', href: '/forms', icon: FileText, roles: ['owner', 'staff'] },
    { label: 'Inventory', href: '/inventory', icon: Package, roles: ['owner', 'staff'] },
    { label: 'Staff', href: '/staff', icon: Users, roles: ['owner'] },
    { label: 'Alerts', href: '/alerts', icon: Bell, roles: ['owner', 'staff'] },
    { label: 'Activity', href: '/activity', icon: Activity, roles: ['owner'] },
    { label: 'Automations', href: '/automations', icon: Zap, roles: ['owner'] },
] as const;

export const bottomNavItems: NavItem[] = [
    { label: 'Settings', href: '/settings', icon: Settings, roles: ['owner'] },
] as const;

export function getNavItemsForRole(role: 'owner' | 'staff') {
    return {
        main: navItems.filter(item => item.roles.includes(role)),
        bottom: bottomNavItems.filter(item => item.roles.includes(role)),
    };
}

export {
    Calendar, MessageSquare, Package, Users, LayoutDashboard,
    FileText, Bell, Activity, Zap, Settings, ChevronLeft,
    ChevronRight, Search, LogOut
};

