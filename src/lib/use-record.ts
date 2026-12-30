import { getRouteApi } from "@tanstack/react-router";
import { useMemo } from "react";

import { RECORD_CHECKED } from "@/content/record";
import { mergeRecord } from "@/lib/updates";

const root = getRouteApi("__root__");

/** The Talc Record as it stands now: what ships with the site, plus every approved update. */
export function useRecord() {
  const live = root.useLoaderData();
  return useMemo(
    () => ({
      record: mergeRecord(live?.entries ?? []),
      checked: live?.checked
        ? new Date(live.checked).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
            timeZone: "America/New_York",
          })
        : RECORD_CHECKED,
      automatic: Boolean(live?.checked),
    }),
    [live],
  );
}
