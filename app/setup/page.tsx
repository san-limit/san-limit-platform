import { prisma } from "@/lib/prisma";
import { getLang } from "@/lib/i18n-server";
import SetupForm from "@/components/SetupForm";

// One-time owner setup (first-run pattern). This page exists so the owner
// creates his own ADMIN account with his own password in his own browser.
// It SELF-LOCKS: once any ADMIN exists, the page only shows that the school
// is already set up, and POST /api/setup refuses with 403. No other page
// links here. It must read the database at request time — reading the
// language cookie (getLang) keeps it request-time under Cache Components,
// the same pattern /admin and /lessons use.
export default async function SetupPage() {
  await getLang();
  const admin = await prisma.user.findFirst({
    where: { role: "ADMIN" },
    select: { id: true },
  });

  if (admin) {
    return (
      <div className="mx-auto max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-blue-900">
          Lekòl la deja konfigire
        </h1>
        <p className="text-slate-700">
          Mèt lekòl la egziste deja. Konfigirasyon an fèt yon sèl fwa, epi
          paj sa a fèmen.
        </p>
      </div>
    );
  }

  return <SetupForm />;
}
