import { Badge, Card, CardBody, Progress } from "@booker-ops/ui";

type Campaign = {
  name: string;
  source: string;
  leads: number;
  won: number;
  value: string;
  topService: string;
};

export function CampaignConversionCard({
  campaign,
  onSelect,
}: {
  campaign: Campaign;
  onSelect: (source: string) => void;
}) {
  const rate = campaign.leads ? Math.round((campaign.won / campaign.leads) * 100) : 0;
  return (
    <Card className="bo-stat-clickable" onClick={() => onSelect(campaign.source)}>
      <CardBody style={{ display: "grid", gap: 10 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Badge tone="blue">{campaign.source}</Badge>
          <Badge tone="green">{rate}% conversion</Badge>
        </div>
        <div>
          <h3 style={{ margin: "4px 0", fontSize: 15 }}>{campaign.name}</h3>
          <div className="bo-muted" style={{ fontSize: 11.5 }}>
            Top service: {campaign.topService}
          </div>
        </div>
        <Progress label={`${campaign.name} conversion`} value={rate} tone="blue" />
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 12,
          }}
        >
          <span className="bo-muted">
            {campaign.leads} leads · {campaign.won} won
          </span>
          <strong>{campaign.value}</strong>
        </div>
      </CardBody>
    </Card>
  );
}
