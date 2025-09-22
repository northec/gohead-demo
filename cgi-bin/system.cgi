#!/bin/sh

# OpenWrt系统操作CGI脚本
# 处理系统级操作：重启、配置导出、恢复出厂设置、固件升级等

echo "Content-Type: application/json"
echo "Cache-Control: no-cache"
echo ""

# 获取查询参数
QUERY_STRING_DECODED=$(echo "$QUERY_STRING" | sed 's/+/ /g; s/%20/ /g')
ACTION=$(echo "$QUERY_STRING_DECODED" | grep -o 'action=[^&]*' | cut -d'=' -f2)

# OpenWrt系统信息
get_system_info() {
    BOARD=$(cat /tmp/sysinfo/board_name 2>/dev/null || echo "unknown")
    MODEL=$(cat /tmp/sysinfo/model 2>/dev/null || echo "OpenWrt Device")
    RELEASE=$(cat /etc/openwrt_release 2>/dev/null | grep DISTRIB_RELEASE | cut -d"'" -f2 || echo "Unknown")
    REVISION=$(cat /etc/openwrt_release 2>/dev/null | grep DISTRIB_REVISION | cut -d"'" -f2 || echo "Unknown")
}

# 根据操作类型执行相应功能
case "$ACTION" in
    "reboot")
        # 系统重启
        cat << EOF
{
    "status": "success",
    "message": "系统重启指令已发送",
    "data": {
        "action": "reboot",
        "timestamp": $(date +%s),
        "estimated_time": "60秒"
    }
}
EOF
        # OpenWrt重启命令
        (sleep 3 && /sbin/reboot) &
        ;;
        
    "export_config")
        # 导出OpenWrt配置
        BACKUP_FILE="/tmp/backup-$(date +%Y%m%d_%H%M%S).tar.gz"
        
        # 使用sysupgrade备份配置
        sysupgrade -b "$BACKUP_FILE" 2>/dev/null
        
        if [ -f "$BACKUP_FILE" ]; then
            FILESIZE=$(ls -lh "$BACKUP_FILE" | awk '{print $5}')
            cat << EOF
{
    "status": "success", 
    "message": "配置导出成功",
    "data": {
        "action": "export_config",
        "filename": "$(basename $BACKUP_FILE)",
        "size": "$FILESIZE",
        "path": "$BACKUP_FILE",
        "includes": ["network", "wireless", "dhcp", "firewall", "system"]
    }
}
EOF
        else
            cat << EOF
{
    "status": "error",
    "message": "配置导出失败",
    "data": {
        "action": "export_config",
        "error": "无法创建备份文件"
    }
}
EOF
        fi
        ;;
        
    "reset_config")
        # OpenWrt恢复出厂设置
        cat << EOF
{
    "status": "success",
    "message": "正在恢复出厂设置...",
    "data": {
        "action": "reset_config",
        "timestamp": $(date +%s),
        "warning": "设备将重启并恢复到出厂状态"
    }
}
EOF
        # OpenWrt恢复出厂设置
        (sleep 3 && firstboot -y && /sbin/reboot) &
        ;;
        
    "upgrade_firmware")
        # 固件升级准备
        get_system_info
        cat << EOF
{
    "status": "success",
    "message": "固件升级系统就绪",
    "data": {
        "action": "upgrade_firmware",
        "current_version": "$RELEASE",
        "current_revision": "$REVISION",
        "board": "$BOARD",
        "model": "$MODEL",
        "upgrade_path": "/tmp/firmware.bin",
        "max_size": "$(df /tmp | awk 'NR==2{print $4}')KB"
    }
}
EOF
        ;;
        
    "system_info")
        # 获取详细系统信息
        get_system_info
        UPTIME=$(cat /proc/uptime | awk '{print int($1)}')
        LOAD=$(cat /proc/loadavg | awk '{print $1","$2","$3}')
        
        cat << EOF
{
    "status": "success",
    "message": "系统信息获取成功",
    "data": {
        "action": "system_info",
        "board": "$BOARD",
        "model": "$MODEL",
        "release": "$RELEASE",
        "revision": "$REVISION",
        "kernel": "$(uname -r)",
        "uptime": $UPTIME,
        "load": "$LOAD",
        "timestamp": $(date +%s)
    }
}
EOF
        ;;
        
    "restart_network")
        # 重启网络服务
        cat << EOF
{
    "status": "success",
    "message": "网络服务重启中...",
    "data": {
        "action": "restart_network",
        "timestamp": $(date +%s),
        "estimated_time": "10秒"
    }
}
EOF
        # 重启网络
        (/etc/init.d/network restart) &
        ;;
        
    "restart_wifi")
        # 重启WiFi
        cat << EOF
{
    "status": "success",
    "message": "WiFi服务重启中...",
    "data": {
        "action": "restart_wifi",
        "timestamp": $(date +%s),
        "estimated_time": "15秒"
    }
}
EOF
        # 重启WiFi
        (wifi down && sleep 2 && wifi up) &
        ;;
        
    *)
        cat << EOF
{
    "status": "error",
    "message": "未知的操作类型: $ACTION"
}
EOF
        ;;
esac
