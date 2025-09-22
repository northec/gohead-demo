# GoAhead 嵌入式设备Web管理后台 (OpenWrt版)

基于OpenWrt系统和Lighttpd Web服务器的嵌入式设备管理后台，专为路由器、交换机等网络设备设计。

## 🎯 项目特点

- **OpenWrt深度集成**: 完全基于OpenWrt系统，使用UCI配置系统
- **轻量化架构**: Lighttpd Web服务器（GoAhead兼容），适配嵌入式设备
- **现代化UI**: 响应式设计，支持桌面和移动设备访问
- **功能完整**: 设备监控、网络配置、日志查询、固件升级
- **一键部署**: Docker容器化，支持快速部署和测试

## 功能模块

- **仪表盘**: 系统概览、实时监控图表、快速操作
- **设备状态**: 系统信息、网络接口、资源使用情况
- **网络配置**: LAN/DHCP配置、端口管理
- **参数管理**: 系统设置、安全配置
- **日志查询**: 系统日志查看和过滤
- **固件升级**: 固件管理和升级

## 技术架构

- **前端**: HTML5 + CSS3 + 原生JavaScript
- **后端**: Lighttpd Web服务器 + Shell CGI脚本
- **系统**: OpenWrt + UCI配置系统
- **部署**: Docker容器化

## 🚀 部署说明

### 一键部署 (推荐)

使用简化的部署脚本：
```bash
# 克隆项目
git clone https://github.com/northec/gohead-demo.git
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

## 许可证

MIT License
