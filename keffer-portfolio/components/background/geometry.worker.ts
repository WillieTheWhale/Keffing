// Background — ALLOY. Builds the scene's geometry off the main thread (build.ts).

import { sendParts, type PageSpec, type Quality } from "./build";

self.onmessage = (e: MessageEvent<{ quality: Quality; page: PageSpec | null; to: MessagePort }>) => {
  sendParts(e.data.quality, e.data.page, e.data.to);
};
