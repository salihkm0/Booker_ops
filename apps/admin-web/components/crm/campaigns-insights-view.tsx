"use client";

import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  PageHeader,
  Select,
} from "@booker-ops/ui";
import Link from "next/link";
import { useState } from "react";
import { exportToCsv } from "../../lib/export-csv";
import { DonutChart, LineChart, ProgressGroup } from "../shared/chart-reveal";
import { KpiRow } from "../shared/kpi-row";
import { useAdminWorkspace } from "../shell/admin-workspace-context";
import { CampaignConversionCard } from "./campaign-conversion-card";

type DateRangeKey = "14d" | "30d" | "q4";

const RANGE_DATA: Record<
  DateRangeKey,
  { labels: string[]; meta: number[]; won: number[]; title: string }
> = {
  "14d": {
    labels: ["Nov 22", "Nov 25", "Nov 28", "Dec 01", "Dec 04", "Today"],
    meta: [6, 9, 8, 12, 10, 14],
    won: [2, 3, 2, 5, 4, 6],
    title: "Lead intake vs Won conversions (Last 14 days)",
  },
  "30d": {
    labels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4"],
    meta: [24, 31, 28, 38],
    won: [7, 10, 9, 13],
    title: "Lead intake vs Won conversions (Last 30 days)",
  },
  q4: {
    labels: ["Oct", "Nov", "Dec (MTD)"],
    meta: [68, 92, 54],
    won: [21, 29, 19],
    title: "Lead intake vs Won conversions (Q4 2026)",
  },
};

const UAE_ATTRIBUTION = [
  {
    source: "Meta Ads",
    leads: 29,
    qualified: 19,
    won: 10,
    winRate: "34%",
    wonValue: "AED 338,000",
    donutValue: 338,
    tone: "blue" as const,
  },
  {
    source: "Referral",
    leads: 11,
    qualified: 9,
    won: 5,
    winRate: "45%",
    wonValue: "AED 179,000",
    donutValue: 179,
    tone: "violet" as const,
  },
  {
    source: "Website",
    leads: 14,
    qualified: 8,
    won: 4,
    winRate: "29%",
    wonValue: "AED 78,000",
    donutValue: 78,
    tone: "green" as const,
  },
  {
    source: "Walk-in",
    leads: 4,
    qualified: 2,
    won: 1,
    winRate: "25%",
    wonValue: "AED 12,500",
    donutValue: 12.5,
    tone: "amber" as const,
  },
];

const INDIA_ATTRIBUTION = [
  {
    source: "Meta Ads",
    leads: 36,
    qualified: 24,
    won: 12,
    winRate: "33%",
    wonValue: "INR 26,40,000",
    donutValue: 26.4,
    tone: "blue" as const,
  },
  {
    source: "Referral",
    leads: 14,
    qualified: 11,
    won: 6,
    winRate: "43%",
    wonValue: "INR 14,80,000",
    donutValue: 14.8,
    tone: "violet" as const,
  },
  {
    source: "Website",
    leads: 18,
    qualified: 10,
    won: 5,
    winRate: "28%",
    wonValue: "INR 5,40,000",
    donutValue: 5.4,
    tone: "green" as const,
  },
  {
    source: "Walk-in",
    leads: 6,
    qualified: 3,
    won: 2,
    winRate: "33%",
    wonValue: "INR 1,80,000",
    donutValue: 1.8,
    tone: "amber" as const,
  },
];

const UAE_CAMPAIGNS = [
  {
    name: "UAE Corporate Tax Q4",
    source: "Meta Ads",
    leads: 18,
    won: 6,
    value: "AED 196,000",
    topService: "Corporate Tax + Bookkeeping",
  },
  {
    name: "Dubai Freezone Audit 2026",
    source: "Meta Ads",
    leads: 11,
    won: 4,
    value: "AED 142,000",
    topService: "Statutory Audit",
  },
  {
    name: "Inbound Pricing Form",
    source: "Website",
    leads: 14,
    won: 4,
    value: "AED 78,000",
    topService: "Monthly Bookkeeping",
  },
];

const INDIA_CAMPAIGNS = [
  {
    name: "India GST & Startup Tax Q3",
    source: "Meta Ads",
    leads: 22,
    won: 7,
    value: "INR 16,20,000",
    topService: "Monthly GST + Tally Close",
  },
  {
    name: "D2C & Export Compliance FY26",
    source: "Meta Ads",
    leads: 14,
    won: 5,
    value: "INR 10,20,000",
    topService: "LUT Export Refunds + Books",
  },
  {
    name: "Inbound Pricing Form",
    source: "Website",
    leads: 18,
    won: 5,
    value: "INR 5,40,000",
    topService: "TDS 26Q + Monthly MIS",
  },
];

export function CampaignsInsightsView() {
  const { activeFirm, firmConfig, notify } = useAdminWorkspace();
  const [range, setRange] = useState<DateRangeKey>("14d");
  const [sourceFilter, setSourceFilter] = useState("All sources");

  const active = RANGE_DATA[range];
  const firmBoost = activeFirm === "india" ? 1.2 : 1;
  const multiplier =
    (sourceFilter === "All sources"
      ? 1
      : sourceFilter === "Meta Ads"
        ? 0.65
        : sourceFilter === "Referral"
          ? 0.25
          : 0.2) * firmBoost;

  const intakeSeries = active.meta.map((v) => Math.max(1, Math.round(v * multiplier)));
  const wonSeries = active.won.map((v) => Math.max(1, Math.round(v * multiplier)));

  const attributionList = activeFirm === "india" ? INDIA_ATTRIBUTION : UAE_ATTRIBUTION;
  const campaignsList = activeFirm === "india" ? INDIA_CAMPAIGNS : UAE_CAMPAIGNS;

  const visibleAttribution =
    sourceFilter === "All sources"
      ? attributionList
      : attributionList.filter((s) => s.source === sourceFilter);

  const visibleCampaigns =
    sourceFilter === "All sources"
      ? campaignsList
      : campaignsList.filter((c) => c.source === sourceFilter);

  return (
    <main className="bo-data-workspace" style={{ display: "grid", gap: 18 }}>
      <PageHeader
        actions={
          <>
            <Link className="bo-button bo-button-secondary" href="/crm/pipeline">
              Open pipeline board
            </Link>
            <Button
              leadingIcon="download"
              onClick={() => {
                exportToCsv(
                  `${activeFirm}-campaign-attribution-${range}.csv`,
                  ["Period", "Source Filter", "Leads", "Won Conversions"],
                  active.labels.map((label, idx) => [
                    label,
                    sourceFilter,
                    intakeSeries[idx] ?? 0,
                    wonSeries[idx] ?? 0,
                  ]),
                );
                notify(`Exported ${firmConfig.shortRegion} campaign attribution CSV`);
              }}
              variant="primary"
            >
              Export attribution
            </Button>
          </>
        }
        description="Lead volume, conversion rate and estimated won value across Meta Ads, Website, Referral and Walk-in."
        title="Campaign insights"
      />

      <KpiRow
        variant="split"
        metrics={[
          {
            label: "Attributed leads",
            value: activeFirm === "india" ? "74" : "58",
            detail: `${firmConfig.shortRegion} intake`,
            icon: "users",
            tone: "blue",
            active: sourceFilter === "All sources" && range !== "q4",
            onClick: () => {
              setSourceFilter("All sources");
              if (range === "q4") setRange("14d");
            },
          },
          {
            label: "Meta Ads share",
            value: activeFirm === "india" ? "49%" : "50%",
            detail: activeFirm === "india" ? "36 leads captured" : "29 leads captured",
            icon: "meta",
            tone: "violet",
            active: sourceFilter === "Meta Ads" && range !== "q4",
            onClick: () => {
              const isOnlyMeta = sourceFilter === "Meta Ads" && range !== "q4";
              setSourceFilter(isOnlyMeta ? "All sources" : "Meta Ads");
              if (range === "q4") setRange("14d");
            },
          },
          {
            label: "Avg win rate",
            value: activeFirm === "india" ? "33.8%" : "34.5%",
            detail: activeFirm === "india" ? "25 Won conversions" : "20 Won conversions",
            icon: "check",
            tone: "green",
            active: sourceFilter === "Referral" && range !== "q4",
            onClick: () => {
              const isOnlyReferral = sourceFilter === "Referral" && range !== "q4";
              setSourceFilter(isOnlyReferral ? "All sources" : "Referral");
              if (range === "q4") setRange("14d");
            },
          },
          {
            label: "Est. won value",
            value: activeFirm === "india" ? "INR 48.4L" : "AED 607.5k",
            detail: "All lead sources",
            icon: "chart",
            tone: "amber",
            active: range === "q4",
            onClick: () => {
              if (range === "q4") {
                setRange("14d");
              } else {
                setRange("q4");
                setSourceFilter("All sources");
              }
            },
          },
        ]}
      />

      <Card>
        <CardHeader>
          <span className="bo-panel-title">{active.title}</span>
          <div
            style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}
          >
            <Select
              aria-label="Filter by source"
              onChange={(e) => setSourceFilter(e.target.value)}
              style={{ width: 150, minHeight: 32 }}
              value={sourceFilter}
            >
              <option value="All sources">All sources</option>
              <option value="Meta Ads">Meta Ads</option>
              <option value="Website">Website</option>
              <option value="Referral">Referral</option>
              <option value="Walk-in">Walk-in</option>
            </Select>
            <Select
              aria-label="Select date range"
              onChange={(e) => setRange(e.target.value as DateRangeKey)}
              style={{ width: 140, minHeight: 32 }}
              value={range}
            >
              <option value="14d">Last 14 days</option>
              <option value="30d">Last 30 days</option>
              <option value="q4">Q4 2026</option>
            </Select>
          </div>
        </CardHeader>
        <CardBody>
          <LineChart
            chartId="campaign-trend"
            viewKey={`${range}:${sourceFilter}`}
            labels={active.labels}
            series={[
              {
                label: `${sourceFilter} leads`,
                values: intakeSeries,
                color: "var(--bo-blue)",
              },
              { label: "Won conversions", values: wonSeries, color: "var(--bo-green)" },
            ]}
          />
        </CardBody>
      </Card>

      <div className="bo-grid bo-grid-2">
        <Card>
          <CardHeader>
            <span className="bo-panel-title">
              Won Value by Source ({firmConfig.currency})
            </span>
          </CardHeader>
          <CardBody>
            <DonutChart
              chartId="campaign-won"
              centerLabel="Est. won"
              centerValue={activeFirm === "india" ? "INR 48.4L" : "AED 608k"}
              onSelectSegment={(seg) => setSourceFilter(seg ?? "All sources")}
              segments={attributionList.map((a) => ({
                label: a.source,
                value: a.donutValue,
                color:
                  a.tone === "blue"
                    ? "var(--bo-blue)"
                    : a.tone === "violet"
                      ? "var(--bo-violet)"
                      : a.tone === "green"
                        ? "var(--bo-green)"
                        : "var(--bo-amber)",
              }))}
              selectedSegment={sourceFilter === "All sources" ? null : sourceFilter}
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <span className="bo-panel-title">Source Conversion Summary</span>
          </CardHeader>
          <div className="bo-table-wrap">
            <table className="bo-table">
              <thead>
                <tr>
                  <th>Source</th>
                  <th>Leads</th>
                  <th>Won</th>
                  <th>Rate</th>
                  <th style={{ textAlign: "right" }}>Won Value</th>
                </tr>
              </thead>
              <tbody>
                {visibleAttribution.map((row) => (
                  <tr
                    key={row.source}
                    onClick={() =>
                      setSourceFilter((prev) =>
                        prev === row.source ? "All sources" : row.source,
                      )
                    }
                    style={{ cursor: "pointer" }}
                  >
                    <td>
                      <Badge tone={row.tone}>{row.source}</Badge>
                    </td>
                    <td>{row.leads}</td>
                    <td>{row.won}</td>
                    <td>{row.winRate}</td>
                    <td style={{ textAlign: "right" }}>
                      <strong>{row.wonValue}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <ProgressGroup
        chartId="campaign-rates"
        className="bo-grid bo-grid-3"
        ready={visibleCampaigns.length > 0}
        viewKey={sourceFilter}
      >
        {visibleCampaigns.map((campaign) => (
          <CampaignConversionCard
            key={campaign.name}
            campaign={campaign}
            onSelect={(source) =>
              setSourceFilter((current) => (current === source ? "All sources" : source))
            }
          />
        ))}
      </ProgressGroup>
    </main>
  );
}
