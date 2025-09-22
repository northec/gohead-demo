# 多阶段构建：基于GoAhead的嵌入式设备管理后台

# 构建阶段
FROM alpine:3.18 AS builder

# 安装构建工具
RUN apk add --no-cache \
    curl \
    bash \
    findutils

# 创建工作目录
WORKDIR /build

# 复制源代码
COPY . .

# 验证文件完整性
RUN find . -name "*.html" -o -name "*.css" -o -name "*.js" -o -name "*.cgi" | wc -l > /tmp/file_count && \
    echo "文件数量: $(cat /tmp/file_count)"

# 运行阶段
FROM vulhub/goahead:5.1.4

LABEL maintainer="Embedded Device Management Team" \
      description="轻量化嵌入式设备Web管理后台" \
      version="2.0.0" \
      architecture="multi-arch" \
      license="MIT"

# 设置环境变量
ENV TZ=Asia/Shanghai \
    GOAHEAD_HOME=/var/www/goahead \
    DEVICE_NAME="EmbeddedRouter-X1" \
    WEB_PORT=80

# 安装运行时依赖
RUN apk add --no-cache \
    curl \
    bash \
    bc \
    procps \
    net-tools \
    tzdata && \
    cp /usr/share/zoneinfo/$TZ /etc/localtime && \
    echo $TZ > /etc/timezone

# 设置工作目录
WORKDIR $GOAHEAD_HOME

# 从构建阶段复制文件
COPY --from=builder /build/index.html ./
COPY --from=builder /build/css/ ./css/
COPY --from=builder /build/js/ ./js/
COPY --from=builder /build/cgi-bin/ ./cgi-bin/
COPY --from=builder /build/README.md ./

# 设置CGI脚本权限
RUN chmod +x ./cgi-bin/*.cgi && \
    chmod 755 ./cgi-bin/

# 创建必要的目录和文件
RUN mkdir -p /tmp/logs /tmp/config /tmp/backup && \
    touch /tmp/logs/system.log /tmp/logs/access.log && \
    echo "# GoAhead嵌入式设备管理后台配置文件" > /tmp/config/device.conf && \
    echo "DEVICE_NAME=$DEVICE_NAME" >> /tmp/config/device.conf && \
    echo "WEB_PORT=$WEB_PORT" >> /tmp/config/device.conf && \
    echo "TIMEZONE=$TZ" >> /tmp/config/device.conf

# 创建非root用户（安全最佳实践）
RUN addgroup -g 1001 goahead && \
    adduser -D -u 1001 -G goahead goahead && \
    chown -R goahead:goahead $GOAHEAD_HOME /tmp/logs /tmp/config /tmp/backup

# 健康检查
HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:$WEB_PORT/index.html || exit 1

# 暴露端口
EXPOSE $WEB_PORT

# 切换到非root用户
USER goahead

# 启动脚本
COPY --chown=goahead:goahead <<EOF /usr/local/bin/start.sh
#!/bin/bash
set -e

echo "=========================================="
echo "GoAhead 嵌入式设备管理后台启动中..."
echo "=========================================="
echo "设备名称: \$DEVICE_NAME"
echo "Web端口: \$WEB_PORT"
echo "时区: \$TZ"
echo "工作目录: \$GOAHEAD_HOME"
echo "启动时间: \$(date)"
echo "=========================================="

# 检查文件权限
echo "检查CGI脚本权限..."
find \$GOAHEAD_HOME/cgi-bin -name "*.cgi" -exec ls -la {} \;

# 启动GoAhead
echo "启动GoAhead Web服务器..."
exec goahead -v --home \$GOAHEAD_HOME
EOF

RUN chmod +x /usr/local/bin/start.sh

# 启动命令
CMD ["/usr/local/bin/start.sh"]
