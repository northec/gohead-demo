# GoAhead 嵌入式设备Web管理后台 (OpenWrt版)

基于OpenWrt系统和GoAhead Web服务器的嵌入式设备管理后台，专为路由器、交换机等网络设备设计。

## 🎯 项目特点

- **OpenWrt深度集成**: 完全基于OpenWrt系统，使用UCI配置系统
- **轻量化架构**: GoAhead Web服务器，适配嵌入式设备有限硬件资源
- **现代化UI**: 响应式设计，支持桌面和移动设备访问
- **功能完整**: 设备监控、网络配置、WiFi管理、日志查询、固件升级
- **UCI配置**: 深度集成OpenWrt配置系统，支持uci命令操作
- **系统服务**: 标准OpenWrt init脚本，支持服务管理
- **实时监控**: CPU/内存/网络/WiFi状态实时图表
- **多部署方式**: 支持真实设备、Docker模拟、IPK包安装

## 功能模块

### 1. 仪表盘 (Dashboard)
- 系统资源使用情况监控（CPU、内存、温度）
- 实时监控图表（CPU、内存、温度趋势）
- 监控控制面板（启动/暂停监控）
- 网络端口状态概览
- 快速操作按钮（重启、导出配置、恢复出厂设置）

### 2. 设备状态监控
- 系统信息展示（设备型号、固件版本、运行时间等）
- 网络接口状态详情
- 资源使用情况图表

### 3. 网络配置
- LAN接口配置（IP地址、子网掩码、网关、DNS）
- DHCP服务器配置
- 端口状态管理

### 4. 参数管理
- 系统参数配置（设备名称、时区、NTP服务器）
- 安全设置（SSH、Web管理端口、会话超时）
- 配置文件管理（导入/导出/备份）

### 5. 日志查询
- 系统日志实时查看
- 日志级别过滤（错误、警告、信息、调试）
- 日志统计和搜索

### 6. 固件升级
- 当前固件信息显示
- 固件文件上传和验证
- 升级进度监控
- 升级历史记录

## 技术架构

```
前端技术栈:
├── HTML5 + CSS3 (响应式布局)
├── 原生JavaScript (无依赖框架)
└── 现代化UI设计 (渐变、阴影、动画效果)

后端技术栈:
├── Lighttpd Web服务器 (GoAhead兼容)
├── CGI Shell脚本
└── JSON API接口

文件结构:
├── index.html          # 主页面
├── css/
│   └── style.css       # 样式文件
├── js/
│   ├── app.js          # 主要JavaScript逻辑
│   ├── pages.js        # 页面内容加载
│   └── charts.js       # 图表和实时监控
└── cgi-bin/
    ├── status.cgi      # 设备状态API
    ├── network.cgi     # 网络配置API
    ├── logs.cgi        # 日志查询API
    ├── system.cgi      # 系统操作API
    └── monitor.cgi     # 实时监控API
```

## 🚀 部署说明

### 一键部署 (推荐)

使用简化的部署脚本：
```bash
# 克隆项目
git clone https://github.com/your-username/gohead-demo.git
cd gohead-demo

# 一键部署OpenWrt环境
./deploy.sh
```

### 访问管理界面
```
http://localhost:8080
```

### 管理命令
```bash
# 查看日志
docker logs openwrt-demo

# 进入容器
docker exec -it openwrt-demo sh

# 重启服务
docker restart openwrt-demo

# 停止服务
docker stop openwrt-demo
```

### OpenWrt设备部署

1. 部署到真实OpenWrt设备：
```bash
# 复制文件到设备
scp -r gohead-demo/* root@192.168.1.1:/tmp/goahead-webui/

# SSH到设备安装
ssh root@192.168.1.1
mkdir -p /www/goahead
cp -r /tmp/goahead-webui/*.html /www/goahead/
cp -r /tmp/goahead-webui/{css,js,cgi-bin} /www/goahead/
chmod +x /www/goahead/cgi-bin/*.cgi

# 安装服务
cp /tmp/goahead-webui/openwrt/files/goahead-webui.init /etc/init.d/goahead-webui
cp /tmp/goahead-webui/openwrt/files/goahead-webui.config /etc/config/goahead-webui
chmod +x /etc/init.d/goahead-webui

# 启动服务
/etc/init.d/goahead-webui start
/etc/init.d/goahead-webui enable
```

### Docker模拟环境

1. 使用OpenWrt Docker环境：
```bash
docker-compose -f docker-compose.openwrt.yml up -d
```

2. 访问管理界面：
```
http://localhost:8080
```

### 手动Docker部署

1. 启动GoAhead容器:
```bash
docker run -d --name goahead-demo -p 8080:80 -v $(pwd):/var/www/goahead vulhub/goahead:5.1.4
```

2. 设置CGI脚本权限:
```bash
docker exec goahead-demo chmod +x /var/www/goahead/cgi-bin/*.cgi
```

### 自定义镜像部署

1. 构建镜像:
```bash
docker build -t goahead-embedded-demo .
```

2. 运行容器:
```bash
docker run -d --name goahead-demo -p 8080:80 goahead-embedded-demo
```

### 本地部署

1. 安装GoAhead Web服务器
2. 将项目文件复制到Web根目录
3. 确保CGI脚本有执行权限
4. 启动GoAhead服务

## 使用说明

### 访问管理后台
- 默认访问地址: `http://设备IP地址:8080`
- 支持Chrome、Firefox、Safari等现代浏览器
- 移动设备可通过响应式界面访问

### 主要操作
1. **设备监控**: 实时查看CPU、内存、温度等系统状态
2. **网络配置**: 修改IP地址、DHCP设置等网络参数
3. **日志查看**: 筛选和查看系统运行日志
4. **固件升级**: 上传新固件并执行升级操作
5. **配置管理**: 导出/导入/备份设备配置

## API接口

### 设备状态API
```bash
GET /cgi-bin/status.cgi
返回: JSON格式的设备状态信息
```

### 网络配置API
```bash
GET /cgi-bin/network.cgi    # 获取网络配置
POST /cgi-bin/network.cgi   # 保存网络配置
```

### 系统操作API
```bash
POST /cgi-bin/system.cgi?action=reboot        # 重启设备
POST /cgi-bin/system.cgi?action=export_config # 导出配置
POST /cgi-bin/system.cgi?action=reset_config  # 恢复出厂设置
```

### 日志查询API
```bash
GET /cgi-bin/logs.cgi?level=info&range=24h    # 查询日志
```

## 开发说明

### 自定义开发
1. **添加新功能**: 在`js/pages.js`中添加新的页面加载函数
2. **扩展API**: 在`cgi-bin/`目录下创建新的CGI脚本
3. **修改样式**: 编辑`css/style.css`文件
4. **添加页面**: 修改导航菜单和对应的JavaScript函数

### 性能优化
- CSS和JavaScript文件已经过优化，适合嵌入式设备
- CGI脚本使用Shell编写，内存占用极低
- 支持浏览器缓存，减少重复请求

## 安全考虑

1. **访问控制**: 建议配置防火墙限制管理端口访问
2. **HTTPS**: 生产环境建议启用HTTPS加密
3. **认证机制**: 可添加用户名密码认证
4. **输入验证**: CGI脚本应添加输入参数验证

## 兼容性

- **浏览器**: Chrome 60+, Firefox 55+, Safari 12+, Edge 79+
- **设备**: 支持ARM、MIPS、x86等主流嵌入式平台
- **内存**: 最低8MB RAM要求
- **存储**: 最低2MB Flash存储空间

## 许可证

本项目采用MIT许可证，可自由使用和修改。

## 联系方式

如有问题或建议，请提交Issue或Pull Request。
