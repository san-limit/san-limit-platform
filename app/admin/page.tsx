import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminRegistry, {
  type RegistryStudent,
} from "@/components/AdminRegistry";

// The owner's private registry. PRIVACY LAW: this list is visible ONLY to
// the ADMIN account. Students never see any list of other students, and no
// public endpoint exposes this data.
export default async function AdminPage({
  searchParams,
}: PageProps<"/admin">) {
  const admin = await requireAdmin();
  if (!admin) redirect("/login");

  const params = await searchParams;
  const filter =
    params.status === "PENDING" || params.status === "VERIFIED"
      ? params.status
      : "ALL";

  const [students, totalLessons] = await Promise.all([
    prisma.user.findMany({
      where: {
        role: "STUDENT",
        ...(filter === "ALL" ? {} : { status: filter }),
      },
      orderBy: { createdAt: "asc" },
      include: {
        progress: { select: { completed: true } },
      },
    }),
    prisma.lesson.count(),
  ]);

  const rows: RegistryStudent[] = students.map((s) => ({
    id: s.id,
    name: s.name,
    studentNumber: s.studentNumber,
    email: s.email,
    phone: s.phone,
    town: s.town,
    birthdate: s.birthdate ? s.birthdate.toISOString() : null,
    createdAt: s.createdAt.toISOString(),
    status: s.status,
    progressDone: s.progress.filter((p) => p.completed).length,
    progressTotal: totalLessons,
  }));

  const filterCls = (active: boolean) =>
    `rounded-full px-4 py-1.5 text-sm font-semibold ${
      active
        ? "bg-blue-700 text-white"
        : "border border-slate-300 text-slate-700 hover:bg-slate-50"
    }`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-blue-900">
          Rejis elèv yo — San Limit
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Lis prive mèt lekòl la sèlman. {rows.length} elèv
          {filter !== "ALL" ? " nan filt sa a" : ""}.
        </p>
      </div>

      <div className="flex gap-2">
        <Link href="/admin" className={filterCls(filter === "ALL")}>
          Tout
        </Link>
        <Link
          href="/admin?status=PENDING"
          className={filterCls(filter === "PENDING")}
        >
          An atant
        </Link>
        <Link
          href="/admin?status=VERIFIED"
          className={filterCls(filter === "VERIFIED")}
        >
          Verifye
        </Link>
      </div>

      <AdminRegistry students={rows} />
    </div>
  );
}
