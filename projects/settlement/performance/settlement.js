import http from "k6/http";
import { check } from "k6";

export const options = { vus: 1, duration: "1s", thresholds: { http_req_failed: ["rate<0.01"] } };

export default function () {
  const response = http.get(`${__ENV.TEST_BASE_URL || "https://example.test"}/settlements/health`);
  check(response, { "settlement health is available": (r) => r.status < 500 });
}
