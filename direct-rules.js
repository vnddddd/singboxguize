const config = JSON.parse($content ?? $files?.[0] ?? '{}')

if (!config || typeof config !== 'object' || Array.isArray(config)) {
  throw new Error('输入内容不是有效的 JSON 对象')
}

const DOMAIN_SUFFIXES = [
  "cloudstudio.club",
  "cloudstudio.net",
  "test-fast.windhub.cc",
  "api.42w.shop",
  "dashscope.aliyuncs.com",
  "aihub.top",
  "x666.me",
  "api.astrdark.cyou"
]

config.dns = config.dns || {}
config.dns.rules = Array.isArray(config.dns.rules) ? config.dns.rules : []

config.route = config.route || {}
config.route.rules = Array.isArray(config.route.rules) ? config.route.rules : []

function mergeUnique(arr, items) {
  const set = new Set(Array.isArray(arr) ? arr : [])
  for (const item of items) set.add(item)
  return [...set]
}

// 1. DNS 直连规则
let dnsRule = config.dns.rules.find(rule =>
  rule &&
  rule.action === 'route' &&
  rule.server === 'DNS-DIRECT' &&
  Array.isArray(rule.domain_suffix)
)

if (dnsRule) {
  dnsRule.domain_suffix = mergeUnique(dnsRule.domain_suffix, DOMAIN_SUFFIXES)
} else {
  config.dns.rules.push({
    domain_suffix: [...DOMAIN_SUFFIXES],
    action: "route",
    server: "DNS-DIRECT"
  })
}

// 2. 普通路由直连规则
let routeRule = config.route.rules.find(rule =>
  rule &&
  rule.action === 'route' &&
  rule.outbound === 'Direct' &&
  Array.isArray(rule.domain_suffix)
)

if (routeRule) {
  routeRule.domain_suffix = mergeUnique(routeRule.domain_suffix, DOMAIN_SUFFIXES)
} else {
  config.route.rules.push({
    domain_suffix: [...DOMAIN_SUFFIXES],
    action: "route",
    outbound: "Direct"
  })
}

// 3. 进程直连规则（中国移动 GameAcc / 网络账号相关）
const PROCESS_NAMES = [
  "GameAcc.exe",
  "AccHander.exe",
  "CMCCGameAccStandardInterface.exe",
  "NetworkDaemon.exe"
]

let processRule = config.route.rules.find(rule =>
  rule &&
  rule.action === 'route' &&
  rule.outbound === 'Direct' &&
  Array.isArray(rule.process_name)
)

if (processRule) {
  processRule.process_name = mergeUnique(processRule.process_name, PROCESS_NAMES)
} else {
  config.route.rules.push({
    process_name: [...PROCESS_NAMES],
    action: "route",
    outbound: "Direct"
  })
}

$content = JSON.stringify(config, null, 2)
