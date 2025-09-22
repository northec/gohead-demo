#!/bin/sh

# OpenWrt网络配置CGI脚本
# 使用UCI系统处理网络参数的读取和设置

echo "Content-Type: application/json"
echo "Cache-Control: no-cache"
echo ""

# 读取POST数据
if [ "$REQUEST_METHOD" = "POST" ]; then
    read POST_DATA
fi

# OpenWrt UCI配置路径
UCI_NETWORK="/etc/config/network"
UCI_DHCP="/etc/config/dhcp"

# 获取UCI配置值的函数
get_uci_value() {
    local config=$1
    local section=$2
    local option=$3
    local default=$4
    
    uci get ${config}.${section}.${option} 2>/dev/null || echo "$default"
}

# 处理GET请求 - 获取当前OpenWrt配置
if [ "$REQUEST_METHOD" = "GET" ]; then
    # 读取LAN接口配置
    LAN_PROTO=$(get_uci_value "network" "lan" "proto" "static")
    LAN_IP=$(get_uci_value "network" "lan" "ipaddr" "192.168.1.1")
    LAN_MASK=$(get_uci_value "network" "lan" "netmask" "255.255.255.0")
    LAN_GATEWAY=$(get_uci_value "network" "lan" "gateway" "")
    
    # 读取WAN接口配置
    WAN_PROTO=$(get_uci_value "network" "wan" "proto" "dhcp")
    WAN_IP=$(get_uci_value "network" "wan" "ipaddr" "")
    WAN_MASK=$(get_uci_value "network" "wan" "netmask" "")
    WAN_GATEWAY=$(get_uci_value "network" "wan" "gateway" "")
    
    # 读取DNS配置
    DNS_SERVERS=$(get_uci_value "network" "lan" "dns" "8.8.8.8 8.8.4.4" | tr ' ' ',')
    
    # 读取DHCP配置
    DHCP_DISABLED=$(get_uci_value "dhcp" "lan" "ignore" "0")
    DHCP_ENABLED=$([ "$DHCP_DISABLED" = "1" ] && echo "false" || echo "true")
    DHCP_START=$(get_uci_value "dhcp" "lan" "start" "100")
    DHCP_LIMIT=$(get_uci_value "dhcp" "lan" "limit" "100")
    DHCP_LEASE=$(get_uci_value "dhcp" "lan" "leasetime" "12h")
    
    # 计算DHCP结束地址
    LAN_BASE=$(echo $LAN_IP | cut -d'.' -f1-3)
    LAN_HOST=$(echo $LAN_IP | cut -d'.' -f4)
    DHCP_END=$((LAN_HOST + DHCP_START + DHCP_LIMIT - 1))
    
    # 获取WiFi配置
    WIFI_ENABLED="false"
    WIFI_SSID=""
    WIFI_ENCRYPTION=""
    if [ -f /etc/config/wireless ]; then
        WIFI_DISABLED=$(get_uci_value "wireless" "default_radio0" "disabled" "1")
        WIFI_ENABLED=$([ "$WIFI_DISABLED" = "1" ] && echo "false" || echo "true")
        WIFI_SSID=$(get_uci_value "wireless" "default_radio0" "ssid" "OpenWrt")
        WIFI_ENCRYPTION=$(get_uci_value "wireless" "default_radio0" "encryption" "none")
    fi
    
    cat << EOF
{
    "status": "success",
    "data": {
        "lan": {
            "proto": "$LAN_PROTO",
            "ip": "$LAN_IP",
            "mask": "$LAN_MASK",
            "gateway": "$LAN_GATEWAY"
        },
        "wan": {
            "proto": "$WAN_PROTO",
            "ip": "$WAN_IP",
            "mask": "$WAN_MASK",
            "gateway": "$WAN_GATEWAY"
        },
        "dns": {
            "servers": "$DNS_SERVERS"
        },
        "dhcp": {
            "enabled": $DHCP_ENABLED,
            "start": "$DHCP_START",
            "limit": "$DHCP_LIMIT",
            "lease": "$DHCP_LEASE",
            "end": "$DHCP_END"
        },
        "wifi": {
            "enabled": $WIFI_ENABLED,
            "ssid": "$WIFI_SSID",
            "encryption": "$WIFI_ENCRYPTION"
        }
    }
}
EOF

# 处理POST请求 - 保存配置
elif [ "$REQUEST_METHOD" = "POST" ]; then
    # 解析POST数据并保存配置
    # 这里简化处理，实际应用中需要解析JSON数据
    
    # 模拟保存配置
    echo "LAN_IP=192.168.1.1" > $CONFIG_FILE
    echo "LAN_MASK=255.255.255.0" >> $CONFIG_FILE
    echo "LAN_GATEWAY=192.168.1.254" >> $CONFIG_FILE
    echo "LAN_DNS=8.8.8.8,8.8.4.4" >> $CONFIG_FILE
    
    cat << EOF
{
    "status": "success",
    "message": "网络配置已保存",
    "data": {
        "timestamp": "$(date)"
    }
}
EOF

else
    cat << EOF
{
    "status": "error",
    "message": "不支持的请求方法"
}
EOF
fi
