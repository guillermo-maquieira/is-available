import { createFileRoute } from "@tanstack/react-router";
import { ArrowUp } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";

import { NameResult, STATUS_INFO } from "@/components/NameResult";
import { nameProblem, normalizeName, suggestNames, SUFFIX } from "@/lib/subdomain";
import { cn } from "@/lib/utils";

const title = "Lovable Domains: check if a .lovable.app name is free";
const description =
  "Look up a .lovable.app address before you use it, and find free alternatives when it's taken.";

export const Route = createFileRoute("/")({
  validateSearch: z.object({
    q: z
      .union([z.string(), z.number()])
      .transform(String)
      .optional()
      .catch(undefined),
  }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const LEGEND = ["available", "live", "blocked"] as const;

function Index() {
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [value, setValue] = useState(q ?? "");
  const [problem, setProblem] = useState<string | null>(null);

  const name = q ? normalizeName(q) : "";
  const queryProblem = name ? nameProblem(name) : null;
  const shownProblem = problem ?? queryProblem;

  useEffect(() => {
    setValue(q ?? "");
    setProblem(null);
  }, [q]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = normalizeName(value);
    const issue = nameProblem(next);
    setProblem(issue);
    if (issue) return;
    setValue(next);
    void navigate({ to: ".", search: { q: next } });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <div className="bg-aurora">
        <header className="mx-auto flex w-full max-w-3xl items-center gap-2.5 px-5 py-5">
          <img src="/favicon.svg" alt="" className="size-7" />
          <span className="text-lg font-bold tracking-tight">Lovable Domains</span>
        </header>

        <section className="mx-auto w-full max-w-3xl px-5 pt-14 pb-20 text-center sm:pt-24">
          <h1 className="text-4xl font-bold tracking-tighter text-balance sm:text-6xl">
            Is your name still free?
          </h1>
          <p className="mx-auto mt-4 max-w-md text-lg text-foreground/75">
            Check any <strong className="font-semibold">{SUFFIX}</strong> address before you try to
            use it.
          </p>

          <form onSubmit={submit} noValidate className="mt-10">
            <div className="flex items-center gap-2 rounded-4xl border border-border bg-card p-2 pl-5 shadow-prompt focus-within:ring-3 focus-within:ring-ring/40">
              <label htmlFor="name" className="sr-only">
                Name to check
              </label>
              <input
                id="name"
                value={value}
                onChange={(event) => {
                  setValue(event.target.value);
                  setProblem(null);
                }}
                placeholder="yourname"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                aria-invalid={shownProblem !== null}
                aria-describedby="name-problem"
                className="min-w-0 flex-1 bg-transparent py-3 text-xl font-medium outline-hidden placeholder:text-muted-foreground/60"
              />
              <span className="hidden text-xl text-muted-foreground sm:block">{SUFFIX}</span>
              <button
                type="submit"
                aria-label="Check name"
                className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 focus-visible:ring-3 focus-visible:ring-ring"
              >
                <ArrowUp className="size-5" />
              </button>
            </div>
            <p id="name-problem" role="alert" className="mt-3 min-h-5 text-sm font-medium">
              {shownProblem}
            </p>
          </form>
        </section>
      </div>

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
        {name && !queryProblem ? (
          <>
            <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Your name</h2>
            <ul className="rounded-2xl border border-border bg-card">
              <NameResult key={name} name={name} featured />
            </ul>

            <h2 className="mt-10 mb-3 text-sm font-semibold text-muted-foreground">
              Similar names
            </h2>
            <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
              {suggestNames(name).map((candidate) => (
                <NameResult key={candidate} name={candidate} />
              ))}
            </ul>
          </>
        ) : (
          <dl className="grid gap-4 sm:grid-cols-3">
            {LEGEND.map((status) => (
              <div key={status} className="rounded-2xl border border-border bg-card p-5">
                <dt>
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-semibold",
                      STATUS_INFO[status].tone,
                    )}
                  >
                    {STATUS_INFO[status].label}
                  </span>
                </dt>
                <dd className="mt-3 text-sm text-muted-foreground">{STATUS_INFO[status].detail}</dd>
              </div>
            ))}
          </dl>
        )}
      </main>

      <footer className="mx-auto w-full max-w-3xl px-5 py-8 text-sm text-muted-foreground">
        <p>
          Found a free one? Set it in your project under{" "}
          <strong className="font-semibold text-foreground">Project settings → URL subdomain</strong>
          . Lovable has the final say.
        </p>
        <p className="mt-2">A community tool, not an official Lovable service.</p>
      </footer>
    </div>
  );
}
