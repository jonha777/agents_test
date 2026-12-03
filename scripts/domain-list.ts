const domains = [
  { domainId: "operations", displayName: "运营系统", status: "enabled" },
  { domainId: "settlement", displayName: "分账结算", status: "validation" },
];

console.log(JSON.stringify(domains, null, 2));
