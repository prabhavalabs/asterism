import { useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight01Icon,
  ChartUpIcon,
  CpuIcon,
  CubeIcon,
  Folder01Icon,
  GridViewIcon,
  LeftToRightListBulletIcon,
  RamMemoryIcon,
  SearchRemoveIcon,
} from "@hugeicons/core-free-icons";
import { Icon, type IconData } from "@/components/ui/icon";
import { HealthStatus, WorkloadRole, type Project } from "@/gen/asterism/v1/asterism_pb";
import { inventoryClient } from "@/lib/rpc";
import {
  ChipScroller,
  CategoryBadge,
  DataTableFrame,
  SortHeader,
  dataTableClasses,
  EmptyState,
  ErrorState,
  LoadingState,
  MeterBar,
  Page,
  PageHeader,
  PagedSearchInput,
  PaginatedScrollArea,
  SectionCard,
  SegmentedControl,
  SortSelect,
  StatCard,
  StatusPill,
  TONE_DOT_CLASSES,
  Toolbar,
  ToolbarSpacer,
  ProjectIcon,
  categoryLabel,
  healthStyle,
  type SortOption,
} from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { WorkloadInspectorSheet } from "@/components/topology/WorkloadInspectorSheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { IsometricBlockSvg } from "@/components/topology/IsometricBlockSvg";
import { ROLE_FAMILY_LABEL, projectRoleCounts } from "@/components/topology/layout";
import { usePagedSearch, usePager } from "@/hooks/use-paged-search";
import { formatBytes, formatPct, roleLabel } from "@/lib/format";
import { PROJECTS_LIST, type ProjectsView } from "@/lib/routeSearch";
import { cn } from "@/lib/utils";

type RankTone = "chart-1" | "chart-2" | "chart-3" | "chart-4" | "chart-5";
const RANK_TONES: readonly RankTone[] = ["chart-1", "chart-3", "chart-5", "chart-4", "chart-2"];
const RANK_DOT: Record<RankTone, string> = {
  "chart-1": "bg-chart-1",
  "chart-2": "bg-chart-2",
  "chart-3": "bg-chart-3",
  "chart-4": "bg-chart-4",
  "chart-5": "bg-chart-5",
};
const RANKED = 8;
/** Role blocks shown on a card before the rest collapse into `+N` (one line at every width). */
const CARD_WORKLOADS = 8;

const PROJECT_SORTS: readonly SortOption[] = [
  { value: "memory desc", label: "Memory, highest" },
  { value: "cpu desc", label: "CPU, highest" },
  { value: "name", label: "Name" },
  { value: "health", label: "Health, worst first" },
  { value: "workloads desc", label: "Most services" },
];

const CATEGORY_ORDER = ["production", "staging", "infra"];

function categoryRank(category: string): number {
  const index = CATEGORY_ORDER.indexOf(category);
  return index === -1 ? CATEGORY_ORDER.length : index;
}

export function ProjectsPage() {
  const [selectedWorkloadId, setSelectedWorkloadId] = useState<string | null>(null);

  // Totals and the memory ranking cover every project (GetOverview carries
  // the whole set); the cards below are server pages of ListProjects.
  const overviewQuery = useQuery({
    queryKey: ["overview"],
    queryFn: () => inventoryClient.getOverview({}),
    refetchInterval: 15_000,
  });
  const allProjects = useMemo(() => overviewQuery.data?.projects ?? [], [overviewQuery.data?.projects]);

  const ranked = useMemo(
    () => [...allProjects].sort((a, b) => Number(b.memUsedBytes) - Number(a.memUsedBytes)).slice(0, RANKED),
    [allProjects],
  );
  const maxMem = Math.max(...ranked.map((p) => Number(p.memUsedBytes)), 1);
  const rankedTotal = ranked.reduce((acc, p) => acc + Number(p.memUsedBytes), 0);

  const workloads = allProjects.flatMap((p) => p.workloads);
  const totalMem = allProjects.reduce((acc, p) => acc + Number(p.memUsedBytes), 0);
  const totalShare = allProjects.reduce((acc, p) => acc + p.memSharePct, 0);
  const totalCpu = allProjects.reduce((acc, p) => acc + p.cpuUtil, 0);
  const healthy = allProjects.filter((p) => p.status === HealthStatus.HEALTHY).length;
  const apps = workloads.filter((w) => w.role === WorkloadRole.APP || w.role === WorkloadRole.WORKER).length;
  const dataStores = workloads.filter(
    (w) => w.role === WorkloadRole.DATABASE || w.role === WorkloadRole.CACHE || w.role === WorkloadRole.QUEUE,
  ).length;

  return (
    <Page>
      <PageHeader
        title="Projects"
        description="Every Compose stack and unit group, ranked by resident memory."
      />

      {overviewQuery.isError && !overviewQuery.data ? (
        <Card>
          <ErrorState
            title="Couldn't load projects"
            error={overviewQuery.error}
            onRetry={() => void overviewQuery.refetch()}
            retrying={overviewQuery.isFetching}
          />
        </Card>
      ) : !overviewQuery.data ? (
        <>
          <LoadingState variant="cards" label="Loading projects…" />
          <Card>
            <LoadingState variant="rows" count={6} />
          </Card>
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard
              label="Projects"
              icon={Folder01Icon}
              value={allProjects.length}
              mono={false}
              sub={`${healthy} of ${allProjects.length} healthy`}
            />
            <StatCard
              label="Workloads"
              icon={CubeIcon}
              value={workloads.length}
              mono={false}
              sub={`${apps} apps · ${dataStores} data stores`}
            />
            <StatCard
              label="Container memory"
              icon={RamMemoryIcon}
              value={formatBytes(totalMem)}
              sub={`${totalShare.toFixed(1)}% of VPS memory`}
            >
              <MeterBar size="lg" value={totalShare / 100} hatch label="Container memory share" />
            </StatCard>
            <StatCard
              label="Container CPU"
              icon={CpuIcon}
              value={formatPct(totalCpu)}
              sub={`across ${workloads.length} workloads`}
            >
              <MeterBar size="lg" value={totalCpu} label="Container CPU" />
            </StatCard>
          </div>

          <SectionCard
            title="Memory cost ranking"
            icon={ChartUpIcon}
            description="Live container memory summed per project"
            actions={
              <Badge variant="secondary" mono>
                Top {ranked.length} · {formatBytes(rankedTotal)}
              </Badge>
            }
          >
            <ol className="grid gap-x-10 gap-y-5 md:grid-cols-2">
              {ranked.map((proj, idx) => {
                const tone = RANK_TONES[idx % RANK_TONES.length];
                return (
                  <li key={proj.id} className="flex min-w-0 flex-col gap-2">
                    <div className="flex min-w-0 items-baseline justify-between gap-3">
                      <Link
                        to="/projects/$projectId"
                        params={{ projectId: proj.name }}
                        className="inline-flex min-w-0 items-center gap-2 rounded-sm text-body font-medium text-foreground outline-none hover:underline focus-visible:ring-1 focus-visible:ring-ring"
                      >
                        <ProjectIcon icon={proj.icon} name={proj.name} size={20} />
                        <span className="truncate">{proj.name}</span>
                        <span aria-hidden="true" className={cn("size-2 shrink-0", RANK_DOT[tone])} />
                      </Link>
                      <span className="shrink-0 font-mono text-small text-muted-foreground tabular-nums">
                        <span className="text-mono font-semibold text-foreground">{formatBytes(proj.memUsedBytes)}</span>
                        {" · "}
                        {proj.memSharePct.toFixed(1)}% of VPS
                      </span>
                    </div>
                    <MeterBar
                      size="lg"
                      tone={tone}
                      hatch
                      value={Number(proj.memUsedBytes) / maxMem}
                      label={`${proj.name} memory`}
                      valueText={`${formatBytes(proj.memUsedBytes)}, ${proj.memSharePct.toFixed(1)}% of VPS`}
                    />
                  </li>
                );
              })}
            </ol>
          </SectionCard>

          <ProjectCards onSelectWorkload={setSelectedWorkloadId} />
        </>
      )}

      <WorkloadInspectorSheet workloadId={selectedWorkloadId} onClose={() => setSelectedWorkloadId(null)} />
    </Page>
  );
}

/**
 * Projects: category chips, sort, search and layout in the URL, one server
 * page of ListProjects shown as cards (overview) or as a table (dense).
 */
function ProjectCards({ onSelectWorkload }: { onSelectWorkload: (id: string) => void }) {
  const paged = usePagedSearch(PROJECTS_LIST);
  const category = paged.filters.category;
  const view = paged.filters.view as ProjectsView;
  // The layout is not part of the result set: keep it out of the cache key.
  const query = useQuery({
    queryKey: ["projects", "page", { page: paged.page, pageSize: paged.pageSize, query: paged.query, order: paged.order, category }],
    queryFn: () => inventoryClient.listProjects({ ...paged.request, category: category === "all" ? "" : category }),
    placeholderData: keepPreviousData,
    refetchInterval: 15_000,
  });
  const projects = query.data?.projects ?? [];
  const pager = usePager(paged, query.data?.pageInfo, "projects");
  const sort = { order: paged.order, onOrderChange: paged.setOrder };

  // Facet counts: per category after the search, ignoring the category chip.
  const categoryOptions = useMemo(() => {
    const facets = query.data?.categoryCounts ?? [];
    const counts = new Map(facets.map((f) => [f.value, f.count]));
    if (category !== "all" && !counts.has(category)) counts.set(category, 0);
    const cats = [...counts.keys()].sort((a, b) => categoryRank(a) - categoryRank(b) || a.localeCompare(b));
    const all = facets.reduce((acc, f) => acc + f.count, 0);
    return [
      { value: "all", label: "All", count: all },
      ...cats.map((c) => ({ value: c, label: categoryLabel(c), count: counts.get(c) ?? 0 })),
    ];
  }, [query.data?.categoryCounts, category]);
  const filtered = paged.query !== "" || category !== "all";

  const empty = (
    <EmptyState
      size="compact"
      icon={SearchRemoveIcon}
      title={filtered ? "No projects match" : "No projects yet"}
      description={
        paged.query ? `Nothing matches "${paged.query}" in this category.` : filtered ? "No projects in this category." : undefined
      }
      action={
        filtered ? (
          <Button variant="outline" onClick={paged.reset}>
            Clear filters
          </Button>
        ) : undefined
      }
    />
  );

  return (
    <>
      <Toolbar>
        <ChipScroller>
          <SegmentedControl
            aria-label="Category"
            className="max-w-none"
            value={category}
            onValueChange={(value) => paged.setFilter("category", value)}
            options={categoryOptions}
          />
        </ChipScroller>
        <ToolbarSpacer />
        <SegmentedControl
          aria-label="Layout"
          value={view}
          // Switching layout shows the same page of results.
          onValueChange={(value) => paged.update({ filters: { view: value }, page: paged.page })}
          options={[
            { value: "grid", label: <ViewLabel icon={GridViewIcon} text="Grid" /> },
            { value: "list", label: <ViewLabel icon={LeftToRightListBulletIcon} text="List" /> },
          ]}
        />
        <SortSelect value={paged.order} onValueChange={paged.setOrder} options={PROJECT_SORTS} className={cn(view === "list" && "md:hidden")} />
        <PagedSearchInput
          value={paged.query}
          onCommit={paged.setQuery}
          placeholder="Search projects"
          aria-label="Search projects"
        />
      </Toolbar>

      <SectionCard
        title="All projects"
        icon={Folder01Icon}
        description={query.data ? <span className="tabular-nums">{pager.totalSize} projects match</span> : undefined}
        flush
      >
        {view === "list" ? (
          <DataTableFrame
            status={query}
            isEmpty={projects.length === 0}
            empty={empty}
            minWidthClassName="min-w-[960px]"
            aria-label="Projects"
            pagination={pager}
          >
            <thead className={dataTableClasses.thead}>
              <tr>
                <SortHeader label="Project" field="name" {...sort} className="pl-4" />
                <SortHeader label="Category" field="category" {...sort} className="w-28" />
                <SortHeader label="Health" field="health" {...sort} className="w-32" />
                <th scope="col" className={cn(dataTableClasses.th, "w-40")}>Services</th>
                <SortHeader label="Memory" field="memory" {...sort} defaultDesc className="w-48" />
                <SortHeader label="CPU" field="cpu" {...sort} defaultDesc className="w-20" align="right" />
                <th scope="col" className={cn(dataTableClasses.th, "w-36 pr-4")}>
                  <span className="sr-only">Open</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {projects.map((proj) => (
                <ProjectTableRow key={proj.id} project={proj} onSelectWorkload={onSelectWorkload} />
              ))}
            </tbody>
          </DataTableFrame>
        ) : (
          <PaginatedScrollArea
            status={query}
            isEmpty={projects.length === 0}
            orientation="vertical"
            aria-label="Projects"
            pagination={pager}
            empty={empty}
          >
            <div className="grid gap-3 p-3 lg:grid-cols-2">
              {projects.map((proj) => (
                <ProjectCard key={proj.id} project={proj} onSelectWorkload={onSelectWorkload} />
              ))}
            </div>
          </PaginatedScrollArea>
        )}
      </SectionCard>
    </>
  );
}

function ViewLabel({ icon, text }: { icon: IconData; text: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon icon={icon} className="size-3.5" />
      {text}
    </span>
  );
}

/** "3 apps · 1 db" from the workloads' role families. */
function roleSummary(project: Project): string {
  return projectRoleCounts(project)
    .map(({ family, count }) => `${count} ${count === 1 ? ROLE_FAMILY_LABEL[family].one : ROLE_FAMILY_LABEL[family].many}`)
    .join(" · ");
}

/**
 * The project's workloads as a row of role blocks, each opening the
 * inspector. One line whatever the count (overflow becomes `+N`), so every
 * card has the same shape and paired cards end level.
 */
function WorkloadStrip({ project, max, onSelectWorkload }: { project: Project; max: number; onSelectWorkload: (id: string) => void }) {
  const shown = project.workloads.slice(0, max);
  const more = project.workloads.length - shown.length;
  if (shown.length === 0) return <span className="text-small text-text-4">No services</span>;
  return (
    <span className="flex min-w-0 items-center gap-0.5">
      {shown.map((w) => (
        <Tooltip key={w.id}>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={() => onSelectWorkload(w.id)}
              aria-label={`Inspect ${w.name}`}
              className="relative shrink-0 rounded-sm outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-1 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <IsometricBlockSvg role={w.role} replicas={w.replicas} size={28} />
              {w.health !== HealthStatus.HEALTHY && (
                <span
                  aria-hidden="true"
                  className={cn("absolute top-0 right-0 size-2 rounded-full ring-2 ring-card", TONE_DOT_CLASSES[healthStyle(w.health).tone])}
                />
              )}
            </button>
          </TooltipTrigger>
          <TooltipContent>
            <span className="font-medium">{w.name}</span>
            <span className="text-muted-foreground">
              {" · "}
              {roleLabel(w.role)} · {formatBytes(w.memUsedBytes)}
            </span>
          </TooltipContent>
        </Tooltip>
      ))}
      {more > 0 && <span className="pl-1 text-small text-muted-foreground tabular-nums">+{more}</span>}
    </span>
  );
}

function ProjectTableRow({ project: p, onSelectWorkload }: { project: Project; onSelectWorkload: (id: string) => void }) {
  const td = dataTableClasses.td;
  const services = p.workloads.length;
  return (
    <tr className={dataTableClasses.tr}>
      <td className={cn(td, "h-13 max-w-0 pl-4")}>
        <span className="flex min-w-0 items-center gap-2.5">
          <ProjectIcon icon={p.icon} name={p.name} size={24} />
          <span className="flex min-w-0 flex-col leading-tight">
            <Link
              to="/projects/$projectId"
              params={{ projectId: p.name }}
              className="truncate font-medium text-foreground outline-none hover:underline focus-visible:ring-1 focus-visible:ring-ring"
            >
              {p.name}
            </Link>
            <span className="truncate font-mono text-small text-muted-foreground" title={p.workingDir || p.id}>
              {p.workingDir || p.id}
            </span>
          </span>
        </span>
      </td>
      <td className={td}>
        <CategoryBadge category={p.category} />
      </td>
      <td className={td}>
        <StatusPill health={p.status}>
          {healthStyle(p.status).label} {p.healthScore}%
        </StatusPill>
      </td>
      <td className={td}>
        <span className="flex min-w-0 items-center gap-2">
          <WorkloadStrip project={p} max={4} onSelectWorkload={onSelectWorkload} />
          <span className="sr-only">{roleSummary(p) || `${services} services`}</span>
        </span>
      </td>
      <td className={td}>
        <span className="flex items-center gap-3" title={`${p.memSharePct.toFixed(1)}% of VPS memory`}>
          <span className="flex w-16 shrink-0 flex-col font-mono leading-tight tabular-nums">
            <span className="text-mono text-foreground">{formatBytes(p.memUsedBytes)}</span>
            <span className="text-small text-muted-foreground">{p.memSharePct.toFixed(1)}%</span>
          </span>
          <MeterBar
            value={p.memSharePct / 100}
            hatch
            className="min-w-0 flex-1"
            label={`${p.name} memory share`}
            valueText={`${formatBytes(p.memUsedBytes)}, ${p.memSharePct.toFixed(1)}% of VPS`}
          />
        </span>
      </td>
      <td className={cn(td, "text-right font-mono text-mono text-foreground tabular-nums")}>{formatPct(p.cpuUtil)}</td>
      <td className={cn(td, "pr-4 text-right")}>
        <Button variant="ghost" size="sm" asChild>
          <Link to="/projects/$projectId" params={{ projectId: p.name }}>
            Architecture
            <Icon icon={ArrowUpRight01Icon} />
          </Link>
        </Button>
      </td>
    </tr>
  );
}

function ProjectCard({ project, onSelectWorkload }: { project: Project; onSelectWorkload: (id: string) => void }) {
  const services = project.workloads.length;
  const roles = roleSummary(project);

  return (
    <SectionCard
      title={
        <span className="flex min-w-0 items-center gap-2.5">
          <ProjectIcon icon={project.icon} name={project.name} size={24} />
          <Link
            to="/projects/$projectId"
            params={{ projectId: project.name }}
            className="truncate rounded-sm outline-none hover:underline focus-visible:ring-1 focus-visible:ring-ring"
          >
            {project.name}
          </Link>
        </span>
      }
      description={<span className="font-mono text-mono">{project.workingDir || project.id}</span>}
      actions={
        <>
          <CategoryBadge category={project.category} className="hidden sm:inline-flex" />
          <StatusPill health={project.status}>
            {healthStyle(project.status).label} {project.healthScore}%
          </StatusPill>
        </>
      }
      flush
      footer={
        <div className="flex w-full items-center justify-between gap-3">
          <span className="truncate tabular-nums">
            {services} {services === 1 ? "service" : "services"}
            {roles && <span className="text-text-4"> · {roles}</span>}
          </span>
          <Button variant="outline" size="sm" asChild>
            <Link to="/projects/$projectId" params={{ projectId: project.name }}>
              Architecture
              <Icon icon={ArrowUpRight01Icon} />
            </Link>
          </Button>
        </div>
      }
    >
      <div className="grid grid-cols-2 gap-3 p-4">
        <div className="flex min-w-0 flex-col gap-1 rounded-tile bg-surface-subtle p-4 ring-1 ring-inset ring-border">
          <span className="text-small text-muted-foreground">Memory</span>
          <span className="flex min-w-0 items-baseline gap-2 font-mono tabular-nums">
            <span className="truncate font-heading text-heading tracking-[-0.02em] text-foreground tabular-nums sm:text-title">{formatBytes(project.memUsedBytes)}</span>
            <span className="shrink-0 text-small text-muted-foreground">{project.memSharePct.toFixed(1)}%</span>
          </span>
        </div>
        <div className="flex min-w-0 flex-col gap-1 rounded-tile bg-surface-subtle p-4 ring-1 ring-inset ring-border">
          <span className="text-small text-muted-foreground">CPU</span>
          <span className="flex min-w-0 items-baseline gap-2 font-mono tabular-nums">
            <span className="truncate font-heading text-heading tracking-[-0.02em] text-foreground tabular-nums sm:text-title">{formatPct(project.cpuUtil)}</span>
            <span className="shrink-0 text-small text-muted-foreground">
              {services} svc
            </span>
          </span>
        </div>
      </div>
      <div className="flex min-h-13 items-center gap-3 border-t border-divider px-4 py-2.5">
        <span className="shrink-0 text-small text-muted-foreground">Services</span>
        <WorkloadStrip project={project} max={CARD_WORKLOADS} onSelectWorkload={onSelectWorkload} />
      </div>
    </SectionCard>
  );
}
