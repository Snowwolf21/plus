import { Input, Select } from "@/components/ui/input";
import { filterStatusSchema } from "@/lib/action-schemas";
import { jobStatusLabels, jobStatuses } from "@/lib/production";
import { useWorkspaceStore } from "@/store/workspace-store";
import { Icon } from "../icon";

export function JobFilters() {
  const search = useWorkspaceStore((state) => state.search);
  const status = useWorkspaceStore((state) => state.filterStatus);
  const setSearch = useWorkspaceStore((state) => state.setSearch);
  const setStatus = useWorkspaceStore((state) => state.setFilterStatus);

  return (
    <div className="flex items-center gap-2 max-sm:w-full">
      <label className="relative min-w-44 flex-1 max-sm:min-w-0">
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" name="search" size={16} />
        <span className="sr-only">Search jobs</span>
        <Input
          className="pl-9"
          maxLength={100}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search jobs"
          type="search"
          value={search}
        />
      </label>
      <label className="w-40 max-sm:w-auto">
        <span className="sr-only">Filter by job status</span>
        <Select
          className="px-2 text-xs max-sm:max-w-32"
          onChange={(event) => {
            const chosen = filterStatusSchema.safeParse(event.target.value);
            setStatus(chosen.success ? chosen.data : "all");
          }}
          value={status}
        >
          <option value="all">All statuses</option>
          {jobStatuses.map((option) => (
            <option key={option} value={option}>{jobStatusLabels[option]}</option>
          ))}
        </Select>
      </label>
    </div>
  );
}
