// ============================================================
// sing-box 交易专用规则（独立脚本）
// 作者: vnddddd
// 用途: 为 sing-box 配置新增 🎯Trading 代理组，
//       收纳所有交易软件 / 行情数据源的流量，
//       默认走美国节点（晚高峰不被 QoS）。
// 幂等: 重复执行不会重复添加
// 兼容: Sub-Store 文件编辑器 / 订阅编辑器脚本操作
// ============================================================

const config = JSON.parse($content ?? $files?.[0] ?? '{}')

if (!config || typeof config !== 'object' || Array.isArray(config)) {
  throw new Error('输入内容不是有效的 JSON 对象')
}

// ---------- 可调参数 ----------
const TRADING_OUTBOUND = "🎯Trading"
const TRADING_DNS_TAG = "DNS-TRADING"
const TRADING_DEFAULT = "🇺🇲 美国节点"

// 交易组可选节点（按需增删，名字必须与配置里的 outbound tag 一致）
const TRADING_SELECTOR_OPTIONS = [
  "🇺🇲 美国节点",
  "🌏️Main Proxy",
  "♾️Auto Select",
  "🏠 家宽节点",
  "🇯🇵 日本节点",
  "🇭🇰 香港节点",
  "🇸🇬 新加坡节点",
  "🇹🇼 台湾节点",
  "🇰🇷 韩国节点",
  "Direct"
]

// ---------- 交易域名 ----------
const TRADING_DOMAINS = [
  // ATAS 订单流软件
  "atas.net",
  "help.atas.net",
  "my.atas.net",

  // Rithmic 期货数据源
  "rithmic.com",
  "rithmic.net",
  "rprotocol.rithmic.com",
  "rituz00100.rithmic.com",

  // CQG 期货数据源
  "cqg.com",
  "api.cqg.com",
  "cmsapi.cqg.com",
  "demoapi.cqg.com",
  "democmsapi.cqg.com",
  "cqgtrader.com",
  "demo.cqgtrader.com",
  "fixapi.cqgtrader.com",
  "europe.cqgtrader.com",
  "au.cqgtrader.com",
  "tokyo.cqgtrader.com",
  "sng.cqgtrader.com",
  "taiwan.cqgtrader.com",
  "shanghai.cqgchina.com",

  // Tradovate / NinjaTrader
  "tradovate.com",
  "tradovateapi.com",
  "live.tradovateapi.com",
  "demo.tradovateapi.com",
  "md.tradovateapi.com",
  "md-demo.tradovateapi.com",
  "replay.tradovateapi.com",
  "trader.tradovate.com",
  "dashboards.tradovate.com",
  "ninjatrader.com",
  "web.ninjatrader.com",
  "docs.ninjatrader.com",
  "partner.ninjatrader.com",

  // IQFeed / DTN
  "iqfeed.net",
  "login.interquote.com",
  "dtn.com",
  "iqhelp.dtn.com",

  // Interactive Brokers (IBKR / TWS)
  "interactivebrokers.com",
  "interactivebrokers.co.uk",
  "interactivebrokers.hk",
  "ibkr.com",
  "ibllc.com",
  "ndc1.ibllc.com",
  "ndc1-hb1.ibllc.com",
  "ndc1-hb2.ibllc.com",
  "cdc1.ibllc.com",
  "cdc1-hb1.ibllc.com",
  "cdc1-hb2.ibllc.com",
  "zdc1.ibllc.com",
  "zdc1-hb1.ibllc.com",
  "zdc1-hb2.ibllc.com",
  "hdc1.ibllc.com",
  "hdc1-hb1.ibllc.com",
  "hdc1-hb2.ibllc.com",
  "sdc1.ibllc.com",
  "sdc1-hb1.ibllc.com",
  "sdc1-hb2.ibllc.com",

  // TradingView
  "tradingview.com",
  "tradingview-widget.com",
  "tradingviewstore.com",

  // 其他交易平台 / 数据源
  "bytick.com",
  "bybit.com",
  "ironbeam.com",
  "tradestation.com",
  "tradelocker.com",
  "projectx.com",
  "matchtrader.com",
  "tradier.com",
  "ctrader.com",
  "sierrachart.com",
  "ampfutures.com",
  "topstep.com",
  "apextraderfunding.com",
  "takeprofit.com",
  "myfundedfutures.com"
]

// ---------- IQFeed 固定 IP（DNS 解析不全，必须走 IP 规则）----------
const TRADING_IP_CIDR = [
  "66.112.149.138/32",
  "66.112.149.150/32",
  "66.112.149.202/32",
  "66.112.149.225/32"
]

// ---------- 初始化容器 ----------
config.dns = config.dns || {}
config.dns.servers = Array.isArray(config.dns.servers) ? config.dns.servers : []
config.dns.rules = Array.isArray(config.dns.rules) ? config.dns.rules : []

config.route = config.route || {}
config.route.rules = Array.isArray(config.route.rules) ? config.route.rules : []

config.outbounds = Array.isArray(config.outbounds) ? config.outbounds : []

function mergeUnique(arr, items) {
  const set = new Set(Array.isArray(arr) ? arr : [])
  for (const item of items) set.add(item)
  return [...set]
}

// ============================================================
// 1. 独立的 DNS 服务器（不碰现有的 DNS-DIRECT）
// ============================================================
const hasTradingDns = config.dns.servers.some(s => s && s.tag === TRADING_DNS_TAG)
if (!hasTradingDns) {
  config.dns.servers.push({
    type: "https",
    tag: TRADING_DNS_TAG,
    server: "dns.alidns.com",
    server_port: 443,
    domain_resolver: "DNS-RESOLVER",
    detour: "Direct"
  })
}

// ============================================================
// 2. 独立的 DNS 规则（单独一条，不 merge 进别人的规则）
// ============================================================
let tradingDnsRule = config.dns.rules.find(r =>
  r && r.action === 'route' && r.server === TRADING_DNS_TAG
)

if (tradingDnsRule) {
  tradingDnsRule.domain_suffix = mergeUnique(tradingDnsRule.domain_suffix, TRADING_DOMAINS)
} else {
  config.dns.rules.unshift({
    domain_suffix: [...TRADING_DOMAINS],
    action: "route",
    server: TRADING_DNS_TAG
  })
}

// ============================================================
// 3. 🎯Trading 出站选择器
// ============================================================
const existingTradingOutbound = config.outbounds.find(o => o && o.tag === TRADING_OUTBOUND)

if (existingTradingOutbound) {
  existingTradingOutbound.type = "selector"
  existingTradingOutbound.outbounds = mergeUnique(
    TRADING_SELECTOR_OPTIONS,
    existingTradingOutbound.outbounds || []
  )
  if (!existingTradingOutbound.default) {
    existingTradingOutbound.default = TRADING_DEFAULT
  }
} else {
  config.outbounds.unshift({
    tag: TRADING_OUTBOUND,
    type: "selector",
    outbounds: [...TRADING_SELECTOR_OPTIONS],
    default: TRADING_DEFAULT
  })
}

// ============================================================
// 4. 路由规则：交易域名 → 🎯Trading（最高优先级）
// ============================================================
let tradingDomainRule = config.route.rules.find(r =>
  r && r.action === 'route' && r.outbound === TRADING_OUTBOUND && Array.isArray(r.domain_suffix)
)

if (tradingDomainRule) {
  tradingDomainRule.domain_suffix = mergeUnique(tradingDomainRule.domain_suffix, TRADING_DOMAINS)
} else {
  config.route.rules.unshift({
    domain_suffix: [...TRADING_DOMAINS],
    action: "route",
    outbound: TRADING_OUTBOUND
  })
}

// ============================================================
// 5. 路由规则：IQFeed 固定 IP → 🎯Trading
// ============================================================
let tradingIpRule = config.route.rules.find(r =>
  r && r.action === 'route' && r.outbound === TRADING_OUTBOUND && Array.isArray(r.ip_cidr)
)

if (tradingIpRule) {
  tradingIpRule.ip_cidr = mergeUnique(tradingIpRule.ip_cidr, TRADING_IP_CIDR)
} else {
  const domainRuleIdx = config.route.rules.findIndex(r =>
    r && r.action === 'route' && r.outbound === TRADING_OUTBOUND && Array.isArray(r.domain_suffix)
  )
  const ipRule = {
    ip_cidr: [...TRADING_IP_CIDR],
    action: "route",
    outbound: TRADING_OUTBOUND
  }
  if (domainRuleIdx >= 0) {
    config.route.rules.splice(domainRuleIdx + 1, 0, ipRule)
  } else {
    config.route.rules.unshift(ipRule)
  }
}

$content = JSON.stringify(config, null, 2)
