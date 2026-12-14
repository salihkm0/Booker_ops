import { startWorker } from "./worker";

async function bootstrap() {
  const handle = await startWorker(process.env);
  let shuttingDown = false;

  const onSignal = (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(JSON.stringify({ service: "worker", event: "signal", signal }));
    void handle
      .shutdown()
      .then(() => {
        process.exit(0);
      })
      .catch((error) => {
        console.error(error);
        process.exit(1);
      });
  };

  process.on("SIGINT", () => onSignal("SIGINT"));
  process.on("SIGTERM", () => onSignal("SIGTERM"));
  process.on("SIGBREAK", () => onSignal("SIGBREAK"));
}

void bootstrap().catch((error) => {
  console.error(error);
  process.exit(1);
});
