"use client";

import {
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  Checkbox,
  Dialog,
  Drawer,
  Field,
  Input,
  PageHeader,
  Select,
  Tabs,
} from "@booker-ops/ui";
import { useState } from "react";
import type { FirmId } from "../../lib/firm-data";
import {
  INDIA_TEAM_MEMBERS,
  UAE_TEAM_MEMBERS,
  type TeamMemberRecord,
} from "../../lib/team-data";
import { StatusCell, StatusEditor } from "../shared/record-status";
import { AssignOwnerDialog, OwnerCellButton } from "../shared/owner-picker";
import { TablePaginationFooter } from "../shared/table-pagination";
import { useAdminWorkspace } from "../shell/admin-workspace-context";

type RolePermission = {
  module: string;
  admin: string;
  partner: string;
  sales: string;
  onboarding: string;
  accounts: string;
  staff: string;
  client: string;
};

const PERMISSIONS: RolePermission[] = [
  {
    module: "CRM & Lead Pipeline",
    admin: "All",
    partner: "All",
    sales: "Own / Team",
    onboarding: "Read",
    accounts: "Read",
    staff: "None",
    client: "None",
  },
  {
    module: "Client Onboarding & Docs",
    admin: "All",
    partner: "All",
    sales: "Convert",
    onboarding: "All",
    accounts: "Verify",
    staff: "Assigned",
    client: "Own Docs",
  },
  {
    module: "Work Items & Checklists",
    admin: "All",
    partner: "All",
    sales: "None",
    onboarding: "Handover",
    accounts: "Assign",
    staff: "Own / Team",
    client: "Status Only",
  },
  {
    module: "Service & Workflow Templates",
    admin: "Publish",
    partner: "Preview",
    sales: "None",
    onboarding: "None",
    accounts: "Preview",
    staff: "None",
    client: "None",
  },
  {
    module: "Roles, Settings & Audit Log",
    admin: "All",
    partner: "Read Audit",
    sales: "None",
    onboarding: "None",
    accounts: "None",
    staff: "None",
    client: "None",
  },
];

const ALL_ROLE_OPTIONS = [
  "Admin",
  "Partner / Manager",
  "Sales",
  "Onboarding",
  "Accounts Manager",
  "Staff",
];

type RoleKey = Exclude<keyof RolePermission, "module">;
const ROLE_COLUMNS: [RoleKey, string][] = [
  ["admin", "Admin"],
  ["partner", "Partner"],
  ["sales", "Sales"],
  ["onboarding", "Onboarding"],
  ["accounts", "Accounts Mgr"],
  ["staff", "Staff"],
  ["client", "Client"],
];

export function TeamWorkspace({
  initialTab = "team",
}: {
  initialTab?: "team" | "roles";
}) {
  const { activeFirm, firmConfig, notify } = useAdminWorkspace();
  const [membersByFirm, setMembersByFirm] = useState<Record<FirmId, TeamMemberRecord[]>>({
    uae: UAE_TEAM_MEMBERS,
    india: INDIA_TEAM_MEMBERS,
  });
  const [permissions, setPermissions] = useState<RolePermission[]>(PERMISSIONS);
  const [permissionDraft, setPermissionDraft] = useState<RolePermission | null>(null);
  const [tab, setTab] = useState(initialTab);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [assigningMember, setAssigningMember] = useState<TeamMemberRecord | null>(null);
  const [teamPage, setTeamPage] = useState(1);
  const teamPageSize = 8;
  const [activeMember, setActiveMember] = useState<TeamMemberRecord | null>(null);

  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState("Staff");
  const [newSecondaryRole, setNewSecondaryRole] = useState("None");
  const [newDept, setNewDept] = useState("Accounting");
  const [newManager, setNewManager] = useState("");

  const members = membersByFirm[activeFirm];
  const effectiveManager = firmConfig.owners.includes(newManager)
    ? newManager
    : (firmConfig.owners[2] ?? firmConfig.owners[0] ?? "Maya Okafor");

  function updateMember(memberId: string, patch: Partial<TeamMemberRecord>) {
    setMembersByFirm((prev) => ({
      ...prev,
      [activeFirm]: prev[activeFirm].map((m) =>
        m.id === memberId ? { ...m, ...patch } : m,
      ),
    }));
    setActiveMember((prev) =>
      prev && prev.id === memberId ? { ...prev, ...patch } : prev,
    );
  }

  function handleInvite() {
    if (!newName.trim()) return;
    const initials =
      newName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? "")
        .join("") || "TM";
    const roles =
      newSecondaryRole !== "None" && newSecondaryRole !== newRole
        ? [newRole, newSecondaryRole]
        : [newRole];
    const id = `${activeFirm === "india" ? "IN-U" : "U"}-${members.length + 1}`;
    setMembersByFirm((prev) => ({
      ...prev,
      [activeFirm]: [
        {
          id,
          name: newName.trim(),
          initials,
          roles,
          department: newDept,
          manager: effectiveManager,
          activeWork: 0,
          status: "Invited",
        },
        ...prev[activeFirm],
      ],
    }));
    notify(
      `Invited ${newName.trim()} (${roles.join(", ")}) reporting to ${effectiveManager}`,
    );
    setNewName("");
    setInviteOpen(false);
  }

  return (
    <main>
      <PageHeader
        actions={
          <Button
            leadingIcon="plus"
            onClick={() => setInviteOpen(true)}
            variant="primary"
          >
            Invite member
          </Button>
        }
        description="Manage firm members, multi-role assignments, reporting lines and module-action permissions."
        title="Members & roles"
      />

      <Card>
        <CardHeader>
          <span className="bo-panel-title">Team &amp; Permissions</span>
        </CardHeader>
        <div style={{ padding: "0 16px" }}>
          <Tabs
            items={[
              { label: "Members", value: "team", count: members.length },
              { label: "Roles & Permissions", value: "roles", count: PERMISSIONS.length },
            ]}
            onChange={(v) => setTab(v as "team" | "roles")}
            value={tab}
          />
        </div>

        {tab === "team" ? (
          <div className="bo-table-wrap">
            <table className="bo-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Assigned Roles (Multi-role)</th>
                  <th>Reporting Manager</th>
                  <th>Active Work</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {members
                  .slice(
                    (Math.min(teamPage, Math.max(1, Math.ceil(members.length / teamPageSize))) -
                      1) *
                      teamPageSize,
                    Math.min(teamPage, Math.max(1, Math.ceil(members.length / teamPageSize))) *
                      teamPageSize,
                  )
                  .map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setActiveMember(row)}
                    style={{ cursor: "pointer" }}
                  >
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <Avatar initials={row.initials} size="sm" />
                        <div>
                          <button
                            className="bo-record-link"
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              setActiveMember(row);
                            }}
                          >
                            {row.name}
                          </button>
                          <div className="bo-muted" style={{ fontSize: 11 }}>
                            {row.department}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                        {row.roles.map((r) => (
                          <Badge key={r} tone="blue">
                            {r}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <OwnerCellButton
                        editable
                        onClick={() => setAssigningMember(row)}
                        owner={row.manager === "—" ? "Unassigned" : row.manager}
                      />
                    </td>
                    <td>{row.activeWork} items</td>
                    <StatusCell value={row.status} />
                  </tr>
                ))}
              </tbody>
            </table>
            <TablePaginationFooter
              onPageChange={setTeamPage}
              page={teamPage}
              pageSize={teamPageSize}
              totalItems={members.length}
            />
          </div>
        ) : (
          <div className="bo-table-wrap">
            <table className="bo-table">
              <thead>
                <tr>
                  <th>Module</th>
                  {ROLE_COLUMNS.map(([role, label]) => (
                    <th key={role}>{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {permissions.map((row) => (
                  <tr key={row.module}>
                    <td>
                      <button
                        type="button"
                        className="bo-record-link"
                        onClick={() => setPermissionDraft(row)}
                      >
                        {row.module}
                      </button>
                    </td>
                    {ROLE_COLUMNS.map(([role]) => (
                      <td key={role}>{row[role]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Dialog
        open={permissionDraft !== null}
        title={permissionDraft?.module ?? "Module access"}
        onClose={() => setPermissionDraft(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setPermissionDraft(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!permissionDraft) return;
                setPermissions((prev) =>
                  prev.map((row) =>
                    row.module === permissionDraft.module ? permissionDraft : row,
                  ),
                );
                notify("Access updated for " + permissionDraft.module);
                setPermissionDraft(null);
              }}
            >
              Apply changes
            </Button>
          </>
        }
      >
        {permissionDraft && (
          <div className="bo-grid bo-grid-2">
            {ROLE_COLUMNS.map(([role, label]) => {
              const initial = PERMISSIONS.find(
                (row) => row.module === permissionDraft.module,
              )?.[role];
              const levels = new Set([
                "All",
                "Own / Team",
                "Read",
                "None",
                initial ?? permissionDraft[role],
              ]);
              return (
                <Field key={role} label={label}>
                  <Select
                    value={permissionDraft[role]}
                    onChange={(event) =>
                      setPermissionDraft({
                        ...permissionDraft,
                        [role]: event.target.value,
                      })
                    }
                  >
                    {Array.from(levels).map((level) => (
                      <option key={level}>{level}</option>
                    ))}
                  </Select>
                </Field>
              );
            })}
          </div>
        )}
      </Dialog>
      <AssignOwnerDialog
        allowUnassigned
        currentOwner={
          assigningMember?.manager && assigningMember.manager !== "—"
            ? assigningMember.manager
            : "Unassigned"
        }
        key={assigningMember ? `assign-mgr-${assigningMember.id}` : "assign-mgr-closed"}
        onClose={() => setAssigningMember(null)}
        onConfirm={(nextOwner) => {
          if (!assigningMember) return;
          const mapped = nextOwner === "Unassigned" ? "—" : nextOwner;
          updateMember(assigningMember.id, { manager: mapped });
          notify(
            mapped === "—"
              ? `Cleared reporting manager for ${assigningMember.name}`
              : `${assigningMember.name} now reports to ${mapped}`,
          );
        }}
        open={assigningMember !== null}
        owners={firmConfig.owners}
        recordLabel={assigningMember ? `reporting manager for ${assigningMember.name}` : ""}
      />
      <Drawer
        footer={
          activeMember ? (
            <Button
              onClick={() => {
                notify(`Saved profile for ${activeMember.name}`);
                setActiveMember(null);
              }}
              variant="primary"
            >
              Done
            </Button>
          ) : null
        }
        onClose={() => setActiveMember(null)}
        open={activeMember !== null}
        title={activeMember ? `${activeMember.name} · Roles & Access` : ""}
      >
        {activeMember ? (
          <div style={{ display: "grid", gap: 14 }}>
            <div className="bo-grid bo-grid-2">
              <Field label="Department">
                <Input
                  onChange={(e) =>
                    updateMember(activeMember.id, { department: e.target.value })
                  }
                  value={activeMember.department}
                />
              </Field>
              <Field label="Reporting Manager">
                <Select
                  onChange={(e) =>
                    updateMember(activeMember.id, { manager: e.target.value })
                  }
                  value={activeMember.manager}
                >
                  <option value="—">—</option>
                  {Array.from(new Set([...firmConfig.owners, activeMember.manager]))
                    .filter((o) => o !== "—")
                    .map((owner) => (
                      <option key={owner} value={owner}>
                        {owner}
                      </option>
                    ))}
                </Select>
              </Field>
            </div>
            <StatusEditor
              key={activeMember.id}
              label="Account status"
              value={activeMember.status}
              options={["Active", "Invited"] as const}
              onApply={(status) => {
                updateMember(activeMember.id, { status });
                notify(activeMember.name + " · " + status);
              }}
            />
            <div style={{ display: "grid", gap: 8 }}>
              <span className="bo-label">Assigned Roles</span>
              {ALL_ROLE_OPTIONS.map((roleOpt) => {
                const checked = activeMember.roles.includes(roleOpt);
                return (
                  <Checkbox
                    key={roleOpt}
                    checked={checked}
                    label={roleOpt}
                    onChange={(nextChecked) => {
                      const nextRoles = nextChecked
                        ? [...activeMember.roles, roleOpt]
                        : activeMember.roles.filter((r) => r !== roleOpt);
                      if (nextRoles.length === 0) {
                        notify("At least one role must remain assigned");
                        return;
                      }
                      updateMember(activeMember.id, { roles: nextRoles });
                    }}
                  />
                );
              })}
            </div>
          </div>
        ) : null}
      </Drawer>

      <Dialog
        description="Assign primary & secondary roles and a reporting manager for automated escalation routing."
        footer={
          <>
            <Button onClick={() => setInviteOpen(false)} variant="secondary">
              Cancel
            </Button>
            <Button disabled={!newName.trim()} onClick={handleInvite} variant="primary">
              Send invitation
            </Button>
          </>
        }
        onClose={() => setInviteOpen(false)}
        open={inviteOpen}
        title="Invite Team Member"
      >
        <div style={{ display: "grid", gap: 12 }}>
          <Field label="Full name">
            <Input
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Tariq Mansoor"
              value={newName}
            />
          </Field>
          <div className="bo-grid bo-grid-2">
            <Field label="Primary role">
              <Select onChange={(e) => setNewRole(e.target.value)} value={newRole}>
                <option value="Admin">Admin</option>
                <option value="Partner / Manager">Partner / Manager</option>
                <option value="Sales">Sales</option>
                <option value="Onboarding">Onboarding</option>
                <option value="Accounts Manager">Accounts Manager</option>
                <option value="Staff">Staff</option>
              </Select>
            </Field>
            <Field label="Secondary role (optional)">
              <Select
                onChange={(e) => setNewSecondaryRole(e.target.value)}
                value={newSecondaryRole}
              >
                <option value="None">None</option>
                <option value="Sales">Sales</option>
                <option value="Onboarding">Onboarding</option>
                <option value="Accounts Manager">Accounts Manager</option>
                <option value="Staff">Staff</option>
              </Select>
            </Field>
          </div>
          <div className="bo-grid bo-grid-2">
            <Field label="Department">
              <Input onChange={(e) => setNewDept(e.target.value)} value={newDept} />
            </Field>
            <Field label="Reporting manager (Escalation line)">
              <Select
                onChange={(e) => setNewManager(e.target.value)}
                value={effectiveManager}
              >
                {firmConfig.owners.map((owner) => (
                  <option key={owner} value={owner}>
                    {owner}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </div>
      </Dialog>
    </main>
  );
}
