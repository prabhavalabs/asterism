import { ArrowDown01Icon, Copy01Icon, Globe02Icon, LinkSquare02Icon, SquareLock02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { usePublicUrls, type PublicUrl } from "./publicUrls";

/** URLs listed inline in a menu; the rest go into a "more" submenu. */
const INLINE_URLS = 4;

function copyText(text: string) {
  // Blocked on insecure origins; the menu item still opens the URL.
  void navigator.clipboard?.writeText(text).catch(() => undefined);
}

function UrlItem({ url }: { url: PublicUrl }) {
  return (
    <DropdownMenuItem asChild>
      <a href={url.url} target="_blank" rel="noreferrer noopener" title={url.url}>
        <Icon icon={url.tls ? SquareLock02Icon : Globe02Icon} className={url.tls ? "text-status-healthy" : undefined} />
        <span className="min-w-0 truncate font-mono text-mono">{url.label}</span>
        <Icon icon={LinkSquare02Icon} className="ml-auto size-3.5! text-text-4" />
      </a>
    </DropdownMenuItem>
  );
}

/**
 * Menu section that opens a workload's public URLs in a new tab, with a
 * copy item (a submenu when there are several). Renders nothing for a private workload;
 * `separator` closes the section when more items follow.
 */
export function PublicUrlMenuSection({ urls, separator = false }: { urls: readonly PublicUrl[]; separator?: boolean }) {
  if (urls.length === 0) return null;
  const inline = urls.slice(0, INLINE_URLS);
  const rest = urls.slice(INLINE_URLS);
  return (
    <>
      <DropdownMenuLabel className="text-small font-normal text-muted-foreground">
        {urls.length === 1 ? "Public URL" : `Public URLs · ${urls.length}`}
      </DropdownMenuLabel>
      {inline.map((u) => (
        <UrlItem key={u.url} url={u} />
      ))}
      {rest.length > 0 && (
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Icon icon={Globe02Icon} />
            {rest.length} more
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="max-h-80 w-72 overflow-y-auto">
            {rest.map((u) => (
              <UrlItem key={u.url} url={u} />
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      )}
      {urls.length === 1 ? (
        <DropdownMenuItem onSelect={() => copyText(urls[0].url)}>
          <Icon icon={Copy01Icon} />
          Copy URL
        </DropdownMenuItem>
      ) : (
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Icon icon={Copy01Icon} />
            Copy URL
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="max-h-80 w-72 overflow-y-auto">
            {urls.map((u) => (
              <DropdownMenuItem key={u.url} onSelect={() => copyText(u.url)}>
                <span className="min-w-0 truncate font-mono text-mono">{u.label}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      )}
      {separator && <DropdownMenuSeparator />}
    </>
  );
}

export interface PublicUrlButtonProps {
  /** Workload / container entity id, `ctr:<name>`. */
  workloadId: string;
  /** `icon` for table rows, `button` for page headers. */
  variant?: "icon" | "button";
}

/**
 * Opens a public workload in a new tab: a direct link when it has one URL,
 * a menu of URLs when it has several. Renders nothing when no ingress route
 * points at the workload.
 */
export function PublicUrlButton({ workloadId, variant = "icon" }: PublicUrlButtonProps) {
  const urls = usePublicUrls(workloadId);
  if (urls.length === 0) return null;
  const [first] = urls;
  const name = workloadId.replace(/^ctr:/, "");

  if (variant === "button") {
    if (urls.length === 1) {
      return (
        <Button variant="outline" asChild>
          <a href={first.url} target="_blank" rel="noreferrer noopener" title={first.url}>
            <Icon icon={first.tls ? SquareLock02Icon : Globe02Icon} />
            <span className="max-w-64 truncate">{first.label}</span>
            <Icon icon={LinkSquare02Icon} data-icon="inline-end" />
          </a>
        </Button>
      );
    }
    return (
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">
            <Icon icon={Globe02Icon} />
            Open site
            <span className="font-mono text-small text-muted-foreground tabular-nums">{urls.length}</span>
            <Icon icon={ArrowDown01Icon} data-icon="inline-end" className="text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80">
          <PublicUrlMenuSection urls={urls} />
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  const label = urls.length === 1 ? `Open ${first.label}` : `Open a public URL of ${name} (${urls.length})`;
  if (urls.length === 1) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon-sm" asChild>
            <a href={first.url} target="_blank" rel="noreferrer noopener" aria-label={label}>
              <Icon icon={Globe02Icon} className="text-chart-1" />
            </a>
          </Button>
        </TooltipTrigger>
        <TooltipContent className="font-mono">{first.label}</TooltipContent>
      </Tooltip>
    );
  }
  return (
    <DropdownMenu modal={false}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={label}>
              <Icon icon={Globe02Icon} className="text-chart-1" />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>{urls.length} public URLs</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" className="w-80">
        <PublicUrlMenuSection urls={urls} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
