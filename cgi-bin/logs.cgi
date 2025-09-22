#!/bin/sh

# OpenWrt日志查询CGI脚本
# 支持系统日志、内核日志、服务日志的查询和过滤

echo "Content-Type: application/json"
echo "Cache-Control: no-cache"
echo ""

# 获取查询参数
QUERY_STRING_DECODED=$(echo "$QUERY_STRING" | sed 's/+/ /g; s/%20/ /g')
LEVEL=$(echo "$QUERY_STRING_DECODED" | grep -o 'level=[^&]*' | cut -d'=' -f2)
RANGE=$(echo "$QUERY_STRING_DECODED" | grep -o 'range=[^&]*' | cut -d'=' -f2)
SOURCE=$(echo "$QUERY_STRING_DECODED" | grep -o 'source=[^&]*' | cut -d'=' -f2)

# 默认参数
LEVEL=${LEVEL:-"info"}
RANGE=${RANGE:-"24h"}
SOURCE=${SOURCE:-"system"}

# OpenWrt日志获取函数
get_system_logs() {
    local level=$1
    local lines=${2:-50}
    
    # 从logread获取系统日志
    if command -v logread >/dev/null 2>&1; then
        case "$level" in
            "error"|"err")
                logread | grep -i "error\|err\|fail" | tail -n $lines
                ;;
            "warning"|"warn")
                logread | grep -i "warn\|warning" | tail -n $lines
                ;;
            "info")
                logread | grep -v -i "debug" | tail -n $lines
                ;;
            "debug")
                logread | tail -n $lines
                ;;
            *)
                logread | tail -n $lines
                ;;
        esac
    else
        # 备用：从dmesg获取内核日志
        dmesg | tail -n $lines
    fi
}

# 获取网络日志
get_network_logs() {
    local lines=${1:-20}
    
    # 检查网络相关日志
    if [ -f /var/log/messages ]; then
        grep -i "network\|dhcp\|wifi\|eth\|wan\|lan" /var/log/messages | tail -n $lines
    else
        logread | grep -i "network\|dhcp\|wifi\|eth\|wan\|lan" | tail -n $lines
    fi
}

# 获取WiFi日志
get_wifi_logs() {
    local lines=${1:-20}
    
    logread | grep -i "wifi\|wlan\|hostapd\|wpa" | tail -n $lines
}

# 获取防火墙日志
get_firewall_logs() {
    local lines=${1:-20}
    
    logread | grep -i "firewall\|iptables\|DROP\|ACCEPT" | tail -n $lines
}

# 格式化日志为JSON数组
format_logs_json() {
    local logs="$1"
    
    echo "["
    echo "$logs" | while IFS= read -r line; do
        if [ -n "$line" ]; then
            # 转义JSON特殊字符
            escaped_line=$(echo "$line" | sed 's/\\/\\\\/g; s/"/\\"/g')
            echo "        \"$escaped_line\","
        fi
    done | sed '$ s/,$//'  # 移除最后一个逗号
    echo "    ]"
}

# 统计日志级别
count_log_levels() {
    local logs="$1"
    
    ERROR_COUNT=$(echo "$logs" | grep -ci "error\|err\|fail" || echo "0")
    WARNING_COUNT=$(echo "$logs" | grep -ci "warn\|warning" || echo "0")
    INFO_COUNT=$(echo "$logs" | grep -ci "info\|notice" || echo "0")
    DEBUG_COUNT=$(echo "$logs" | grep -ci "debug" || echo "0")
}

# 根据来源获取日志
case "$SOURCE" in
    "network")
        LOGS=$(get_network_logs 30)
        ;;
    "wifi")
        LOGS=$(get_wifi_logs 30)
        ;;
    "firewall")
        LOGS=$(get_firewall_logs 30)
        ;;
    "kernel")
        LOGS=$(dmesg | tail -n 50)
        ;;
    *)
        LOGS=$(get_system_logs "$LEVEL" 50)
        ;;
esac

# 统计日志
count_log_levels "$LOGS"
TOTAL_LINES=$(echo "$LOGS" | wc -l)

# 生成JSON响应
cat << EOF
{
    "status": "success",
    "data": {
        "logs": $(format_logs_json "$LOGS"),
        "total": $TOTAL_LINES,
        "level": "$LEVEL",
        "source": "$SOURCE",
        "range": "$RANGE",
        "stats": {
            "error_count": $(echo "$filtered_logs" | grep -c "ERROR" || echo 0),
            "warning_count": $(echo "$filtered_logs" | grep -c "WARNING" || echo 0),
            "info_count": $(echo "$filtered_logs" | grep -c "INFO" || echo 0)
        }
    }
}
EOF
