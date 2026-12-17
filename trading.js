// ============================================================
// sing-box 交易专用代理组（独立脚本）
// 作者: vnddddd
// 用途: 新增 🎯Trading 代理组 + 对应 DNS/路由规则
//       交易流量与 DNS 查询同出口，避免 DNS 泄露
// 幂等: 重复执行不会重复添加
// ============================================================

const config = JSON.parse($content ?? $files?.[0] ?? '{}')

if (!config || typeof config !== 'object' || Array.isArray(config)) {
  throw new Error('输入内容不是有效的 JSON 对象')
}

// ---------- 可调参数 ----------
const TRADING_OUTBOUND = "🎯Trading"
const TRADING_DNS_TAG = "DNS-TRADING"

// 交易组可选节点（按需增删，名字必须与配置里已有的 outbound tag 一致）
// 基础选项（真实节点会在后面自动从 🌏️Main Proxy 复制过来）
const TRADING_SELECTOR_OPTIONS = [
  "🌏️Main Proxy",
  "Direct"
]

// ---------- 交易域名 ----------
const TRADING_DOMAINS = [
  // ATAS 订单流（orderflowtrading.net 是它的更新/主站域名）
  "atas.net",
  "help.atas.net",
  "my.atas.net",
  "orderflowtrading.net",
  "updates.orderflowtrading.net",

  // Quantower（订单流/专业交易平台）
  "quantower.com",
  "www.quantower.com",
  "api.quantower.com",
  "updates.quantower.com",
  "mirror1.updates.quantower.com",
  "mirror2.updates.quantower.com",
  "mirror3.updates.quantower.com",
  "accounts.quantower.com",
  "license.accounts.quantower.com",
  "licence.accounts.quantower.com",
  "identity.accounts.quantower.com",
  "telemetry.accounts.quantower.com",
  "community.quantower.com",
  "help.quantower.com",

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

  // Interactive Brokers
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

// ---------- 交易软件进程名（IP 直连时靠这个兜底）----------
const TRADING_PROCESS_NAMES = [
  // ATAS 订单流（OFT.Platform.exe 是它的主进程）
  "OFT.Platform.exe",
  "OFT.Platform.Updater.exe",
  // Quantower（真实进程是 Starter.exe，不是 Quantower.exe）
  "Starter.exe",
  "Console.StarterNew.exe",
  "Quantower.exe",
  "Quantower.Updater.exe",
  "ATAS.exe",
  "ATAS.Updater.exe",
  // NinjaTrader
  "NinjaTrader.exe",
  "NinjaTrader.Client.exe",
  // Tradovate
  "Tradovate.exe",
  // cTrader
  "cTrader.exe",
  // Sierra Chart
  "SierraChart.exe",
  // MultiCharts
  "MultiCharts64.exe",
  "MultiCharts.exe",
  // Quantower
  "Quantower.exe",
  // Bookmap
  "bookmap.exe",
  // TradeStation
  "TradeStation.exe",
  // Thinkorswim
  "thinkorswim.exe",
  // IQFeed
  "iqconnect.exe",
  // Rithmic
  "R | Trader.exe",
  "R Trader Pro.exe"
]

// ---------- 交易服务器固定 IP（域名嗅探不到时的兜底）----------
const TRADING_IP_CIDR = [
  "66.112.149.138/32",
  "66.112.149.150/32",
  "66.112.149.202/32",
  "66.112.149.225/32",
  // Rithmic 数据节点（IP 直连，无域名）
  "208.97.247.103/32",
  "38.98.144.228/32",
  "128.177.47.162/32",
  "38.65.210.66/32",
  "38.65.202.203/32",
  // ATAS 数据服务器 r2.atas.net / my.atas.net
  "65.21.32.251/32",
  "168.119.231.223/32"
]

// ---------- 初始化 ----------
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
// 1. 新增 🎯Trading 出站组（放在最前）
// ============================================================
const existingTradingOutbound = config.outbounds.find(o => o && o.tag === TRADING_OUTBOUND)

if (existingTradingOutbound) {
  existingTradingOutbound.type = "selector"
  existingTradingOutbound.outbounds = mergeUnique(
    TRADING_SELECTOR_OPTIONS,
    existingTradingOutbound.outbounds || []
  )
  if (!existingTradingOutbound.default) {
    existingTradingOutbound.default = TRADING_SELECTOR_OPTIONS[0]
  }
} else {
  const tradingOutbound = {
    tag: TRADING_OUTBOUND,
    type: "selector",
    outbounds: [...TRADING_SELECTOR_OPTIONS],
    default: TRADING_SELECTOR_OPTIONS[0]
  }
  // 插到 🌏️Main Proxy 之后（第二个位置），不占第一位
  const mainProxyIdx = config.outbounds.findIndex(o => o && o.tag === "🌏️Main Proxy")
  const insertAt = mainProxyIdx >= 0 ? mainProxyIdx + 1 : 1
  config.outbounds.splice(insertAt, 0, tradingOutbound)
}

// ============================================================
// 1.5 让 🎯Trading 继承 🌏️Main Proxy 的全部节点
//     （template.js 只往已存在的组插节点，
//       且它是按 outbound 参数里的 🕳ℹ️🎯Trading 规则插的，
//       但我们的组是脚本新建的，需手动同步节点列表）
// ============================================================
const mainProxy = config.outbounds.find(o => o && o.tag === "🌏️Main Proxy")
if (mainProxy && Array.isArray(mainProxy.outbounds)) {
  const trading = config.outbounds.find(o => o && o.tag === TRADING_OUTBOUND)
  if (trading) {
    // 保留原有选项（Main Proxy / Direct），追加主代理里的真实节点
    const extraNodes = mainProxy.outbounds.filter(t =>
      t !== "🌏️Main Proxy" && t !== TRADING_OUTBOUND
    )
    trading.outbounds = mergeUnique(trading.outbounds || [], extraNodes)
  }
}

// ============================================================
// 2. 独立的 DNS 服务器，detour 指向 🎯Trading
//    （与交易流量同出口，防止 DNS 泄露）
// ============================================================
const hasTradingDns = config.dns.servers.some(s => s && s.tag === TRADING_DNS_TAG)
if (!hasTradingDns) {
  config.dns.servers.push({
    type: "https",
    tag: TRADING_DNS_TAG,
    server: "cloudflare-dns.com",
    server_port: 443,
    domain_resolver: "DNS-RESOLVER",
    detour: TRADING_OUTBOUND
  })
} else {
  const dnsServer = config.dns.servers.find(s => s && s.tag === TRADING_DNS_TAG)
  dnsServer.detour = TRADING_OUTBOUND
}

// ============================================================
// 3. DNS 规则：交易域名 → DNS-TRADING（最高优先级）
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
// 4. 路由规则：交易域名 / IP / 进程 → 🎯Trading
//
// ⚠️ 关键：必须放在 sniff 规则**之后**！
//    sing-box 规则按顺序匹配，走 TUN 的 IP 直连流量在 sniff 之前
//    没有 domain（sniff 之后才会被填上），所以域名规则放在前面
//    永远匹配不到，最后掉到 final 走主代理。
// ============================================================
let mergedDomains = [...TRADING_DOMAINS]
let mergedIps = [...TRADING_IP_CIDR]
let mergedProcs = [...TRADING_PROCESS_NAMES]

// 先摘掉旧的交易规则（可能位置不对），把内容并进新列表
const keptRules = []
for (const r of config.route.rules) {
  if (
    r && r.action === 'route' && r.outbound === TRADING_OUTBOUND &&
    (Array.isArray(r.domain_suffix) || Array.isArray(r.ip_cidr) || Array.isArray(r.process_name))
  ) {
    if (Array.isArray(r.domain_suffix)) mergedDomains = mergeUnique(mergedDomains, r.domain_suffix)
    if (Array.isArray(r.ip_cidr)) mergedIps = mergeUnique(mergedIps, r.ip_cidr)
    if (Array.isArray(r.process_name)) mergedProcs = mergeUnique(mergedProcs, r.process_name)
    continue
  }
  keptRules.push(r)
}

// 找 sniff 规则的位置，交易规则插到它后面
const sniffIdx = keptRules.findIndex(r => r && r.action === 'sniff')
const insertAt = sniffIdx >= 0 ? sniffIdx + 1 : 0

keptRules.splice(
  insertAt,
  0,
  {
    process_name: [...mergedProcs],
    action: "route",
    outbound: TRADING_OUTBOUND
  },
  {
    domain_suffix: [...mergedDomains],
    action: "route",
    outbound: TRADING_OUTBOUND
  },
  {
    ip_cidr: [...mergedIps],
    action: "route",
    outbound: TRADING_OUTBOUND
  }
)

config.route.rules = keptRules

$content = JSON.stringify(config, null, 2)
