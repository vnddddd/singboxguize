const config = JSON.parse($content ?? $files?.[0] ?? '{}')

if (!config || typeof config !== 'object' || Array.isArray(config)) {
  throw new Error('输入内容不是有效的 JSON 对象')
}

config.outbounds = [
  {
    "type": "selector",
    "tag": "🌏️Main Proxy",
    "outbounds": [
      "♾️Auto Select",
      "🏠 家宽节点",
      "🇯🇵 日本节点",
      "🇭🇰 香港节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇰🇷 韩国节点",
      "🇺🇲 美国节点",
      "Direct"
    ],
    "default": "♾️Auto Select"
  },
  {
    "tag": "🐸入口节点",
    "type": "selector",
    "outbounds": [
      "🇭🇰 香港节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇰🇷 韩国节点",
      "🇺🇲 美国节点"
    ]
  },
  {
    "type": "selector",
    "tag": "🏠 家宽节点",
    "interrupt_exist_connections": true,
    "outbounds": []
  },
  {
    "tag": "🇭🇰 香港节点",
    "type": "selector",
    "outbounds": []
  },
  {
    "tag": "🇯🇵 日本节点",
    "type": "selector",
    "outbounds": []
  },
  {
    "tag": "🇸🇬 新加坡节点",
    "type": "selector",
    "outbounds": []
  },
  {
    "tag": "🇹🇼 台湾节点",
    "type": "selector",
    "outbounds": []
  },
  {
    "tag": "🇰🇷 韩国节点",
    "type": "selector",
    "outbounds": []
  },
  {
    "tag": "🇺🇲 美国节点",
    "type": "selector",
    "outbounds": []
  },
  {
    "tag": "🇨🇳China Services",
    "type": "selector",
    "outbounds": [
      "🌏️Main Proxy",
      "🏠 家宽节点",
      "🇯🇵 日本节点",
      "🇭🇰 香港节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇰🇷 韩国节点",
      "🇺🇲 美国节点",
      "Direct"
    ],
    "default": "Direct"
  },
  {
    "tag": "🍎Apple",
    "type": "selector",
    "outbounds": [
      "🌏️Main Proxy",
      "🏠 家宽节点",
      "🇯🇵 日本节点",
      "🇭🇰 香港节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇰🇷 韩国节点",
      "🇺🇲 美国节点"
    ],
    "default": "🌏️Main Proxy"
  },
  {
    "tag": "🔍Google",
    "type": "selector",
    "outbounds": [
      "🌏️Main Proxy",
      "🏠 家宽节点",
      "🇯🇵 日本节点",
      "🇭🇰 香港节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇰🇷 韩国节点",
      "🇺🇲 美国节点"
    ],
    "default": "🌏️Main Proxy"
  },
  {
    "tag": "💻Microsoft",
    "type": "selector",
    "outbounds": [
      "🌏️Main Proxy",
      "🏠 家宽节点",
      "🇯🇵 日本节点",
      "🇭🇰 香港节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇰🇷 韩国节点",
      "🇺🇲 美国节点"
    ],
    "default": "🌏️Main Proxy"
  },
  {
    "tag": "🤖AI",
    "type": "selector",
    "outbounds": [
      "🌏️Main Proxy",
      "🏠 家宽节点",
      "🇯🇵 日本节点",
      "🇭🇰 香港节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇰🇷 韩国节点",
      "🇺🇲 美国节点"
    ],
    "default": "🌏️Main Proxy"
  },
  {
    "tag": "🌸Bahamut",
    "type": "selector",
    "outbounds": [
      "🌏️Main Proxy",
      "🏠 家宽节点",
      "🇯🇵 日本节点",
      "🇭🇰 香港节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇰🇷 韩国节点",
      "🇺🇲 美国节点"
    ],
    "default": "🌏️Main Proxy"
  },
  {
    "tag": "📺Bilibili",
    "type": "selector",
    "outbounds": [
      "🌏️Main Proxy",
      "🏠 家宽节点",
      "🇯🇵 日本节点",
      "🇭🇰 香港节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇰🇷 韩国节点",
      "🇺🇲 美国节点",
      "Direct"
    ],
    "default": "Direct"
  },
  {
    "tag": "🎙️Discord",
    "type": "selector",
    "outbounds": [
      "🌏️Main Proxy",
      "🏠 家宽节点",
      "🇯🇵 日本节点",
      "🇭🇰 香港节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇰🇷 韩国节点",
      "🇺🇲 美国节点"
    ],
    "default": "🌏️Main Proxy"
  },
  {
    "tag": "🎨Pixiv",
    "type": "selector",
    "outbounds": [
      "🌏️Main Proxy",
      "🏠 家宽节点",
      "🇯🇵 日本节点",
      "🇭🇰 香港节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇰🇷 韩国节点",
      "🇺🇲 美国节点"
    ],
    "default": "🌏️Main Proxy"
  },
  {
    "tag": "✈️Telegram",
    "type": "selector",
    "outbounds": [
      "🌏️Main Proxy",
      "🏠 家宽节点",
      "🇯🇵 日本节点",
      "🇭🇰 香港节点",
      "🇸🇬 新加坡节点",
      "🇹🇼 台湾节点",
      "🇰🇷 韩国节点",
      "🇺🇲 美国节点"
    ],
    "default": "🌏️Main Proxy"
  },
  {
    "tag": "♾️Auto Select",
    "type": "urltest",
    "outbounds": [],
    "url": "https://cp.cloudflare.com"
  },
  {
    "type": "direct",
    "tag": "Direct",
    "domain_resolver": "DNS-DIRECT"
  }
]

$content = JSON.stringify(config, null, 2)
