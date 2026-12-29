import { prepareBaseline } from "./helpers/db.js";

export default async function globalSetup() {
  const baseline = await prepareBaseline();
  console.log(
    `[E2E baseline] users=${baseline.counts.users} articles=${baseline.counts.articles} issues=${baseline.counts.issues} reviews=${baseline.counts.reviews} uploads=${baseline.uploads.length}`,
  );
}
