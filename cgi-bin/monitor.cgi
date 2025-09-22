#!/bin/sh

# 实时监控数据CGI脚本
# 提供图表数据和历史趋势

echo "Content-Type: application/json"
echo "Cache-Control: no-cache"
echo ""

# 获取查询参数
QUERY_STRING_DECODED=$(echo "$QUERY_STRING" | sed 's/+/ /g; s/%20/ /g')
TYPE=$(echo "$QUERY_STRING_DECODED" | grep -o 'type=[^&]*' | cut -d'=' -f2)
PERIOD=$(echo "$QUERY_STRING_DECODED" | grep -o 'period=[^&]*' | cut -d'=' -f2)

# 默认值
TYPE=${TYPE:-"realtime"}
PERIOD=${PERIOD:-"1h"}

# 生成模拟的历史数据
generate_cpu_data() {
    echo "["
    for i in $(seq 1 20); do
        value=$((10 + RANDOM % 30))
        timestamp=$(($(date +%s) - (20-i)*60))
        echo "        {\"timestamp\": $timestamp, \"value\": $value}"
        if [ $i -lt 20 ]; then echo ","; fi
    done
    echo "    ]"
}

generate_memory_data() {
    echo "["
    for i in $(seq 1 20); do
        value=$((20 + RANDOM % 40))
        timestamp=$(($(date +%s) - (20-i)*60))
        echo "        {\"timestamp\": $timestamp, \"value\": $value}"
        if [ $i -lt 20 ]; then echo ","; fi
    done
    echo "    ]"
}

generate_network_data() {
    echo "["
    for i in $(seq 1 20); do
        rx_value=$((RANDOM % 1000))
        tx_value=$((RANDOM % 800))
        timestamp=$(($(date +%s) - (20-i)*60))
        echo "        {\"timestamp\": $timestamp, \"rx\": $rx_value, \"tx\": $tx_value}"
        if [ $i -lt 20 ]; then echo ","; fi
    done
    echo "    ]"
}

# 根据类型返回不同的数据
case "$TYPE" in
    "cpu")
        cat << EOF
{
    "status": "success",
    "data": {
        "type": "cpu",
        "period": "$PERIOD",
        "unit": "%",
        "current": $((10 + RANDOM % 30)),
        "history": $(generate_cpu_data)
    }
}
EOF
        ;;
    "memory")
        cat << EOF
{
    "status": "success",
    "data": {
        "type": "memory",
        "period": "$PERIOD",
        "unit": "%",
        "current": $((20 + RANDOM % 40)),
        "history": $(generate_memory_data)
    }
}
EOF
        ;;
    "network")
        cat << EOF
{
    "status": "success",
    "data": {
        "type": "network",
        "period": "$PERIOD",
        "unit": "KB/s",
        "current": {
            "rx": $((RANDOM % 1000)),
            "tx": $((RANDOM % 800))
        },
        "history": $(generate_network_data)
    }
}
EOF
        ;;
    *)
        # 实时数据
        CPU_CURRENT=$((10 + RANDOM % 30))
        MEM_CURRENT=$((20 + RANDOM % 40))
        TEMP_CURRENT=$((35 + RANDOM % 20))
        DISK_CURRENT=$((30 + RANDOM % 30))
        
        cat << EOF
{
    "status": "success",
    "data": {
        "type": "realtime",
        "timestamp": $(date +%s),
        "metrics": {
            "cpu": {
                "value": $CPU_CURRENT,
                "unit": "%",
                "status": "$([ $CPU_CURRENT -gt 80 ] && echo "warning" || echo "normal")"
            },
            "memory": {
                "value": $MEM_CURRENT,
                "unit": "%",
                "status": "$([ $MEM_CURRENT -gt 80 ] && echo "warning" || echo "normal")"
            },
            "temperature": {
                "value": $TEMP_CURRENT,
                "unit": "°C",
                "status": "$([ $TEMP_CURRENT -gt 70 ] && echo "warning" || echo "normal")"
            },
            "disk": {
                "value": $DISK_CURRENT,
                "unit": "%",
                "status": "$([ $DISK_CURRENT -gt 80 ] && echo "warning" || echo "normal")"
            }
        }
    }
}
EOF
        ;;
esac
