import { restoreBaseline } from "./helpers/db.js";

export default async function globalTeardown() {
  const result = await restoreBaseline();
  console.log(
    `[E2E cleanup] removed users=${result.removed.users} articles=${result.removed.articles} issues=${result.removed.issues} reviews=${result.removed.reviews} uploads=${result.removed.uploads}`,
  );
  console.log(
    `[E2E cleanup] baseline=${JSON.stringify(result.baselineCounts)} final=${JSON.stringify(result.finalCounts)}`,
  );

  const leftovers =
    Object.values(result.remainingQa).some((count) => count > 0) ||
    result.extraUploads.length > 0 ||
    JSON.stringify(result.baselineCounts) !== JSON.stringify(result.finalCounts);

  if (leftovers) {
    throw new Error(
      `E2E cleanup verification failed: ${JSON.stringify({
        remainingQa: result.remainingQa,
        extraUploads: result.extraUploads,
        baselineCounts: result.baselineCounts,
        finalCounts: result.finalCounts,
      })}`,
    );
  }
}
