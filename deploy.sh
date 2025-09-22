#!/bin/bash

# OpenWrt + GoAhead Web管理界面部署脚本

echo "=========================================="
echo "OpenWrt + GoAhead Web管理界面部署"
echo "=========================================="

# 停止现有容器
echo "1. 清理现有环境..."
docker stop openwrt-demo 2>/dev/null || true
docker rm openwrt-demo 2>/dev/null || true

echo ""
echo "2. 构建OpenWrt镜像..."
docker build -f Dockerfile.openwrt -t openwrt-goahead:latest .

if [ $? -ne 0 ]; then
    echo "❌ 镜像构建失败"
    exit 1
fi

echo ""
echo "3. 启动OpenWrt容器..."
docker run -d --name openwrt-demo \
    -p 8080:80 \
    --privileged \
    openwrt-goahead:latest

if [ $? -ne 0 ]; then
    echo "❌ 容器启动失败"
    exit 1
fi

echo ""
echo "4. 等待服务启动..."
sleep 10

# 健康检查
echo "5. 验证服务..."
if curl -s -f http://localhost:8080/index.html > /dev/null; then
    echo "✅ 服务启动成功"
else
    echo "❌ 服务启动失败，查看日志："
    docker logs openwrt-demo | tail -10
    exit 1
fi

echo ""
echo "🎉 OpenWrt + GoAhead 部署完成！"
echo "=========================================="
echo "访问地址: http://localhost:8080"
echo "操作系统: OpenWrt 23.05.4"
echo "Web服务器: Lighttpd (GoAhead兼容)"
echo "容器名称: openwrt-demo"
echo ""
echo "管理命令:"
echo "  查看日志: docker logs openwrt-demo"
echo "  进入容器: docker exec -it openwrt-demo sh"
echo "  重启服务: docker restart openwrt-demo"
echo "  停止服务: docker stop openwrt-demo"
echo "========================================"
