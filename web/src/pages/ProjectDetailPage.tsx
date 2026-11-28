import { useMemo, useRef, useState, type CSSProperties } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useNavigate, useParams, useSearch } from "@tanstack/react-router";
import {
  CpuIcon,
  CubeIcon,
  FolderRemoveIcon,
  Globe02Icon,
  ImageAdd01Icon,
  RamMemoryIcon,
  Route01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui/icon";
import { WorkloadRole, type Graph, type IngressRoute, type Workload } from "@/gen/asterism/v1/asterism_pb";
import { inventoryClient, topologyClient } from "@/lib/rpc";
import {
  CategoryBadge,
  ChipScroller,
  CountChip,
  DataTableFrame,
  DomainChip,
  EmptyState,
  ErrorState,
  LoadingState,
  MeterBar,
  Page,
  PageHeader,
  PagedSearchInput,
  PaginatedScrollArea,
  SectionCard,
  SortSelect,
  StatCard,
  ProjectIcon,
  ProxyKindLabel,
  StatusPill,
  Toolbar,
  ToolbarSpacer,
  dataTableClasses,
  healthStyle,
  type DataFrameStatus,
  type SortOption,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PortalCanvas, type PortalViewMode } from "@/components/topology/PortalCanvas";
import { WorkloadInspectorSheet } from "@/components/topology/WorkloadInspectorSheet";
import { ProjectIconSheet } from "@/components/projects/ProjectIconSheet";
import { WorkloadRow } from "@/components/portal/WorkloadRow";
import { useFillViewportHeight } from "@/hooks/use-fill-viewport";
import { usePagedSearch, usePager } from "@/hooks/use-paged-search";
import { formatBytes, formatPct, roleLabel } from "@/lib/format";
import { PROJECT_SERVICES_LIST, PROJECT_VIEWS, PROJECT_VIEW_LABELS, type ProjectDetailSearch, type ProjectView } from "@/lib/routeSearch";
import { cn } from "@/lib/utils";

const BACK = { to: "/projects", label: "Projects" } as const;
const noop = () => {};

export function ProjectDetailPage() {
  const { projectId } = useParams({ from: "/projects/$projectId" });
  const search = useSearch({ from: "/projects/$projectId" }) as ProjectDetailSearch;
  const navigate = useNavigate();
  const view: ProjectView = search.view ?? "architecture";
  const setView = (next: string) => {
    if (!isProjectView(next) || next === view) return;
    void navigate({
      to: ".",
      search: (prev: ProjectDetailSearch) => ({ ...prev, view: next === "architecture" ? undefined : next }),
      replace: true,
    });
  };
  const [viewMode, setViewMode] = useState<PortalViewMode>("isometric");
  const [selectedWorkloadId, setSelectedWorkloadId] = useState<string | null>(null);
  const [iconSheetOpen, setIconSheetOpen] = useState(false);

  // Shared with the shell; tells whether this caller may edit project settings.
  const overviewQuery = useQuery({
    queryKey: ["overview"],
    queryFn: () => inventoryClient.getOverview({}),
    refetchInterval: 15_000,
  });
  const canEditIcon = overviewQuery.data?.capabilities?.canEditProjects === true;

  const projectQuery = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => inventoryClient.getProject({ id: projectId }),
    refetchInterval: 15_000,
  });

  const graphQuery = useQuery({
    queryKey: ["graph", "all"],
    queryFn: () => topologyClient.getGraph({ category: "" }),
    refetchInterval: 15_000,
  });

  const project = projectQuery.data?.project;
  const graph = graphQuery.data?.graph;

  const projectRoutes = useMemo(() => {
    if (!project) return [];
    const ids = new Set(project.workloads.map((w) => w.id));
    return (graph?.ingressRoutes ?? [])
      .filter((r) => r.upstreams.some((u) => ids.has(u.workloadId)))
      .sort(
        (a, b) =>
          (a.hostnames[0] ?? a.id).localeCompare(b.hostnames[0] ?? b.id) || (a.pathPrefix || "/").localeCompare(b.pathPrefix || "/"),
      );
  }, [graph, project]);

  const roleSummary = useMemo(() => {
    if (!project) return "";
    const counts = new Map<WorkloadRole, number>();
    for (const w of project.workloads) counts.set(w.role, (counts.get(w.role) ?? 0) + 1);
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([role, n]) => `${n} ${roleLabel(role).toLowerCase()}`)
      .join(" · ");
  }, [project]);

  if (!project) {
    return (
      <Page>
        <PageHeader back={BACK} title={projectId} />
        <Card>
          {projectQuery.isLoading ? (
            <LoadingState label="Loading project architecture…" />
          ) : projectQuery.isError ? (
            <ErrorState
              title="Couldn't load this project"
              error={projectQuery.error}
              onRetry={() => void projectQuery.refetch()}
              retrying={projectQuery.isFetching}
            />
          ) : (
            <EmptyState
              icon={FolderRemoveIcon}
              title="Project not found"
              description={`No project called "${projectId}" is running on this host.`}
            />
          )}
        </Card>
      </Page>
    );
  }

  const domainCount = new Set(projectRoutes.flatMap((r) => r.hostnames)).size;

  // Full width: the architecture map is the page's main content and its
  // columns need the room (BLUEPRINT §11.1).
  return (
    <Page width="full">
      <PageHeader
        back={BACK}
        title={
          <span className="flex min-w-0 items-center gap-3">
            <ProjectIcon icon={project.icon} name={project.name} size={32} />
            <span className="min-w-0 break-words">{project.name}</span>
          </span>
        }
        meta={
          <>
            <CategoryBadge category={project.category} />
            <StatusPill health={project.status}>
              {healthStyle(project.status).label} {project.healthScore}%
            </StatusPill>
          </>
        }
        description={project.workingDir ? <span className="font-mono text-mono">{project.workingDir}</span> : undefined}
        actions={
          canEditIcon ? (
            <Button variant="outline" onClick={() => setIconSheetOpen(true)}>
              <Icon icon={ImageAdd01Icon} data-icon="inline-start" />
              Change icon
            </Button>
          ) : undefined
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Memory cost"
          icon={RamMemoryIcon}
          value={formatBytes(project.memUsedBytes)}
          sub={`${project.memSharePct.toFixed(1)}% of VPS memory`}
        >
          <MeterBar size="lg" hatch value={project.memSharePct / 100} label="Share of VPS memory" />
        </StatCard>
        <StatCard label="CPU" icon={CpuIcon} value={formatPct(project.cpuUtil)} sub="of host CPU">
          <MeterBar size="lg" value={project.cpuUtil} label="CPU" />
        </StatCard>
        <StatCard label="Services" icon={CubeIcon} value={project.workloads.length} mono={false} sub={roleSummary || "—"} />
        <StatCard
          label="Public domains"
          icon={Globe02Icon}
          value={domainCount}
          mono={false}
          sub={`${projectRoutes.length} ingress ${projectRoutes.length === 1 ? "route" : "routes"}`}
        />
      </div>

      {/* One full-width view at a time: the architecture map gets the whole
          window, and the services and routes lists never sit beside each
          other, so neither ends in a band of empty space. */}
      <Tabs value={view} onValueChange={setView} className="gap-3">
        <ChipScroller>
          <TabsList variant="line" className="w-max" aria-label="Project views">
            {PROJECT_VIEWS.map((v) => (
              <TabsTrigger key={v} value={v}>
                {PROJECT_VIEW_LABELS[v]}
                {v === "services" && <CountChip>{project.workloads.length}</CountChip>}
                {v === "routing" && graph && <CountChip>{projectRoutes.length}</CountChip>}
              </TabsTrigger>
            ))}
          </TabsList>
        </ChipScroller>

        <TabsContent value="architecture">
          <ArchitectureView
            project={project.id}
            graph={graph}
            graphStatus={graphQuery}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            selectedWorkloadId={selectedWorkloadId}
            onSelectWorkload={setSelectedWorkloadId}
          />
        </TabsContent>

        <TabsContent value="services">
          <ServicesCard projectId={project.id} total={project.workloads.length} onSelect={setSelectedWorkloadId} />
        </TabsContent>

        <TabsContent value="routing">
          <RoutingCard
            routes={projectRoutes}
            domainCount={domainCount}
            workloads={project.workloads}
            status={graphQuery}
            onSelectWorkload={setSelectedWorkloadId}
          />
        </TabsContent>
      </Tabs>

      <WorkloadInspectorSheet workloadId={selectedWorkloadId} onClose={() => setSelectedWorkloadId(null)} />
      {canEditIcon && <ProjectIconSheet project={project} open={iconSheetOpen} onOpenChange={setIconSheetOpen} />}
    </Page>
  );
}

function isProjectView(value: string): value is ProjectView {
  return (PROJECT_VIEWS as readonly string[]).includes(value);
}

interface QueryStatus {
  isError: boolean;
  isFetching: boolean;
  error: unknown;
  refetch: () => unknown;
}

interface ArchitectureViewProps {
  project: string;
  graph: Graph | undefined;
  graphStatus: QueryStatus;
  viewMode: PortalViewMode;
  onViewModeChange: (mode: PortalViewMode) => void;
  selectedWorkloadId: string | null;
  onSelectWorkload: (id: string | null) => void;
}

/**
 * The project's component map, as tall as the room left in the window under
 * the header and tabs (never under 560px), so the whole diagram is in view
 * without scrolling and fits at a readable zoom.
 */
function ArchitectureView({ project, graph, graphStatus, viewMode, onViewModeChange, selectedWorkloadId, onSelectWorkload }: ArchitectureViewProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const height = useFillViewportHeight(frameRef, { min: 560, bottomGap: 24 });
  const style = { "--canvas-h": `${height}px` } as CSSProperties;

  return (
    <div ref={frameRef} style={style}>
      {graph ? (
        <PortalCanvas
          graph={graph}
          allProjects={graph.projects}
          focusedProjectId={project}
          onFocusProject={noop}
          viewMode={viewMode}
          onViewModeChange={onViewModeChange}
          category="all"
          selectedWorkloadId={selectedWorkloadId ?? undefined}
          onSelectWorkload={onSelectWorkload}
          lockToProject
          // One project's map is small: fit all of it, down to 60% zoom,
          // rather than clipping the shared services on the right.
          fitMinZoom={0.6}
          heightClassName="h-(--canvas-h)"
        />
      ) : (
        <Card className="h-(--canvas-h) min-h-[560px] justify-center">
          {graphStatus.isError ? (
            <ErrorState
              title="Couldn't load the topology"
              error={graphStatus.error}
              onRetry={() => void graphStatus.refetch()}
              retrying={graphStatus.isFetching}
            />
          ) : (
            <LoadingState label="Mapping services and connections…" />
          )}
        </Card>
      )}
    </div>
  );
}

const th = dataTableClasses.th;
const td = dataTableClasses.td;

interface RoutingCardProps {
  routes: readonly IngressRoute[];
  domainCount: number;
  workloads: readonly Workload[];
  status: DataFrameStatus;
  onSelectWorkload: (id: string) => void;
}

/**
 * Every public route into the project as one full-width table row: domain
 * and path, the service and address it reaches, the proxy, listen port,
 * balancing strategy and upstream health.
 */
function RoutingCard({ routes, domainCount, workloads, status, onSelectWorkload }: RoutingCardProps) {
  const byId = useMemo(() => new Map(workloads.map((w) => [w.id, w])), [workloads]);
  return (
    <SectionCard
      title="Domains and routing"
      icon={Route01Icon}
      description={
        <span className="tabular-nums">
          {domainCount} {domainCount === 1 ? "hostname" : "hostnames"} · {routes.length} {routes.length === 1 ? "route" : "routes"} proxied into this project
        </span>
      }
      flush
    >
      <DataTableFrame
        status={status}
        isEmpty={routes.length === 0}
        empty={
          <EmptyState
            size="compact"
            icon={Globe02Icon}
            title="No public routes"
            description="No reverse proxy forwards traffic to this project."
          />
        }
        minWidthClassName="min-w-[960px]"
        tableClassName="whitespace-nowrap"
        aria-label="Domains and routing"
      >
        <thead className={dataTableClasses.thead}>
          <tr>
            <th scope="col" className={cn(th, "pl-4")}>Domain</th>
            <th scope="col" className={cn(th, "w-[22%]")}>Service</th>
            <th scope="col" className={cn(th, "w-44")}>Upstream</th>
            <th scope="col" className={cn(th, "w-28")}>Proxy</th>
            <th scope="col" className={cn(th, "w-20")}>Listen</th>
            <th scope="col" className={cn(th, "w-24")}>Strategy</th>
            <th scope="col" className={cn(th, "w-24 pr-4 text-right")}>Health</th>
          </tr>
        </thead>
        <tbody>
          {routes.map((r) => (
            <RouteRow key={r.id} route={r} byId={byId} onSelectWorkload={onSelectWorkload} />
          ))}
        </tbody>
      </DataTableFrame>
    </SectionCard>
  );
}

function RouteRow({
  route: r,
  byId,
  onSelectWorkload,
}: {
  route: IngressRoute;
  byId: ReadonlyMap<string, Workload>;
  onSelectWorkload: (id: string) => void;
}) {
  const [primary, ...aliases] = r.hostnames;
  const path = r.pathPrefix && r.pathPrefix !== "/" ? r.pathPrefix : "";
  const healthy = r.upstreams.filter((u) => u.healthy).length;
  const tone = r.upstreams.length === 0 ? "neutral" : healthy === r.upstreams.length ? "healthy" : healthy === 0 ? "critical" : "warning";
  return (
    <tr className={dataTableClasses.tr}>
      <td className={cn(td, "max-w-0 py-2 pl-4")}>
        <span className="flex min-w-0 items-center gap-2">
          <DomainChip domain={primary || r.id} tls={r.tls} className="max-w-[22rem]" />
          {path && (
            <span className="truncate font-mono text-mono text-muted-foreground" title={path}>
              {path}
            </span>
          )}
          {aliases.length > 0 && (
            <span className="shrink-0 text-small text-muted-foreground tabular-nums" title={aliases.join(", ")}>
              +{aliases.length} {aliases.length === 1 ? "alias" : "aliases"}
            </span>
          )}
        </span>
      </td>
      <td className={cn(td, "max-w-0 py-2")}>
        <span className="flex flex-col items-start gap-1">
          {r.upstreams.map((u, i) => {
            const w = byId.get(u.workloadId);
            return w ? (
              <button
                key={`${u.address}-${i}`}
                type="button"
                onClick={() => onSelectWorkload(w.id)}
                className="max-w-full truncate rounded-sm text-left text-foreground outline-none hover:underline focus-visible:ring-1 focus-visible:ring-ring"
                title={`Inspect ${w.name}`}
              >
                {w.name}
              </button>
            ) : (
              <span key={`${u.address}-${i}`} className="text-text-4">
                Outside this project
              </span>
            );
          })}
        </span>
      </td>
      <td className={cn(td, "max-w-0 py-2")}>
        <span className="flex flex-col gap-1">
          {r.upstreams.map((u, i) => (
            <span key={`${u.address}-${i}`} className="flex min-w-0 items-center gap-1.5">
              <span className="truncate font-mono text-mono text-text-2 tabular-nums" title={u.address}>
                {u.address}
              </span>
              {u.weight > 1 && (
                <Badge variant="secondary" mono>
                  w{u.weight}
                </Badge>
              )}
              {u.backup && <Badge variant="outline">Backup</Badge>}
            </span>
          ))}
        </span>
      </td>
      <td className={cn(td, "text-text-2")}>
        <ProxyKindLabel kind={r.proxyKind} />
      </td>
      <td className={cn(td, "font-mono text-mono text-text-2 tabular-nums")}>:{r.listenPort}</td>
      <td className={cn(td, "font-mono text-mono text-text-2")}>{r.strategy || "—"}</td>
      <td className={cn(td, "pr-4 text-right")}>
        <StatusPill tone={tone}>
          <span className="tabular-nums">
            {healthy}/{r.upstreams.length} up
          </span>
        </StatusPill>
      </td>
    </tr>
  );
}

const SERVICE_SORTS: readonly SortOption[] = [
  { value: "name", label: "Name" },
  { value: "role", label: "Role" },
  { value: "state", label: "State" },
  { value: "memory desc", label: "Memory, highest" },
  { value: "cpu desc", label: "CPU, highest" },
  { value: "restarts desc", label: "Restarts, most" },
];

/** The project's services, one server page of ListWorkloads at a time. */
function ServicesCard({ projectId, total, onSelect }: { projectId: string; total: number; onSelect: (id: string) => void }) {
  const paged = usePagedSearch(PROJECT_SERVICES_LIST);
  const query = useQuery({
    queryKey: paged.queryKey(["workloads", "page", projectId]),
    queryFn: () => inventoryClient.listWorkloads({ ...paged.request, projectId }),
    placeholderData: keepPreviousData,
    refetchInterval: 15_000,
  });
  const workloads = query.data?.workloads ?? [];
  const pager = usePager(paged, query.data?.pageInfo, "services");

  return (
    <SectionCard
      title="Services"
      icon={CubeIcon}
      description="Select a service for live charts, ports and redacted logs"
      flush
    >
      {total > PROJECT_SERVICES_LIST.defaultPageSize && (
        <Toolbar size="sm" className="border-b border-divider px-4 py-2">
          <PagedSearchInput
            size="sm"
            value={paged.query}
            onCommit={paged.setQuery}
            placeholder="Search services"
            aria-label="Search services"
            containerClassName="w-full sm:w-60"
          />
          <ToolbarSpacer />
          <SortSelect size="sm" value={paged.order} onValueChange={paged.setOrder} options={SERVICE_SORTS} />
        </Toolbar>
      )}
      <PaginatedScrollArea
        status={query}
        isEmpty={workloads.length === 0}
        orientation="vertical"
        aria-label="Services"
        pagination={total > PROJECT_SERVICES_LIST.defaultPageSize ? pager : undefined}
        empty={
          <EmptyState
            size="compact"
            icon={CubeIcon}
            title={paged.query ? "No services match" : "No services"}
            description={paged.query ? `Nothing matches "${paged.query}".` : undefined}
            action={
              paged.query ? (
                <Button variant="outline" onClick={paged.reset}>
                  Clear search
                </Button>
              ) : undefined
            }
          />
        }
      >
        <div className="divide-y divide-divider">
          {workloads.map((w) => (
            <WorkloadRow key={w.id} workload={w} onSelect={onSelect} showImage alwaysShowHealth />
          ))}
        </div>
      </PaginatedScrollArea>
    </SectionCard>
  );
}
