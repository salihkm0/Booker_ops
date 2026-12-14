"use client";

import { Badge, Button, Card, CardBody, Input, Select, Switch } from "@booker-ops/ui";

export type PipelineSortKey = "fee-desc" | "fee-asc" | "newest";
export type PipelineLayout = "board" | "list";

export function PipelineToolbar({
  search,
  onSearchChange,
  ownerFilter,
  onOwnerFilterChange,
  owners,
  sourceFilter,
  onSourceFilterChange,
  sortBy,
  onSortByChange,
  layout,
  onLayoutChange,
  showLost,
  onShowLostChange,
  filteredCount,
  totalCount,
  filteredValueLabel,
  onResetFilters,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  ownerFilter: string;
  onOwnerFilterChange: (value: string) => void;
  owners: string[];
  sourceFilter: string;
  onSourceFilterChange: (value: string) => void;
  sortBy: PipelineSortKey;
  onSortByChange: (value: PipelineSortKey) => void;
  layout: PipelineLayout;
  onLayoutChange: (value: PipelineLayout) => void;
  showLost: boolean;
  onShowLostChange: (value: boolean) => void;
  filteredCount: number;
  totalCount: number;
  filteredValueLabel: string;
  onResetFilters: () => void;
}) {
  const hasFilters =
    Boolean(search.trim()) || ownerFilter !== "All" || sourceFilter !== "All";

  return (
    <Card>
      <CardBody style={{ display: "grid", gap: 10, padding: "12px 14px" }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              alignItems: "center",
              flex: 1,
            }}
          >
            <Input
              aria-label="Filter pipeline deals"
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search company, ID, contact, service..."
              style={{ width: 230, minHeight: 32 }}
              value={search}
            />
            <Select
              aria-label="Filter by owner"
              onChange={(e) => onOwnerFilterChange(e.target.value)}
              style={{ width: 145, minHeight: 32 }}
              value={ownerFilter}
            >
              <option value="All">All owners</option>
              {owners.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Filter by source"
              onChange={(e) => onSourceFilterChange(e.target.value)}
              style={{ width: 140, minHeight: 32 }}
              value={sourceFilter}
            >
              <option value="All">All sources</option>
              <option value="Meta Ads">Meta Ads</option>
              <option value="Referral">Referral</option>
              <option value="Website">Website</option>
              <option value="Walk-in">Walk-in</option>
            </Select>
            <Select
              aria-label="Sort pipeline deals"
              onChange={(e) => onSortByChange(e.target.value as PipelineSortKey)}
              style={{ width: 155, minHeight: 32 }}
              value={sortBy}
            >
              <option value="fee-desc">Fee: High → Low</option>
              <option value="fee-asc">Fee: Low → High</option>
              <option value="newest">Newest ID first</option>
            </Select>
          </div>

          <div
            style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}
          >
            <div style={{ display: "inline-flex", gap: 4 }}>
              <Button
                onClick={() => onLayoutChange("list")}
                size="sm"
                variant={layout === "list" ? "primary" : "secondary"}
              >
                Grouped list
              </Button>
              <Button
                onClick={() => onLayoutChange("board")}
                size="sm"
                variant={layout === "board" ? "primary" : "secondary"}
              >
                Board
              </Button>
            </div>

            <Switch checked={showLost} label="Show Lost" onChange={onShowLostChange} />
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 8,
            paddingTop: 8,
            borderTop: "1px solid var(--bo-border)",
            fontSize: 11.5,
          }}
        >
          <div
            style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}
          >
            <span className="bo-muted">
              Showing <strong>{filteredCount}</strong> of {totalCount} deals
            </span>
            <Badge tone="blue">Filtered value: {filteredValueLabel}</Badge>
            <span className="bo-muted">
              · Drag cards across columns or use → to advance stage
            </span>
          </div>
          {hasFilters ? (
            <Button onClick={onResetFilters} size="sm" variant="ghost">
              Reset filters
            </Button>
          ) : null}
        </div>
      </CardBody>
    </Card>
  );
}
