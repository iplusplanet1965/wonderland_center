import test from "node:test";
import assert from "node:assert/strict";

import {
  UTM_STORAGE_KEY,
  buildLineSharePayload,
  captureSessionUtm,
} from "../src/lib/analytics/utmShare.ts";

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
  };
}

test("captureSessionUtm persists query UTMs and retrieves them on later navigation", () => {
  const storage = createMemoryStorage();
  const captured = captureSessionUtm(
    "?utm_source=threads&utm_medium=social&utm_campaign=wl_a1_launch&utm_content=reel1&utm_term=deepfake",
    storage,
    "/issues/ai-security-anti-fraud"
  );

  assert.equal(captured?.utm_source, "threads");
  assert.equal(captured?.utm_medium, "social");
  assert.equal(captured?.utm_campaign, "wl_a1_launch");
  assert.equal(captured?.utm_content, "reel1");
  assert.equal(captured?.utm_term, "deepfake");
  assert.equal(captured?.landing_path, "/issues/ai-security-anti-fraud");
  assert.ok(captured?.captured_at);
  assert.ok(storage.getItem(UTM_STORAGE_KEY));

  const recalled = captureSessionUtm("", storage, "/issues/ai-security-anti-fraud");
  assert.deepEqual(recalled, captured);
});

test("captureSessionUtm handles null, throwing, and corrupt storage safely", () => {
  assert.equal(captureSessionUtm("", null), null);

  const capturedNoStorage = captureSessionUtm("?utm_source=ig&utm_campaign=test1", null);
  assert.equal(capturedNoStorage?.utm_source, "ig");

  const throwingStorage = {
    getItem() {
      throw new Error("denied");
    },
    setItem() {
      throw new Error("quota");
    },
  };
  assert.equal(captureSessionUtm("", throwingStorage), null);
  const stillCaptured = captureSessionUtm("?utm_source=yt", throwingStorage);
  assert.equal(stillCaptured?.utm_source, "yt");

  const corruptStorage = createMemoryStorage();
  corruptStorage.setItem(UTM_STORAGE_KEY, "{not-json");
  assert.equal(captureSessionUtm("", corruptStorage), null);
});

test("buildLineSharePayload builds localized ZH payloads across risk buckets", () => {
  const low = buildLineSharePayload({ riskScore: 0, maxScore: 15, isEn: false });
  assert.match(low.shareUrl, /^https:\/\/wonderland\.ngo\/issues\/ai-security-anti-fraud\?/);
  assert.match(low.shareUrl, /utm_source=line/);
  assert.match(low.shareUrl, /utm_medium=share/);
  assert.match(low.shareUrl, /utm_campaign=self_check_card/);
  assert.match(low.shareUrl, /utm_content=risk_low/);
  assert.match(low.shareUrl, /#toolkit$/);
  assert.doesNotMatch(low.shareUrl, /lang=en/);
  assert.match(low.shareText, /停（立刻掛斷）/);
  assert.match(low.lineHref, /^https:\/\/line\.me\/R\/share\?text=/);
  const decodedLow = decodeURIComponent(low.lineHref.replace("https://line.me/R/share?text=", ""));
  assert.equal(decodedLow, `${low.shareText}\n${low.shareUrl}`);

  const mid = buildLineSharePayload({ riskScore: 3, maxScore: 15, isEn: false });
  assert.match(mid.shareUrl, /utm_content=risk_mid/);
  assert.match(mid.shareText, /3\/15/);
  assert.match(mid.shareText, /可疑訊號/);

  const high = buildLineSharePayload({ riskScore: 8, maxScore: 15, isEn: false });
  assert.match(high.shareUrl, /utm_content=risk_high/);
  assert.match(high.shareText, /8\/15/);
  assert.match(high.shareText, /高度可疑/);
});

test("buildLineSharePayload supports EN mode and sanitizes utm_campaign attribution", () => {
  const payload = buildLineSharePayload({
    riskScore: 6,
    maxScore: 15,
    isEn: true,
    utm: { utm_campaign: "wl-a1! launch/2027?x=1" },
  });

  assert.match(payload.shareUrl, /utm_content=from_wl-a1launch2027x1/);
  assert.match(payload.shareUrl, /lang=en/);
  assert.match(payload.shareUrl, /#toolkit$/);
  assert.match(payload.shareText, /6\/15/);
  assert.match(payload.shareText, /STOP \(hang up\)/);
  assert.match(payload.lineHref, /^https:\/\/line\.me\/R\/share\?text=/);
});
