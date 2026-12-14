# Chart animations in admin-web

Use `LineChart`, `DonutChart` and `ProgressGroup` from `shared/chart-reveal`.
They share the 500 ms ease-out timing in `chart-reveal.module.css`. The animation
only affects the plot or progress bars. Labels, legends and values are available
immediately.

## Adding a chart

Give each chart a stable `chartId` unique across the workspace. Group related bars
under one `ProgressGroup` so they start together. Use `as="tbody"` around table rows.

```tsx
<ProgressGroup
  as="tbody"
  chartId="staff-hours"
  ready={filteredMetrics.length > 0}
  viewKey={query}
>
  {rows}
</ProgressGroup>
```

- Set `ready` when there is data to show. Line and donut charts check their own data.
- Use `viewKey` for a filter value or a memoized row list. A change during playback
  finishes the animation immediately. A fresh array on every render would end it early.
- Keep `ChartRevealProvider` above `WorkspaceShell`. The shell remounts its content
  on route changes, so a provider inside that content would forget played charts.
  Pass the active firm to the provider. Only a firm switch or browser reload starts
  a fresh history.

## Checks after a change

1. Open Campaigns and reload the browser tab. The line and donut should start together
   on both the first visit and each reload.
2. Navigate from Today to Campaigns to Staff Performance and back to Today. Each
   chart should play on its first visit and stay still on every return.
3. Filter, paginate or refresh the data. Finished charts stay visible.
4. Switch firms and then switch back. Each switch allows one new reveal per chart,
   even when the switch happens on a page without charts.
5. Enable reduced motion and reload or switch firms. The charts should appear fully drawn.
