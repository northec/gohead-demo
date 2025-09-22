# GoAhead嵌入式设备Web管理后台 - OpenWrt版本

基于OpenWrt系统的轻量化Web管理界面，专为路由器、交换机等网络设备设计。

## 🎯 项目概述

本项目是专门为OpenWrt系统开发的Web管理后台，使用GoAhead轻量级Web服务器，通过UCI配置系统与OpenWrt深度集成。

### 技术栈
- **操作系统**: OpenWrt Linux
- **Web服务器**: GoAhead (嵌入式优化)
- **配置系统**: UCI (Unified Configuration Interface)
- **前端**: HTML5 + CSS3 + 原生JavaScript
- **后端**: Shell CGI脚本 + OpenWrt工具链
- **包管理**: OpenWrt Package System

### 核心特性
- ✅ **UCI集成** - 完全使用OpenWrt配置系统
- ✅ **系统服务** - 标准OpenWrt init脚本
- ✅ **包管理** - 标准ipk包安装
- ✅ **防火墙集成** - 自动配置访问规则
- ✅ **多语言支持** - 中文/英文界面
- ✅ **实时监控** - CPU/内存/网络/WiFi状态
- ✅ **网络配置** - LAN/WAN/WiFi管理
- ✅ **日志系统** - logread集成
- ✅ **固件升级** - sysupgrade支持

## 📁 项目结构

```
gohead-demo/
├── 🌐 Web界面
│   ├── index.html              # 主页面
│   ├── css/style.css           # 样式文件
│   └── js/                     # JavaScript文件
│       ├── app.js              # 主要逻辑
│       ├── pages.js            # 页面管理
│       └── charts.js           # 图表功能
│
├── ⚙️ CGI后端 (OpenWrt适配)
│   └── cgi-bin/
│       ├── status.cgi          # 系统状态 (UCI/logread)
│       ├── network.cgi         # 网络配置 (UCI network)
│       ├── logs.cgi            # 日志查询 (logread)
│       ├── system.cgi          # 系统操作 (sysupgrade/firstboot)
│       └── monitor.cgi         # 实时监控
│
├── 📦 OpenWrt包配置
│   └── openwrt/
│       ├── Makefile            # 包构建文件
│       └── files/
│           ├── goahead-webui.init      # 启动脚本
│           ├── goahead-webui.config    # UCI配置
│           ├── 99-goahead-webui        # 默认配置
│           └── goahead.conf            # GoAhead配置
│
└── 📚 文档
    ├── README-OpenWrt.md       # OpenWrt版本说明
    ├── INSTALL-OpenWrt.md      # 安装指南
    └── CONFIG-OpenWrt.md       # 配置说明
```

## 🚀 安装部署

### 方法一：IPK包安装 (推荐)

```bash
# 1. 下载预编译包
wget https://releases.example.com/goahead-webui_2.0.0-1_all.ipk

# 2. 安装包
opkg install goahead-webui_2.0.0-1_all.ipk

# 3. 启动服务
/etc/init.d/goahead-webui start
/etc/init.d/goahead-webui enable
```

### 方法二：源码编译

```bash
# 1. 进入OpenWrt构建目录
cd openwrt

# 2. 复制包到feeds
cp -r gohead-demo/openwrt package/goahead-webui

# 3. 更新feeds
./scripts/feeds update -a
./scripts/feeds install -a

# 4. 配置编译选项
make menuconfig
# Network -> Web Servers/Proxies -> goahead-webui

# 5. 编译包
make package/goahead-webui/compile

# 6. 安装到设备
scp bin/packages/*/base/goahead-webui*.ipk root@192.168.1.1:/tmp/
ssh root@192.168.1.1 "opkg install /tmp/goahead-webui*.ipk"
```

### 方法三：手动安装

```bash
# 1. 复制文件到OpenWrt设备
scp -r gohead-demo/* root@192.168.1.1:/tmp/goahead-webui/

# 2. SSH到设备
ssh root@192.168.1.1

# 3. 安装文件
mkdir -p /www/goahead
cp -r /tmp/goahead-webui/*.html /www/goahead/
cp -r /tmp/goahead-webui/css /www/goahead/
cp -r /tmp/goahead-webui/js /www/goahead/
cp -r /tmp/goahead-webui/cgi-bin /www/goahead/
chmod +x /www/goahead/cgi-bin/*.cgi

# 4. 安装配置文件
cp /tmp/goahead-webui/openwrt/files/goahead-webui.init /etc/init.d/goahead-webui
cp /tmp/goahead-webui/openwrt/files/goahead-webui.config /etc/config/goahead-webui
chmod +x /etc/init.d/goahead-webui

# 5. 启动服务
/etc/init.d/goahead-webui start
/etc/init.d/goahead-webui enable
```

## ⚙️ 配置说明

### UCI配置

```bash
# 查看配置
uci show goahead-webui

# 修改端口
uci set goahead-webui.service.port='8080'
uci commit goahead-webui
/etc/init.d/goahead-webui restart

# 启用认证
uci set goahead-webui.security.enable_auth='1'
uci commit goahead-webui

# 修改设备名称
uci set goahead-webui.appearance.device_name='My Router'
uci commit goahead-webui
```

### 防火墙配置

```bash
# 自动配置防火墙规则
uci add firewall rule
uci set firewall.@rule[-1].name='Allow-GoAhead-WebUI'
uci set firewall.@rule[-1].src='lan'
uci set firewall.@rule[-1].proto='tcp'
uci set firewall.@rule[-1].dest_port='80'
uci set firewall.@rule[-1].target='ACCEPT'
uci commit firewall
/etc/init.d/firewall reload
```

## 🔧 功能特性

### 1. 系统监控
- **实时状态**: CPU、内存、温度、负载
- **网络接口**: LAN/WAN/WiFi状态和流量
- **存储信息**: overlay文件系统使用情况
- **进程监控**: 系统进程和服务状态

### 2. 网络管理
- **接口配置**: LAN/WAN IP地址、子网掩码、网关
- **DHCP服务**: 地址池、租期、静态分配
- **WiFi管理**: SSID、密码、加密方式、信道
- **防火墙**: 基本规则配置

### 3. 系统管理
- **配置备份**: sysupgrade备份/恢复
- **固件升级**: 在线固件升级
- **服务管理**: 系统服务启停
- **用户管理**: 密码修改、SSH配置

### 4. 日志系统
- **系统日志**: logread集成
- **内核日志**: dmesg输出
- **服务日志**: 网络、WiFi、防火墙日志
- **日志过滤**: 按级别、时间、来源过滤

## 🌐 API接口

### 系统状态
```bash
# 获取系统状态
curl http://192.168.1.1/cgi-bin/status.cgi

# 响应示例
{
  "status": "success",
  "data": {
    "system": {
      "device_model": "TP-Link Archer C7 v2",
      "firmware_version": "22.03.5",
      "uptime": "1234 min",
      "load_average": "0.1,0.2,0.3",
      "cpu_usage": "15.2",
      "memory_usage": "45.8",
      "temperature": "52"
    },
    "network": {
      "lan": {"status": "up", "ip": "192.168.1.1"},
      "wan": {"status": "up", "ip": "10.0.0.100"},
      "wlan": {"status": "up", "clients": 3}
    }
  }
}
```

### 网络配置
```bash
# 获取网络配置
curl http://192.168.1.1/cgi-bin/network.cgi

# 保存网络配置
curl -X POST http://192.168.1.1/cgi-bin/network.cgi \
  -d '{"lan_ip":"192.168.1.1","dhcp_enabled":true}'
```

### 系统操作
```bash
# 重启系统
curl -X POST "http://192.168.1.1/cgi-bin/system.cgi?action=reboot"

# 导出配置
curl -X POST "http://192.168.1.1/cgi-bin/system.cgi?action=export_config"

# 恢复出厂设置
curl -X POST "http://192.168.1.1/cgi-bin/system.cgi?action=reset_config"
```

## 🛠️ 开发指南

### 添加新功能

1. **创建CGI脚本**
```bash
# 创建新的CGI脚本
cat > /www/goahead/cgi-bin/custom.cgi << 'EOF'
#!/bin/sh
echo "Content-Type: application/json"
echo ""
echo '{"status": "success", "message": "Custom function"}'
EOF
chmod +x /www/goahead/cgi-bin/custom.cgi
```

2. **修改前端页面**
```javascript
// 在js/pages.js中添加新页面
function loadCustomPage() {
    const content = `
        <div class="custom-page">
            <h2>自定义功能</h2>
            <button onclick="callCustomAPI()">执行操作</button>
        </div>
    `;
    document.getElementById('content-area').innerHTML = content;
}

// 在js/app.js中添加API调用
function callCustomAPI() {
    fetch('/cgi-bin/custom.cgi')
        .then(response => response.json())
        .then(data => console.log(data));
}
```

### UCI配置集成

```bash
# 读取UCI配置
get_uci_value() {
    local config=$1
    local section=$2
    local option=$3
    local default=$4
    uci get ${config}.${section}.${option} 2>/dev/null || echo "$default"
}

# 设置UCI配置
set_uci_value() {
    local config=$1
    local section=$2
    local option=$3
    local value=$4
    uci set ${config}.${section}.${option}="$value"
    uci commit $config
}
```

## 🔍 故障排除

### 常见问题

1. **服务无法启动**
```bash
# 检查服务状态
/etc/init.d/goahead-webui status

# 查看日志
logread | grep goahead

# 检查配置
uci show goahead-webui
```

2. **CGI脚本无法执行**
```bash
# 检查权限
ls -la /www/goahead/cgi-bin/

# 设置权限
chmod +x /www/goahead/cgi-bin/*.cgi

# 检查解释器
head -1 /www/goahead/cgi-bin/*.cgi
```

3. **网页无法访问**
```bash
# 检查端口
netstat -ln | grep :80

# 检查防火墙
iptables -L | grep 80

# 检查GoAhead进程
ps | grep goahead
```

### 调试模式

```bash
# 启用调试日志
uci set goahead-webui.service.log_level='5'
uci commit goahead-webui
/etc/init.d/goahead-webui restart

# 查看详细日志
tail -f /tmp/goahead/logs/error.log
```

## 📞 技术支持

- **文档**: [OpenWrt Wiki](https://openwrt.org/docs/start)
- **论坛**: [OpenWrt Forum](https://forum.openwrt.org/)
- **Issues**: [GitHub Issues](https://github.com/your-repo/issues)

## 📄 许可证

本项目采用MIT许可证，详见LICENSE文件。

---

**版本**: 2.0.0-OpenWrt  
**更新时间**: 2024-01-15  
**兼容性**: OpenWrt 22.03+
