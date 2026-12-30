import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, Copy, RotateCw } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { SUFFIX, type Status } from "@/lib/subdomain";
import { checkSubdomain } from "@/lib/subdomain.functions";
import { cn } from "@/lib/utils";

export const STATUS_INFO: Record<Status, { label: string; detail: string; tone: string }> = {
  available: {
    label: "Available",
    detail: "No project is using this name.",
    tone: "bg-available text-available-foreground",
  },
  live: {
    label: "Taken",
    detail: "Someone's site is already here.",
    tone: "bg-taken text-taken-foreground",
  },
  claimed: {
    label: "Taken",
    detail: "Held by a project with nothing published.",
    tone: "bg-taken text-taken-foreground",
  },
  blocked: {
    label: "Blocked",
    detail: "Lovable doesn't allow this name.",
    tone: "bg-blocked text-blocked-foreground",
  },
  unknown: {
    label: "Couldn't check",
    detail: "No clear answer. Try again.",
    tone: "bg-unsure text-unsure-foreground",
  },
};

export function NameResult({ name, featured = false }: { name: string; featured?: boolean }) {
  const check = useServerFn(checkSubdomain);
  const { data, isPending, isFetching, refetch } = useQuery({
    queryKey: ["subdomain", name],
    queryFn: () => check({ data: { name } }),
    staleTime: 30_000,
    retry: 1,
  });
  const status: Status | null = isPending || isFetching ? null : (data?.status ?? "unknown");
  const info = status ? STATUS_INFO[status] : null;
  const address = `${name}${SUFFIX}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(name);
      toast.success(`Copied "${name}"`);
    } catch {
      toast.error("Couldn't copy. Select the name and copy it yourself.");
    }
  };

  return (
    <li
      data-testid={`result-${name}`}
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_auto_7.5rem]",
        featured && "py-7 sm:px-7",
      )}
    >
      <div className="min-w-0">
        <p
          className={cn(
            "font-semibold tracking-tight break-all",
            featured ? "text-2xl sm:text-3xl" : "text-base",
          )}
        >
          {name}
          <span className="text-muted-foreground">{SUFFIX}</span>
        </p>
        <p className="mt-0.5 text-sm text-muted-foreground">{info?.detail ?? "Checking…"}</p>
      </div>

      <span
        role="status"
        className={cn(
          "justify-self-end rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap",
          info?.tone ?? "animate-pulse bg-muted text-muted-foreground",
        )}
      >
        {info?.label ?? "Checking"}
      </span>

      <div className="col-span-2 flex justify-end empty:hidden sm:col-span-1 sm:empty:flex">
        {status === "available" && (
          <Button size="sm" onClick={copy} aria-label={`Copy ${name}`}>
            <Copy /> Copy
          </Button>
        )}
        {status === "live" && (
          <Button size="sm" variant="outline" asChild>
            <a href={`https://${address}`} target="_blank" rel="noreferrer noopener">
              Visit <ArrowUpRight />
            </a>
          </Button>
        )}
        {status === "unknown" && (
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            <RotateCw /> Retry
          </Button>
        )}
      </div>
    </li>
  );
}
