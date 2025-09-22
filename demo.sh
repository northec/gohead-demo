#!/bin/bash

# GoAhead 嵌入式设备管理后台演示脚本

echo "=========================================="
echo "GoAhead 嵌入式设备管理后台 Demo"
echo "=========================================="
echo ""

# 检查Docker容器状态
echo "1. 检查Docker容器状态..."
if docker ps | grep -q goahead-demo; then
    echo "✅ GoAhead容器正在运行"
    CONTAINER_STATUS="running"
else
    echo "❌ GoAhead容器未运行"
    CONTAINER_STATUS="stopped"
fi
echo ""

# 如果容器未运行，尝试启动
if [ "$CONTAINER_STATUS" = "stopped" ]; then
    echo "2. 启动GoAhead容器..."
    docker run -d --name goahead-demo -p 8080:80 vulhub/goahead:5.1.4
    sleep 3
    echo "✅ 容器启动完成"
    echo ""
    
    echo "3. 部署项目文件..."
    docker cp . goahead-demo:/var/www/goahead/
    docker exec goahead-demo chmod +x /var/www/goahead/cgi-bin/*.cgi
    echo "✅ 项目文件部署完成"
    echo ""
fi

# 测试Web服务
echo "4. 测试Web服务..."
if curl -s -f http://localhost:8080/ > /dev/null; then
    echo "✅ Web服务正常运行"
else
    echo "❌ Web服务无法访问"
    exit 1
fi
echo ""

# 测试CGI接口
echo "5. 测试CGI接口..."

echo "   测试设备状态接口..."
STATUS_RESPONSE=$(curl -s http://localhost:8080/cgi-bin/status.cgi)
if echo "$STATUS_RESPONSE" | grep -q '"status": "success"'; then
    echo "   ✅ 设备状态接口正常"
else
    echo "   ❌ 设备状态接口异常"
fi

echo "   测试网络配置接口..."
NETWORK_RESPONSE=$(curl -s http://localhost:8080/cgi-bin/network.cgi)
if echo "$NETWORK_RESPONSE" | grep -q '"status": "success"'; then
    echo "   ✅ 网络配置接口正常"
else
    echo "   ❌ 网络配置接口异常"
fi

echo "   测试日志查询接口..."
LOGS_RESPONSE=$(curl -s "http://localhost:8080/cgi-bin/logs.cgi?level=info")
if echo "$LOGS_RESPONSE" | grep -q '"status": "success"'; then
    echo "   ✅ 日志查询接口正常"
else
    echo "   ❌ 日志查询接口异常"
fi

echo "   测试系统操作接口..."
SYSTEM_RESPONSE=$(curl -s -X POST "http://localhost:8080/cgi-bin/system.cgi?action=export_config")
if echo "$SYSTEM_RESPONSE" | grep -q '"status": "success"'; then
    echo "   ✅ 系统操作接口正常"
else
    echo "   ❌ 系统操作接口异常"
fi
echo ""

# 显示访问信息
echo "6. 访问信息"
echo "=========================================="
echo "管理后台地址: http://localhost:8080"
echo "浏览器预览: http://127.0.0.1:52744"
echo ""
echo "主要功能:"
echo "  📊 仪表盘 - 系统概览和快速操作"
echo "  💻 设备状态 - 实时监控系统资源"
echo "  🌐 网络配置 - LAN/DHCP/端口配置"
echo "  ⚙️  参数管理 - 系统参数和安全设置"
echo "  📋 日志查询 - 系统日志查看和筛选"
echo "  🔄 固件升级 - 固件管理和升级"
echo ""
echo "API接口:"
echo "  GET  /cgi-bin/status.cgi - 获取设备状态"
echo "  GET  /cgi-bin/network.cgi - 获取网络配置"
echo "  POST /cgi-bin/network.cgi - 保存网络配置"
echo "  GET  /cgi-bin/logs.cgi - 查询系统日志"
echo "  POST /cgi-bin/system.cgi - 系统操作"
echo ""

# 显示项目结构
echo "7. 项目结构"
echo "=========================================="
echo "gohead-demo/"
echo "├── index.html          # 主页面"
echo "├── css/"
echo "│   └── style.css       # 样式文件"
echo "├── js/"
echo "│   ├── app.js          # 主要逻辑"
echo "│   └── pages.js        # 页面内容"
echo "├── cgi-bin/"
echo "│   ├── status.cgi      # 设备状态API"
echo "│   ├── network.cgi     # 网络配置API"
echo "│   ├── logs.cgi        # 日志查询API"
echo "│   └── system.cgi      # 系统操作API"
echo "├── README.md           # 项目文档"
echo "└── demo.sh             # 演示脚本"
echo ""

echo "🎉 Demo部署完成！请在浏览器中访问管理后台。"
echo "=========================================="
