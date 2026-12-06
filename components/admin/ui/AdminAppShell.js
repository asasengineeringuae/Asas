'use client';
import {adminText} from '@/lib/admin/translate';
import {useAdminLang} from '@/components/admin/ui/AdminLangRoot';


import Link from 'next/link';
import {usePathname, useRouter} from 'next/navigation';
import {useEffect, useMemo, useRef, useState} from 'react';
import {
  Activity,
  Banknote,
  BarChart3,
  Bell,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  Calculator,
  CalendarDays,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Clock,
  Coins,
  Contact,
  CreditCard,
  Download,
  ExternalLink,
  Factory,
  FileSignature,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  Footprints,
  GitBranch,
  Globe,
  Handshake,
  HardHat,
  Hash,
  HeartPulse,
  Home,
  IdCard,
  Image,
  Images,
  Inbox,
  Landmark,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Newspaper,
  Network,
  Palette,
  PenLine,
  Phone,
  PieChart,
  Plus,
  Quote,
  Receipt,
  Scale,
  ScrollText,
  Search,
  Settings,
  Share2,
  Shield,
  ShoppingCart,
  Sun,
  Timer,
  Truck,
  UserRound,
  Users,
  Video,
  Wallet,
  Warehouse,
  Wrench,
} from 'lucide-react';
import CommandPalette from '@/components/admin/ui/CommandPalette';
import AdminSearch from '@/components/admin/ui/AdminSearch';
import AdminLanguageSwitcher from '@/components/admin/ui/AdminLanguageSwitcher';

const SIDEBAR_KEY = 'asas-cms-sidebar';
const MENU_OPEN_KEY = 'asas-cms-menu-accordion';

const ICON_BY_HREF = {
  '/admin/dashboard': LayoutDashboard,
  '/admin/profile': UserRound,
  '/admin/homepage': Home,
  '/admin/pages': FileText,
  '/admin/projects': FolderKanban,
  '/admin/services': Wrench,
  '/admin/sectors': Factory,
  '/admin/team': Users,
  '/admin/blog': Newspaper,
  '/admin/gallery': Images,
  '/admin/videos': Video,
  '/admin/social': Share2,
  '/admin/clients': Handshake,
  '/admin/testimonials': Quote,
  '/admin/downloads': Download,
  '/admin/careers': HardHat,
  '/admin/careers/applications': Inbox,
  '/admin/media': Image,
  '/admin/seo': Globe,
  '/admin/navigation': LayoutTemplate,
  '/admin/footer': Footprints,
  '/admin/settings': Settings,
  '/admin/settings/branding': Palette,
  '/admin/settings/contact': Phone,
  '/admin/settings/social': Hash,
  '/admin/reports': PieChart,
  '/admin/users': Shield,
  '/admin/enquiries': MessageSquare,
  '/admin/crm/enquiries': MessageSquare,
  '/admin/crm/contacts': Contact,
  '/admin/corporate/letterheads': PenLine,
  '/admin/corporate/employee-cards': IdCard,
  '/admin/erp': Landmark,
  '/admin/erp/opportunities': BriefcaseBusiness,
  '/admin/erp/quotations': FileSpreadsheet,
  '/admin/erp/contracts': FileSignature,
  '/admin/erp/vendors': Truck,
  '/admin/erp/purchase-orders': ShoppingCart,
  '/admin/erp/invoices': Receipt,
  '/admin/erp/bills': Wallet,
  '/admin/erp/expenses': CreditCard,
  '/admin/erp/payments': Banknote,
  '/admin/erp/reconciliation': Scale,
  '/admin/erp/budgets': Calculator,
  '/admin/erp/journals': BookOpen,
  '/admin/erp/reports': BarChart3,
  '/admin/erp/time-entries': Timer,
  '/admin/erp/payroll': Coins,
  '/admin/erp/assets': Warehouse,
  '/admin/erp/settings': Building2,
  '/admin/erp/audit': ScrollText,
  '/admin/ops': Layers,
  '/admin/ops/dashboard': LayoutDashboard,
  '/admin/ops/employees': UserRound,
  '/admin/ops/departments': Building2,
  '/admin/ops/org-chart': Network,
  '/admin/ops/clients': Handshake,
  '/admin/ops/projects': FolderKanban,
  '/admin/ops/workflows': GitBranch,
  '/admin/ops/tasks': ClipboardList,
  '/admin/ops/approvals': CheckSquare,
  '/admin/ops/leave': CalendarDays,
  '/admin/ops/attendance': Clock,
  '/admin/ops/workload': HeartPulse,
  '/admin/ops/notifications': Bell,
  '/admin/ops/reports': PieChart,
  '/admin/ops/audit': Activity,
};

/** Sidebar visibility only — routes and modules stay intact. Toggle off to show again. */
const HIDDEN_NAV_GROUP_IDS = new Set([
  'erp',
  'erp-sales',
  'erp-purchase',
  'erp-finance',
  'erp-people',
  'erp-control',
  'operations',
  'people',
  'corporate',
]);

const NAV_GROUPS = [
  {id:'erp',label:'ERP',hrefs:['/admin/erp']},
  {id:'erp-sales',label:'Sales',hrefs:['/admin/erp/opportunities','/admin/erp/quotations','/admin/erp/contracts']},
  {id:'erp-purchase',label:'Purchasing',hrefs:['/admin/erp/vendors','/admin/erp/purchase-orders']},
  {id:'erp-finance',label:'Finance',hrefs:['/admin/erp/invoices','/admin/erp/bills','/admin/erp/expenses','/admin/erp/payments','/admin/erp/reconciliation','/admin/erp/budgets','/admin/erp/journals','/admin/erp/reports']},
  {id:'erp-people',label:'People & assets',hrefs:['/admin/erp/time-entries','/admin/erp/payroll','/admin/erp/assets']},
  {id:'erp-control',label:'ERP control',hrefs:['/admin/erp/settings','/admin/erp/audit']},
  {
    id: 'operations',
    label: 'Delivery',
    hrefs: [
      '/admin/ops',
      '/admin/ops/dashboard',
      '/admin/ops/clients',
      '/admin/ops/projects',
      '/admin/ops/workflows',
      '/admin/ops/tasks',
      '/admin/ops/approvals',
      '/admin/ops/notifications',
      '/admin/ops/reports',
      '/admin/ops/audit',
    ],
  },
  {
    id: 'people',
    label: 'People',
    hrefs: [
      '/admin/ops/employees',
      '/admin/ops/departments',
      '/admin/ops/org-chart',
      '/admin/ops/leave',
      '/admin/ops/attendance',
      '/admin/ops/workload',
    ],
  },
  {
    id: 'content',
    label: 'Website',
    hrefs: [
      '/admin/homepage',
      '/admin/pages',
      '/admin/projects',
      '/admin/services',
      '/admin/sectors',
      '/admin/team',
      '/admin/blog',
      '/admin/gallery',
      '/admin/videos',
      '/admin/social',
      '/admin/clients',
      '/admin/testimonials',
      '/admin/downloads',
      '/admin/links',
      '/admin/careers',
    ],
  },
  {
    id: 'crm',
    label: 'CRM',
    hrefs: [
      '/admin/crm/enquiries',
      '/admin/crm/contacts',
      '/admin/careers/applications',
    ],
  },
  {
    id: 'media',
    label: 'Media',
    hrefs: ['/admin/media'],
  },
  {
    id: 'corporate',
    label: 'Corporate',
    hrefs: ['/admin/corporate/letterheads', '/admin/corporate/employee-cards'],
  },
  {
    id: 'seo',
    label: 'SEO',
    hrefs: ['/admin/seo'],
  },
  {
    id: 'site',
    label: 'Site',
    hrefs: ['/admin/navigation', '/admin/footer'],
  },
  {
    id: 'settings',
    label: 'Settings',
    hrefs: [
      '/admin/settings',
      '/admin/settings/branding',
      '/admin/settings/contact',
      '/admin/settings/social',
    ],
  },
  {
    id: 'system',
    label: 'System',
    hrefs: ['/admin/reports', '/admin/users'],
  },
];

const MENU_FAMILIES = [
  {id: 'overview', label: 'Overview', groupIds: ['overview'], icon: LayoutDashboard},
  {id: 'website', label: 'Website', groupIds: ['content'], icon: Globe},
  {id: 'crm', label: 'CRM', groupIds: ['crm'], icon: Inbox},
  {id: 'media', label: 'Media', groupIds: ['media'], icon: Image},
  {id: 'seo', label: 'SEO', groupIds: ['seo'], icon: Search},
  {id: 'site', label: 'Site', groupIds: ['site'], icon: LayoutTemplate},
  {id: 'admin', label: 'Settings', groupIds: ['settings'], icon: Settings},
  {id: 'system', label: 'System', groupIds: ['system'], icon: Shield},
];

const GROUP_ICONS = {
  overview: LayoutDashboard,
  erp: Landmark,
  'erp-sales': BriefcaseBusiness,
  'erp-purchase': ShoppingCart,
  'erp-finance': Wallet,
  'erp-people': Timer,
  'erp-control': Settings,
  operations: Layers,
  people: UserRound,
  content: Newspaper,
  crm: MessageSquare,
  media: Image,
  corporate: IdCard,
  seo: Search,
  site: LayoutTemplate,
  settings: Settings,
  system: Shield,
  more: FileText,
};

const RECENT_KEY = 'asas-admin-recent';

function readRecent() {
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
  } catch {
    return [];
  }
}

function pushRecent(item) {
  if (!item?.href || item.href.includes('#')) return;
  try {
    const next = [
      {href: item.href, label: item.label},
      ...readRecent().filter((entry) => entry.href !== item.href),
    ].slice(0, 5);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

const QUICK_CREATE_ACTIONS = [
  {label: 'Create project', href: '/admin/projects', hint: 'Projects', icon: FolderKanban},
  {label: 'New blog post', href: '/admin/blog', hint: 'Blog', icon: Newspaper},
  {label: 'Upload media', href: '/admin/media', hint: 'Media', icon: Image},
  {label: 'Add team member', href: '/admin/team/new', hint: 'Team', icon: Users},
  {label: 'New letterhead', href: '/admin/corporate/letterheads?new=1', hint: 'Corporate Tools', icon: FileText},
  {label: 'Employee Cards', href: '/admin/corporate/employee-cards/new', hint: 'Corporate Tools', icon: IdCard},
  {label: 'New page', href: '/admin/pages', hint: 'Pages', icon: FileText},
  {label: 'Site settings', href: '/admin/settings', hint: 'Settings', icon: Settings},
];

function iconFor(href) {
  if (ICON_BY_HREF[href]) return ICON_BY_HREF[href];
  const match = Object.keys(ICON_BY_HREF).find(
    (key) => href === key || href.startsWith(`${key}/`),
  );
  return match ? ICON_BY_HREF[match] : FileText;
}

function groupNavItems(navItems) {
  const byHref = new Map(navItems.map((item) => [item.href, item]));
  const used = new Set();
  const groups = [];

  const dashboard = byHref.get('/admin/dashboard');
  const profile = byHref.get('/admin/profile');
  const overviewItems = [dashboard, profile].filter(Boolean);
  if (overviewItems.length) {
    overviewItems.forEach((item) => used.add(item.href));
    groups.push({id: 'overview', label: 'Overview', items: overviewItems});
  }

  for (const group of NAV_GROUPS) {
    const items = group.hrefs.map((href) => byHref.get(href)).filter(Boolean);
    items.forEach((item) => used.add(item.href));
    if (items.length && !HIDDEN_NAV_GROUP_IDS.has(group.id)) {
      groups.push({...group, items});
    }
  }

  const leftover = navItems.filter((item) => !used.has(item.href));
  if (leftover.length) {
    groups.push({id: 'more', label: 'More', items: leftover});
  }

  const system = groups.find((g) => g.id === 'system');
  const hasDashboard = used.has('/admin/dashboard') || Boolean(byHref.get('/admin/dashboard'));
  if (hasDashboard && system && !system.items.some((i) => i.href.includes('#activity'))) {
    system.items = [
      ...system.items,
      {
        href: '/admin/dashboard#activity',
        label: 'Activity',
        permission: null,
        _virtual: true,
      },
    ];
  }

  return groups;
}

function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'A';
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}


const NAV_EVENT = "asas-admin-nav";

function openAdminNav() {
  window.dispatchEvent(new CustomEvent(NAV_EVENT, {detail: {open: true}}));
}

export default function AdminAppShell({user, navItems = []}) {
  useAdminLang();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [familyId, setFamilyId] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_KEY, 'expanded');
    } catch {
      // ignore
    }
    const id = window.setTimeout(() => setRecent(readRecent()), 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => setMobileOpen(false), 0);
    return () => window.clearTimeout(id);
  }, [pathname]);

  useEffect(() => {
    function onNav(event) {
      setMobileOpen(Boolean(event.detail?.open));
    }
    window.addEventListener(NAV_EVENT, onNav);
    return () => window.removeEventListener(NAV_EVENT, onNav);
  }, []);

  const groups = useMemo(() => groupNavItems(navItems), [navItems]);

  function isItemActive(item) {
    if (!item?.href || item.href.includes('#')) return false;
    return (
      pathname === item.href ||
      (!['/admin/ops', '/admin/erp'].includes(item.href) && pathname.startsWith(`${item.href}/`))
    );
  }

  const usedFamilyIds = new Set(MENU_FAMILIES.flatMap((family) => family.groupIds));
  const leftoverGroups = groups.filter((group) => !usedFamilyIds.has(group.id));

  const railFamilies = useMemo(() => {
    const base = MENU_FAMILIES.map((family) => ({
      ...family,
      groups: family.groupIds.map((id) => groups.find((group) => group.id === id)).filter(Boolean),
    })).filter((family) => family.groups.length > 0);

    if (leftoverGroups.length) {
      base.push({
        id: 'more',
        label: 'More',
        groupIds: leftoverGroups.map((g) => g.id),
        icon: FileText,
        groups: leftoverGroups,
      });
    }
    return base;
  }, [groups, leftoverGroups]);

  const routeFamilyId =
    railFamilies.find((family) => family.groups.some((group) => group.items.some(isItemActive)))?.id ||
    railFamilies[0]?.id ||
    'overview';

  useEffect(() => {
    const id = window.setTimeout(() => setFamilyId(routeFamilyId), 0);
    return () => window.clearTimeout(id);
  }, [pathname, routeFamilyId]);

  const activeFamilyId = familyId || routeFamilyId;
  const activeFamily = railFamilies.find((family) => family.id === activeFamilyId) || railFamilies[0];
  const panelItems = (activeFamily?.groups || []).flatMap((group) => group.items);

  useEffect(() => {
    const active = panelItems.find(isItemActive);
    if (!active) return undefined;
    const id = window.setTimeout(() => {
      pushRecent(active);
      setRecent(readRecent());
    }, 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const shellClass = ['adm-shell-nav', mobileOpen ? 'is-open' : ''].filter(Boolean).join(' ');

  return (
    <>
      {mobileOpen ? (
        <div className="cms-overlay" style={{zIndex: 35}} onClick={() => setMobileOpen(false)} aria-hidden />
      ) : null}

      <div className={shellClass} aria-label={adminText('Admin navigation')}>
        <aside className="adm-rail" aria-label={adminText('Main groups')}>
          <div className="adm-rail-logo" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/asas-mark-header.png" alt="" />
          </div>
          <div className="adm-rail-list">
            {railFamilies.map((family) => {
              const Icon = family.icon || GROUP_ICONS[family.groupIds[0]] || FileText;
              const on = family.id === activeFamilyId;
              return (
                <button
                  key={family.id}
                  type="button"
                  className={`adm-rail-btn${on ? ' is-on' : ''}`}
                  title={adminText(family.label)}
                  aria-label={adminText(family.label)}
                  aria-pressed={on}
                  onClick={() => setFamilyId(family.id)}
                >
                  <Icon size={21} strokeWidth={1.7} aria-hidden />
                </button>
              );
            })}
          </div>
          <div className="adm-rail-bot">
            <Link
              href="/admin/profile"
              className="adm-rail-btn"
              title={adminText('My profile')}
              aria-label={adminText('My profile')}
              onClick={() => setMobileOpen(false)}
            >
              <UserRound size={21} strokeWidth={1.7} aria-hidden />
            </Link>
          </div>
        </aside>

        <aside className="adm-panel" aria-label={adminText(activeFamily?.label || 'Menu')}>
          <div className="adm-panel-brand">
            <b>ASAS</b>
            <span>{adminText('Engineering · Admin')}</span>
          </div>

          <div className="adm-panel-scroll">
            <div className="adm-panel-sec">{adminText(activeFamily?.label || 'Menu')}</div>
            <nav className="adm-panel-nav">
              {panelItems.map((item) => {
                const Icon = item.href.includes('#activity') ? Activity : iconFor(item.href);
                const active = isItemActive(item);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`adm-panel-link${active ? ' is-on' : ''}`}
                    onClick={() => {
                      pushRecent(item);
                      setRecent(readRecent());
                      setMobileOpen(false);
                    }}
                  >
                    <Icon size={18} strokeWidth={1.8} aria-hidden />
                    <span>{adminText(item.label)}</span>
                  </Link>
                );
              })}
            </nav>

            {recent.length ? (
              <>
                <div className="adm-panel-sec" style={{marginTop: 22}}>
                  {adminText('Recent')}
                </div>
                <nav className="adm-panel-nav">
                  {recent.map((item) => (
                    <Link
                      key={`recent-${item.href}`}
                      href={item.href}
                      className="adm-panel-link sm"
                      onClick={() => setMobileOpen(false)}
                    >
                      <Clock size={16} strokeWidth={1.8} aria-hidden />
                      <span>{adminText(item.label)}</span>
                    </Link>
                  ))}
                </nav>
              </>
            ) : null}
          </div>

          <div className="adm-status-card">
            <div className="row">
              <span className="adm-status-dot" aria-hidden />
              <b>asasengg.ae</b>
              <span className="adm-status-pill">{adminText('Live')}</span>
            </div>
            <div className="adm-status-muted">{adminText('Public website')}</div>
            <div className="adm-status-bar" aria-hidden>
              <i style={{width: '68%'}} />
            </div>
            <div className="adm-status-muted">{adminText('CMS connected')}</div>
          </div>
        </aside>
      </div>
    </>
  );
}

export function AdminTopbar({user, navItems = []}) {
  const {lang, theme, setTheme} = useAdminLang();
  const router = useRouter();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);
  const hasNotifications = navItems.some((item) => item.href === "/admin/ops/notifications");
  const allowedHrefs = useMemo(() => navItems.map((item) => item.href), [navItems]);
  const paletteActions = useMemo(
    () =>
      QUICK_CREATE_ACTIONS.filter((action) =>
        allowedHrefs.some(
          (href) => action.href === href || action.href.startsWith(`${href}/`) || action.href.startsWith(`${href}?`),
        ),
      ),
    [allowedHrefs],
  );
  const searchLinks = useMemo(
    () => navItems.map((item) => ({label: item.label, href: item.href, group: "Navigate"})),
    [navItems],
  );

  useEffect(() => {
    function onKey(event) {
      const meta = event.metaKey || event.ctrlKey;
      if (meta && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (event.shiftKey) {
          setPaletteOpen(false);
          setSearchOpen((v) => !v);
          return;
        }
        setSearchOpen(false);
        setPaletteOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    function onClick(event) {
      if (!userMenuRef.current?.contains(event.target)) setUserMenuOpen(false);
    }
    if (userMenuOpen) {
      window.addEventListener("mousedown", onClick);
      return () => window.removeEventListener("mousedown", onClick);
    }
    return undefined;
  }, [userMenuOpen]);

  async function signOut() {
    await fetch("/api/admin/auth", {method: "DELETE"});
    router.replace("/admin/login");
    router.refresh();
  }

  const pathname = usePathname();
  const crumbParts = String(pathname || '')
    .replace(/^\/admin\/?/, '')
    .split('/')
    .filter(Boolean);
  const crumbRoot = crumbParts[0]
    ? crumbParts[0].replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : 'Overview';
  const crumbLeaf = crumbParts.length > 1
    ? crumbParts[crumbParts.length - 1].replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : crumbParts[0]
      ? crumbParts[0].replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
      : 'Dashboard';

  return (
    <>
      <header className="cms-topbar">
        <button
          type="button"
          className="cms-icon-btn cms-mobile-menu-btn"
          aria-label={adminText("Open menu")}
          onClick={() => openAdminNav()}
        >
          <Menu size={16} />
        </button>
        <nav className="cms-breadcrumb" aria-label={adminText('Breadcrumb')}>
          <span>{adminText(crumbRoot)}</span>
          {crumbParts.length ? (
            <>
              <ChevronRight size={14} aria-hidden />
              <span className="cms-breadcrumb-current">{adminText(crumbLeaf)}</span>
            </>
          ) : null}
        </nav>
        <div className="cms-topbar-actions">
          <button
            type="button"
            className="cms-search-trigger"
            onClick={() => {
              setSearchOpen(false);
              setPaletteOpen(true);
            }}
          >
            <Search size={14} aria-hidden />
            <span>{adminText("Search or jump to…")}</span>
            <kbd>{adminText("⌘K")}</kbd>
          </button>
          <button
            type="button"
            className="cms-icon-btn is-primary"
            aria-label={adminText("Quick create")}
            onClick={() => {
              setSearchOpen(false);
              setPaletteOpen(true);
            }}
          >
            <Plus size={16} />
          </button>
          <AdminLanguageSwitcher />
          <button
            type="button"
            className="cms-icon-btn"
            aria-label={adminText(theme === "dark" ? "Switch to light mode" : "Switch to dark mode")}
            title={adminText(theme === "dark" ? "Light mode" : "Dark mode")}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          {hasNotifications ? (
            <Link href="/admin/ops/notifications" className="cms-icon-btn" title={adminText("Notifications")} aria-label={adminText("Notifications")}>
              <Bell size={16} />
            </Link>
          ) : null}
          <Link
            href={lang === "ar" ? "/ar" : "/en"}
            target="_blank"
            rel="noopener noreferrer"
            className="cms-export-btn"
            title={adminText("Preview website")}
            aria-label={adminText("Preview website")}
          >
            <ExternalLink size={16} />
            <span>{adminText("Preview website")}</span>
          </Link>
          <div className="cms-user-menu" ref={userMenuRef}>
            <button
              type="button"
              className="cms-icon-btn"
              aria-expanded={userMenuOpen}
              aria-haspopup="menu"
              onClick={() => setUserMenuOpen((v) => !v)}
            >
              <div className="cms-sidebar-avatar" style={{width: 24, height: 24, fontSize: 10}}>
                {user?.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.photoUrl} alt="" />
                ) : (
                  adminText(initials(user?.name))
                )}
              </div>
            </button>
            {userMenuOpen ? (
              <div className="cms-user-menu-panel" role="menu">
                <strong>{adminText(user?.name || "Admin")}</strong>
                <span>{adminText(user?.email || user?.role || "—")}</span>
                <Link href="/admin/profile" role="menuitem" onClick={() => setUserMenuOpen(false)}>
                  {adminText("My profile")}
                </Link>
                <button type="button" role="menuitem" onClick={signOut}>
                  <LogOut size={14} />
                  {adminText("Sign out")}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </header>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} actions={paletteActions} />
      <AdminSearch open={searchOpen} onClose={() => setSearchOpen(false)} links={searchLinks} />
    </>
  );
}
