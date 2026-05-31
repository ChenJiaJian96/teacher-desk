import Link from "next/link";

const links = [
  { href: "/", label: "总览" },
  { href: "/teacher", label: "老师端" },
  { href: "/screen", label: "大屏端" },
  { href: "/student", label: "学生端" },
  { href: "/admin", label: "管理后台" },
  { href: "/reports", label: "报告分析" }
];

export function AppFrame({ children, subtitle }: { children: React.ReactNode; subtitle?: string }) {
  return (
    <main className="page-shell">
      <header className="top-nav">
        <Link className="brand" href="/">
          <span className="brand-mark">数</span>
          <span>
            <h1 className="brand-title">数学战队课堂</h1>
            <p className="brand-subtitle">{subtitle ?? "游戏化答题与课堂数据助手"}</p>
          </span>
        </Link>
        <nav className="nav-links" aria-label="主导航">
          {links.map((link) => (
            <Link className="nav-link" href={link.href} key={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
      </header>
      {children}
    </main>
  );
}
