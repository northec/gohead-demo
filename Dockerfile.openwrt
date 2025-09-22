# 可工作的OpenWrt模拟环境
FROM alpine:3.18

# 安装必要工具
RUN apk add --no-cache \
    bash \
    curl \
    busybox-extras \
    lighttpd \
    fcgi

# 创建OpenWrt风格目录
RUN mkdir -p /www/goahead /etc/config /tmp/sysinfo /var/log/lighttpd

# 复制Web文件
COPY index.html /www/goahead/
COPY css/ /www/goahead/css/
COPY js/ /www/goahead/js/
COPY cgi-bin/ /www/goahead/cgi-bin/

# 设置权限
RUN chmod +x /www/goahead/cgi-bin/*.cgi

# 创建OpenWrt系统信息
RUN echo "OpenWrt x86_64 Container" > /tmp/sysinfo/model && \
    echo "DISTRIB_ID='OpenWrt'" > /etc/openwrt_release && \
    echo "DISTRIB_RELEASE='23.05.4'" >> /etc/openwrt_release && \
    echo "DISTRIB_REVISION='r20134-5f15225c1e'" >> /etc/openwrt_release && \
    echo "DISTRIB_TARGET='x86/64'" >> /etc/openwrt_release && \
    echo "DISTRIB_ARCH='x86_64'" >> /etc/openwrt_release

# 创建UCI工具模拟
RUN echo '#!/bin/sh' > /usr/bin/uci && \
    echo 'case "$1" in' >> /usr/bin/uci && \
    echo '  get)' >> /usr/bin/uci && \
    echo '    case "$2" in' >> /usr/bin/uci && \
    echo '      network.lan.ipaddr) echo "192.168.1.1" ;;' >> /usr/bin/uci && \
    echo '      network.lan.netmask) echo "255.255.255.0" ;;' >> /usr/bin/uci && \
    echo '      network.lan.proto) echo "static" ;;' >> /usr/bin/uci && \
    echo '      dhcp.lan.start) echo "100" ;;' >> /usr/bin/uci && \
    echo '      dhcp.lan.limit) echo "100" ;;' >> /usr/bin/uci && \
    echo '      *) echo "unknown" ;;' >> /usr/bin/uci && \
    echo '    esac ;;' >> /usr/bin/uci && \
    echo '  set|commit) echo "OK" ;;' >> /usr/bin/uci && \
    echo '  *) echo "Usage: uci get|set|commit" ;;' >> /usr/bin/uci && \
    echo 'esac' >> /usr/bin/uci && \
    chmod +x /usr/bin/uci

# 创建logread工具模拟
RUN echo '#!/bin/sh' > /usr/bin/logread && \
    echo 'echo "[$(date)] daemon.info: OpenWrt system started"' >> /usr/bin/logread && \
    echo 'echo "[$(date)] kernel.info: Network interface eth0 up"' >> /usr/bin/logread && \
    echo 'echo "[$(date)] daemon.info: DHCP server started"' >> /usr/bin/logread && \
    echo 'echo "[$(date)] daemon.warn: High CPU usage detected"' >> /usr/bin/logread && \
    chmod +x /usr/bin/logread

# 创建lighttpd配置文件
RUN echo 'server.modules = (' > /etc/lighttpd/lighttpd.conf && \
    echo '    "mod_cgi",' >> /etc/lighttpd/lighttpd.conf && \
    echo '    "mod_alias",' >> /etc/lighttpd/lighttpd.conf && \
    echo '    "mod_indexfile",' >> /etc/lighttpd/lighttpd.conf && \
    echo '    "mod_staticfile"' >> /etc/lighttpd/lighttpd.conf && \
    echo ')' >> /etc/lighttpd/lighttpd.conf && \
    echo '' >> /etc/lighttpd/lighttpd.conf && \
    echo 'server.document-root = "/www/goahead"' >> /etc/lighttpd/lighttpd.conf && \
    echo 'server.port = 80' >> /etc/lighttpd/lighttpd.conf && \
    echo 'server.bind = "0.0.0.0"' >> /etc/lighttpd/lighttpd.conf && \
    echo 'server.errorlog = "/var/log/lighttpd/error.log"' >> /etc/lighttpd/lighttpd.conf && \
    echo 'server.pid-file = "/var/run/lighttpd.pid"' >> /etc/lighttpd/lighttpd.conf && \
    echo '' >> /etc/lighttpd/lighttpd.conf && \
    echo 'index-file.names = ( "index.html" )' >> /etc/lighttpd/lighttpd.conf && \
    echo '' >> /etc/lighttpd/lighttpd.conf && \
    echo 'cgi.assign = ( ".cgi" => "" )' >> /etc/lighttpd/lighttpd.conf && \
    echo 'alias.url = ( "/cgi-bin/" => "/www/goahead/cgi-bin/" )' >> /etc/lighttpd/lighttpd.conf && \
    echo '' >> /etc/lighttpd/lighttpd.conf && \
    echo 'mimetype.assign = (' >> /etc/lighttpd/lighttpd.conf && \
    echo '    ".html" => "text/html",' >> /etc/lighttpd/lighttpd.conf && \
    echo '    ".css"  => "text/css",' >> /etc/lighttpd/lighttpd.conf && \
    echo '    ".js"   => "application/javascript",' >> /etc/lighttpd/lighttpd.conf && \
    echo '    ".json" => "application/json"' >> /etc/lighttpd/lighttpd.conf && \
    echo ')' >> /etc/lighttpd/lighttpd.conf

# 创建启动脚本
COPY <<EOF /start.sh
#!/bin/bash
echo "=========================================="
echo "OpenWrt Web管理界面启动中..."
echo "=========================================="
echo "操作系统: OpenWrt 23.05.4"
echo "设备型号: \$(cat /tmp/sysinfo/model)"
echo "Web服务器: Lighttpd (GoAhead兼容)"
echo "访问地址: http://localhost:80"
echo "=========================================="
echo ""
echo "启动Web服务器..."
lighttpd -D -f /etc/lighttpd/lighttpd.conf
EOF

RUN chmod +x /start.sh

EXPOSE 80
WORKDIR /www/goahead
CMD ["/start.sh"]
