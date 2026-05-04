'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  CheckSquare,
  DollarSign,
  FileText,
  BarChart3,
  Inbox,
  Server,
  Settings,
  Users,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { useRouter } from 'next/navigation';

const coreNavigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Leads', href: '/leads', icon: Users },
  { name: 'Inbox', href: '/inbox', icon: Inbox },
];

const departmentsNavigation = [
  { name: 'Finance', href: '/finance', icon: DollarSign },
  { name: 'Content', href: '/content', icon: FileText },
  { name: 'Meta', href: '/meta', icon: BarChart3 },
];

const systemNavigation = [
  { name: 'Infrastructure', href: '/infrastructure', icon: Server },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  return (
    <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-64 lg:flex-col">
      <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-slate-900 px-6 pb-4">
        <div className="flex h-16 shrink-0 items-center">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-teal-600 flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                <path d="M4 10 Q8 6, 12 10 T20 10" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
                <path d="M4 14 Q8 10, 12 14 T20 14" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.6" />
              </svg>
            </div>
            <span className="text-lg font-semibold text-white">
              AluneoAi
            </span>
          </Link>
        </div>
        <nav className="flex flex-1 flex-col">
          <ul role="list" className="flex flex-1 flex-col gap-y-7">
            {/* CORE Section */}
            <li>
              <div className="text-xs font-semibold leading-6 text-slate-500 uppercase tracking-wider mb-2">
                Core
              </div>
              <ul role="list" className="-mx-2 space-y-1">
                {coreNavigation.map((item) => {
                  const isActive = pathname === item.href ||
                    (item.href !== '/dashboard' && pathname.startsWith(item.href));

                  return (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        className={cn(
                          'group flex gap-x-3 rounded-md p-2.5 text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-slate-800 text-white'
                            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                        )}
                      >
                        <item.icon className={cn('h-5 w-5 shrink-0')} />
                        {item.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>

            {/* DEPARTMENTS Section */}
            <li>
              <div className="text-xs font-semibold leading-6 text-slate-500 uppercase tracking-wider mb-2">
                Departments
              </div>
              <ul role="list" className="-mx-2 space-y-1">
                {departmentsNavigation.map((item) => {
                  const isActive = pathname === item.href ||
                    (item.href !== '/dashboard' && pathname.startsWith(item.href));

                  return (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        className={cn(
                          'group flex gap-x-3 rounded-md p-2.5 text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-slate-800 text-white'
                            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                        )}
                      >
                        <item.icon className={cn('h-5 w-5 shrink-0')} />
                        {item.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>

            {/* SYSTEM Section */}
            <li>
              <div className="text-xs font-semibold leading-6 text-slate-500 uppercase tracking-wider mb-2">
                System
              </div>
              <ul role="list" className="-mx-2 space-y-1">
                {systemNavigation.map((item) => {
                  const isActive = pathname === item.href ||
                    (item.href !== '/dashboard' && pathname.startsWith(item.href));

                  return (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        className={cn(
                          'group flex gap-x-3 rounded-md p-2.5 text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-slate-800 text-white'
                            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                        )}
                      >
                        <item.icon className={cn('h-5 w-5 shrink-0')} />
                        {item.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>

            <li className="mt-auto">
              <button
                onClick={handleSignOut}
                className="group -mx-2 flex w-full gap-x-3 rounded-md p-2 text-sm font-medium leading-6 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
              >
                <LogOut className="h-5 w-5 shrink-0" />
                Sign out
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
}
