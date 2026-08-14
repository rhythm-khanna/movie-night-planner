import { MovieNightCard } from "@/components/MovieNightCard";
import { ButtonLink, Card, EmptyState } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function DashboardPage() {
  const user = await requireUser();

  const nights = await prisma.movieNight.findMany({
    where: {
      OR: [
        { creatorId: user.id },
        { movies: { some: { addedById: user.id } } },
        { votes: { some: { userId: user.id } } },
      ],
    },
    include: { _count: { select: { movies: true, votes: true } } },
    orderBy: { date: "asc" },
  });

  const createdByMe = nights.filter((n) => n.creatorId === user.id);
  const upcoming = nights.filter((n) => n.status === "PLANNED");
  const completed = nights.filter((n) => n.status === "COMPLETED");

  const recent = [...nights]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 3);

  const toCardProps = (n: (typeof nights)[number]) => ({
    id: n.id,
    title: n.title,
    description: n.description,
    date: n.date,
    status: n.status,
    movieCount: n._count.movies,
    voteCount: n._count.votes,
  });

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Hey {user.name.split(" ")[0]} 👋
          </h1>
          <p className="mt-1 text-muted">Here&apos;s what&apos;s on the schedule.</p>
        </div>
        <ButtonLink href="/movie-nights/new">+ Create movie night</ButtonLink>
      </header>

      <section className="grid grid-cols-3 gap-3">
        <Stat label="Created by you" value={createdByMe.length} />
        <Stat label="Upcoming" value={upcoming.length} />
        <Stat label="Completed" value={completed.length} />
      </section>

      {nights.length === 0 ? (
        <EmptyState
          icon="🍿"
          message="No movie nights yet. Create one and pick something awesome to watch."
          action={<ButtonLink href="/movie-nights/new">Create movie night</ButtonLink>}
        />
      ) : (
        <>
          <Section title="Upcoming" empty="Nothing coming up. Time to plan one.">
            {upcoming.map((n) => (
              <MovieNightCard key={n.id} night={toCardProps(n)} />
            ))}
          </Section>

          <Section title="Recently created" empty="Nothing here yet.">
            {recent.map((n) => (
              <MovieNightCard key={n.id} night={toCardProps(n)} />
            ))}
          </Section>

          <Section title="Completed" empty="No completed movie nights yet.">
            {completed.map((n) => (
              <MovieNightCard key={n.id} night={toCardProps(n)} />
            ))}
          </Section>
        </>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Card className="p-4">
      <p className="text-3xl font-bold text-accent">{value}</p>
      <p className="mt-1 text-xs text-muted sm:text-sm">{label}</p>
    </Card>
  );
}

function Section({
  title,
  empty,
  children,
}: {
  title: string;
  empty: string;
  children: React.ReactNode[];
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
          {empty}
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
      )}
    </section>
  );
}
