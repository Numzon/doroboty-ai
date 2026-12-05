import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import {
  Menu,
  ArrowUpRight,
  LogOut,
  X,
  BriefcaseBusiness,
  UserRound,
  Bookmark,
  FileText,
  Users,
  Building2,
  Settings,
  LayoutDashboard,
} from "lucide-react";
import { Wordmark } from "@/features/public/wordmark";
import { Button, buttonVariants } from "@/components/ui/button";
import { currentPerson } from "./model";
import { usePrototype } from "./store";
const navigation = [
  { to: "/oferty", label: "Oferty" },
  { to: "/metodologia", label: "Metodologia" },
  { to: "/auth/sign-in?audience=employer&next=/app/oferty", label: "Dla firm" },
];

export function Notice({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="prototype-notice">
      {children}
    </div>
  );
}
export function PageTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="page-heading">
      <h1>{children}</h1>
      {action}
    </div>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className="prototype-panel">{children}</div>;
}
export function NotFound() {
  return (
    <section className="prototype-section">
      <h1>Nie znaleziono strony</h1>
      <p className="my-5">Ten adres nie prowadzi do dostępnej oferty lub aplikacji.</p>
      <Link className={buttonVariants()} to="/oferty">
        Wróć do ofert
      </Link>
    </section>
  );
}
const candidateNav = [
  ["/app", "Przegląd", LayoutDashboard],
  ["/app/profil", "Profil", UserRound],
  ["/app/zapisane", "Zapisane oferty", Bookmark],
  ["/app/aplikacje", "Moje aplikacje", FileText],
] as const;
const employerNav = [
  ["/app", "Przegląd", LayoutDashboard],
  ["/app/oferty", "Moje oferty", BriefcaseBusiness],
  ["/app/kandydaci", "Kandydaci", Users],
  ["/app/organizacja", "Organizacja", Building2],
] as const;
export function Shell() {
  const { state, issue, error, clearError, conflict, loadOtherTab, keepThisTab } = usePrototype();
  const person = currentPerson(state);
  const { pathname } = useLocation();
  const workspace = pathname.startsWith("/app") && person;
  const [menuAt, setMenuAt] = useState<string | null>(null);
  const main = useRef<HTMLElement>(null);
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current !== pathname) {
      clearError();
      main.current?.focus();
      window.scrollTo(0, 0);
      lastPath.current = pathname;
    }
  }, [pathname, clearError]);
  const nav =
    person?.role === "employer"
      ? employerNav
      : person?.role === "operator"
        ? [["/app/case", "Materiały case study", FileText] as const]
        : candidateNav;
  const content = (
    <>
      <>
        {conflict && (
          <Notice>
            Dane prototypu zmieniły się w innej karcie. Zmiany z tej karty nie są teraz zapisywane,
            żeby nie nadpisać tamtych. Wybierz, które dane zachować.
            <span className="mt-2 flex flex-wrap gap-2">
              <Button type="button" size="sm" onClick={loadOtherTab}>
                Wczytaj dane z innej karty
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={keepThisTab}>
                Zachowaj zmiany z tej karty
              </Button>
            </span>
          </Notice>
        )}
        {issue && (
          <Notice>
            {issue}{" "}
            <Link className="underline" to="/app/settings">
              Ustawienia danych
            </Link>
          </Notice>
        )}
      </>
      {error && (
        <p className="prototype-error" role="alert">
          {error}
        </p>
      )}
      <div key={`${state.activePersonId}:${pathname}`}>
        <Outlet />
      </div>
    </>
  );
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <a
        href="#main"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          main.current?.focus();
        }}
      >
        Przejdź do treści
      </a>
      {workspace ? (
        <div className="app-frame">
          <div className="mobile-header">
            <Link to="/" className="brand" aria-label="DoRoboty.ai — strona główna">
              <Wordmark />
            </Link>
            <Button
              aria-label={menuAt === pathname ? "Zamknij menu" : "Otwórz menu"}
              aria-expanded={menuAt === pathname}
              aria-controls="workspace-nav"
              variant="ghost"
              size="icon"
              onClick={() => setMenuAt(menuAt === pathname ? null : pathname)}
            >
              {menuAt === pathname ? <X /> : <Menu />}
            </Button>
          </div>
          <aside
            className={`sidebar ${menuAt === pathname ? "sidebar-open" : ""}`}
            onKeyDown={(e) => {
              if (e.key === "Escape") setMenuAt(null);
            }}
          >
            <Link className="brand" to="/" aria-label="DoRoboty.ai — strona główna">
              <Wordmark />
            </Link>
            <div className="workspace-label ph-no-capture">
              <span className="workspace-avatar">{person.name[0]}</span>
              <div>
                <strong>{person.name}</strong>
                <span>{person.headline}</span>
              </div>
            </div>
            <nav id="workspace-nav" aria-label="Panel użytkownika">
              {nav.map(([to, label, Icon]) => (
                <NavLink
                  end={to === "/app"}
                  key={to}
                  to={to}
                  onClick={() => setMenuAt(null)}
                  className={({ isActive }) => `nav-link ${isActive ? "nav-active" : ""}`}
                >
                  <Icon className="size-4" />
                  {label}
                </NavLink>
              ))}
              <NavLink
                to="/app/settings"
                onClick={() => setMenuAt(null)}
                className={({ isActive }) => `nav-link ${isActive ? "nav-active" : ""}`}
              >
                <Settings className="size-4" />
                Ustawienia
              </NavLink>
              <Link className="nav-link" to="/oferty">
                Wszystkie oferty
              </Link>
              <Link className="nav-link" to="/auth/sign-in">
                Zmień osobę
              </Link>
            </nav>
          </aside>
          <div className="workspace">
            <div className="topbar">
              <span>
                {person.role === "candidate"
                  ? "Strefa kandydata"
                  : person.role === "employer"
                    ? "Strefa pracodawcy"
                    : "Case study"}
              </span>
              <Link className="ph-no-capture" to="/auth/sign-in">
                {person.name}
              </Link>
            </div>
            <main id="main" ref={main} tabIndex={-1} className="main-content outline-none">
              {content}
            </main>
          </div>
        </div>
      ) : (
        <>
          <header className="ge-site-header">
            <div className="ge-wrap">
              <Link to="/" aria-label="DoRoboty.ai — strona główna">
                <Wordmark />
              </Link>
              <nav aria-label="Główna nawigacja" className="ge-site-nav">
                {navigation.map((item) => (
                  <Link key={item.to} className="ge-site-link hidden md:inline" to={item.to}>
                    {item.label}
                  </Link>
                ))}
                {person ? (
                  <>
                    {person.role === "candidate" && (
                      <>
                        <Link className="ge-site-link hidden md:inline" to="/app/aplikacje">
                          Aplikacje
                        </Link>
                        <Link className="ge-site-link hidden md:inline" to="/app/profil">
                          Profil
                        </Link>
                      </>
                    )}
                    <Link to="/app" className="ge-site-button">
                      Moje konto
                    </Link>
                    <span className="hidden md:inline-flex">
                      <Link
                        className="ge-site-button"
                        to="/auth/sign-in"
                        aria-label="Zmień osobę"
                        title="Zmień osobę"
                      >
                        <LogOut className="size-4" aria-hidden="true" />
                      </Link>
                    </span>
                  </>
                ) : (
                  <Link to="/auth/sign-in?audience=candidate" className="ge-site-button">
                    Wybierz osobę
                  </Link>
                )}
              </nav>
            </div>
          </header>
          <main id="main" ref={main} tabIndex={-1} className="outline-none">
            {content}
          </main>
          <footer className="ge-site-footer">
            <div className="ge-wrap">
              <div>
                <Wordmark />
                <p className="ge-site-footer-copy">
                  Praca dla ludzi, którzy potrafią z AI zbudować coś wartościowego — nie tylko
                  wpisać je do CV.
                </p>
              </div>
              <nav aria-label="Stopka">
                <Link className="ge-site-link" to="/oferty">
                  Oferty
                </Link>
                <Link className="ge-site-link" to="/metodologia">
                  Metodologia
                </Link>
                <Link className="ge-site-link" to="/polityka-prywatnosci">
                  Prywatność
                </Link>
                <Link className="ge-site-link inline-flex items-center gap-1" to="/auth/sign-in">
                  Strefa case <ArrowUpRight className="size-4" />
                </Link>
              </nav>
              <p className="ge-site-meta">
                © {new Date().getFullYear()} DoRoboty.ai — od Superhero.tech
              </p>
            </div>
          </footer>
        </>
      )}
    </div>
  );
}
