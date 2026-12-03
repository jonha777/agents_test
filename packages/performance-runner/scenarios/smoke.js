import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 1,
  duration: "5s",
  thresholds: { http_req_failed: ["rate<0.01"], http_req_duration: ["p(95)<1000"] }
};

export default function () {
  const baseUrl = __ENV.TEST_BASE_URL || "https://example.test";
  const response = http.get(`${baseUrl}/health`);
  check(response, { "health is available": (r) => r.status < 500 });
  sleep(1);
}
