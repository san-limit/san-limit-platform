import Nav from "@/components/Nav";
import BottomToast from "@/components/BottomToast";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/i18n-server";
import { getCurrentUser } from "@/lib/auth";

// Server component that reads the language cookie and the session, so it is
// wrapped in <Suspense> by the root layout (Cache Components model).
export default async function SiteChrome({
  children,
}: {
  children: React.ReactNode;
}) {
  const lang = await getLang();
  const user = await getCurrentUser();
  const t = dict[lang];

  return (
    <>
      <div className="bg-blue-700 px-4 py-2 text-center text-sm font-medium text-white">
        {t.banner}
      </div>
      <Nav
        lang={lang}
        user={user ? { name: user.name, role: user.role } : null}
      />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {children}
      </main>
      <BottomToast lang={lang} />
    </>
  );
}
