# 🚀 快速启动指南

## 5分钟快速体验

### 方法一：一键部署（推荐）
```bash
# 1. 进入项目目录
cd /Users/ljb/code/gohead-demo

# 2. 运行部署脚本
./deploy.sh

# 3. 选择部署方式（推荐选择1）
# [1] Docker Compose (推荐，支持数据持久化)

# 4. 访问管理后台
open http://localhost:8080
```

### 方法二：使用Makefile
```bash
# 1. 初始化项目
make init

# 2. 完整部署（构建+运行+测试）
make deploy

# 3. 查看服务状态
make status
```

### 方法三：手动Docker运行
```bash
# 1. 启动容器
docker run -d --name goahead-demo -p 8080:80 -v $(pwd):/var/www/goahead vulhub/goahead:5.1.4

# 2. 设置权限
docker exec goahead-demo chmod +x /var/www/goahead/cgi-bin/*.cgi

# 3. 访问服务
curl http://localhost:8080
```

## 🎯 核心功能体验

### 1. 仪表盘 📊
- 访问: http://localhost:8080
- 功能: 系统概览、实时监控图表
- 特色: CPU/内存/温度趋势图

### 2. 设备状态 💻
- 导航: 点击侧边栏"设备状态"
- 功能: 系统信息、网络接口状态
- 特色: 实时资源使用情况

### 3. 网络配置 🌐
- 导航: 点击侧边栏"网络配置"
- 功能: LAN配置、DHCP设置、端口管理
- 特色: 表单验证和配置保存

### 4. 日志查询 📋
- 导航: 点击侧边栏"日志查询"
- 功能: 日志筛选、级别过滤
- 特色: 实时日志更新

### 5. API测试 🔧
```bash
# 设备状态API
curl http://localhost:8080/cgi-bin/status.cgi

# 实时监控API
curl "http://localhost:8080/cgi-bin/monitor.cgi?type=realtime"

# 网络配置API
curl http://localhost:8080/cgi-bin/network.cgi

# 日志查询API
curl "http://localhost:8080/cgi-bin/logs.cgi?level=info"
```

## 🛠️ 常用命令

### 服务管理
```bash
# 查看服务状态
make status

# 查看日志
make logs

# 重启服务
make restart

# 停止服务
make stop

# 进入容器
make shell
```

### 开发调试
```bash
# 开发模式（文件自动同步）
make dev

# 快速测试
make test-quick

# 完整测试
make test

# 监控资源使用
make monitor
```

### 生产部署
```bash
# 构建生产镜像
make build-prod

# 启动生产环境
make run-prod

# 启动包含代理的完整环境
make run-with-proxy
```

## 🔍 故障排除

### 问题1: 端口被占用
```bash
# 检查端口占用
lsof -i :8080

# 更换端口
docker run -d --name goahead-demo -p 8081:80 ...
```

### 问题2: 容器无法启动
```bash
# 查看容器日志
docker logs goahead-demo

# 检查Docker状态
docker ps -a
```

### 问题3: CGI脚本无法执行
```bash
# 检查脚本权限
docker exec goahead-demo ls -la /var/www/goahead/cgi-bin/

# 重新设置权限
docker exec goahead-demo chmod +x /var/www/goahead/cgi-bin/*.cgi
```

### 问题4: 页面无法访问
```bash
# 检查服务状态
curl -I http://localhost:8080

# 检查容器网络
docker inspect goahead-demo | grep IPAddress
```

## 📱 移动设备访问

### 局域网访问
```bash
# 1. 获取本机IP地址
ifconfig | grep "inet " | grep -v 127.0.0.1

# 2. 使用IP地址访问
# 例如: http://192.168.1.100:8080
```

### 响应式界面
- 📱 手机浏览器完全支持
- 📱 触摸操作优化
- 📱 自适应布局

## 🎨 界面预览

### 桌面端
- 💻 侧边导航栏
- 📊 实时图表显示
- 🎛️ 完整功能面板

### 移动端  
- 📱 折叠式导航
- 👆 触摸友好按钮
- 📊 自适应图表

## 📚 学习资源

### 技术文档
- 📖 [README.md](README.md) - 完整项目说明
- 🏗️ [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) - 项目结构
- 📝 [CHANGELOG.md](CHANGELOG.md) - 版本更新日志

### 代码示例
- 🎨 CSS响应式设计
- ⚡ JavaScript模块化开发
- 🔧 Shell CGI脚本编写
- 🐳 Docker容器化实践

## 🤝 贡献指南

### 报告问题
1. 检查现有Issues
2. 提供详细的错误信息
3. 包含复现步骤

### 提交改进
1. Fork项目
2. 创建功能分支
3. 提交Pull Request

---

**🎉 恭喜！您已成功启动GoAhead嵌入式设备管理后台！**

如有任何问题，请查看完整文档或提交Issue。
