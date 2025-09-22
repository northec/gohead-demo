# 项目结构说明

```
gohead-demo/
├── 📄 核心文件
│   ├── index.html                  # 主页面入口
│   ├── Dockerfile                  # Docker镜像构建文件
│   ├── docker-compose.yml          # 开发环境容器编排
│   ├── docker-compose.prod.yml     # 生产环境容器编排
│   ├── nginx.conf                  # Nginx反向代理配置
│   └── Makefile                    # 项目管理自动化脚本
│
├── 🎨 前端资源
│   ├── css/
│   │   └── style.css               # 主样式文件（响应式设计）
│   └── js/
│       ├── app.js                  # 主要应用逻辑
│       ├── pages.js                # 页面内容管理
│       └── charts.js               # 图表和实时监控
│
├── ⚙️ 后端API
│   └── cgi-bin/
│       ├── status.cgi              # 设备状态查询API
│       ├── network.cgi             # 网络配置管理API
│       ├── logs.cgi                # 日志查询API
│       ├── system.cgi              # 系统操作API
│       └── monitor.cgi             # 实时监控数据API
│
├── 🛠️ 工具脚本
│   ├── demo.sh                     # 演示和快速启动脚本
│   ├── deploy.sh                   # 自动化部署脚本
│   └── test.sh                     # 功能测试脚本
│
├── 📚 文档
│   ├── README.md                   # 项目说明文档
│   ├── CHANGELOG.md                # 版本更新日志
│   ├── PROJECT_STRUCTURE.md        # 项目结构说明（本文件）
│   └── VERSION                     # 版本号文件
│
└── 📁 运行时目录（容器内）
    ├── logs/                       # 日志文件目录
    ├── config/                     # 配置文件目录
    └── backup/                     # 备份文件目录
```

## 文件功能说明

### 核心文件

**index.html**
- 应用程序主入口页面
- 包含完整的HTML结构和导航
- 响应式布局设计
- 集成所有JavaScript模块

**Dockerfile**
- 多阶段构建配置
- 基于Alpine Linux的轻量化镜像
- 安全配置（非root用户运行）
- 健康检查和环境变量支持

**docker-compose.yml / docker-compose.prod.yml**
- 开发环境和生产环境的容器编排
- 数据卷挂载配置
- 网络和安全设置
- 可选的监控和代理服务

### 前端资源

**css/style.css**
- 现代化响应式CSS设计
- 支持桌面和移动设备
- 包含图表和监控界面样式
- 深色/浅色主题支持

**js/app.js**
- 主要应用程序逻辑
- 页面导航和状态管理
- API调用和错误处理
- 设备操作功能

**js/pages.js**
- 各功能页面的内容管理
- 动态页面加载
- 表单处理和数据展示

**js/charts.js**
- 轻量级图表库实现
- 实时监控数据可视化
- 无外部依赖的Canvas绘图
- 监控控制面板

### 后端API

**cgi-bin/status.cgi**
- 设备状态信息查询
- 系统资源使用情况
- 网络接口状态
- JSON格式数据返回

**cgi-bin/monitor.cgi**
- 实时监控数据API
- 支持不同类型的监控数据
- 历史数据查询
- 图表数据格式化

**cgi-bin/network.cgi**
- 网络配置管理
- LAN/DHCP参数设置
- 配置读取和保存

**cgi-bin/logs.cgi**
- 系统日志查询
- 日志级别过滤
- 时间范围筛选
- 日志统计信息

**cgi-bin/system.cgi**
- 系统操作接口
- 设备重启/配置导出
- 恢复出厂设置
- 配置备份管理

### 工具脚本

**demo.sh**
- 快速演示脚本
- 环境检查和服务启动
- 功能测试和状态展示

**deploy.sh**
- 自动化部署脚本
- 支持多种部署方式
- 健康检查和验证

**test.sh**
- 完整的功能测试套件
- API接口测试
- 性能和安全测试
- 测试报告生成

**Makefile**
- 项目管理自动化
- 构建、部署、测试命令
- 开发和生产环境支持
- 监控和维护工具

## 技术架构

### 前端架构
```
Browser
├── HTML5 (语义化标记)
├── CSS3 (响应式设计)
└── JavaScript (ES6+, 无框架)
    ├── 模块化设计
    ├── 事件驱动
    └── 异步API调用
```

### 后端架构
```
GoAhead Web Server
├── 静态文件服务
├── CGI脚本执行
└── HTTP请求处理
    ├── Shell脚本CGI
    ├── JSON API响应
    └── 系统命令执行
```

### 部署架构
```
Docker Container
├── GoAhead Web Server
├── Alpine Linux Base
└── 应用程序文件
    ├── 非root用户运行
    ├── 健康检查
    └── 资源限制
```

## 开发指南

### 添加新功能
1. 在`js/pages.js`中添加页面内容
2. 在`cgi-bin/`中创建对应的API脚本
3. 在`css/style.css`中添加样式
4. 更新导航菜单和路由

### 修改样式
1. 编辑`css/style.css`
2. 使用CSS变量保持一致性
3. 确保响应式设计兼容性

### 扩展API
1. 在`cgi-bin/`目录创建新的CGI脚本
2. 设置执行权限：`chmod +x script.cgi`
3. 返回标准JSON格式数据
4. 添加错误处理和输入验证

### 测试新功能
1. 运行`make test`进行完整测试
2. 使用`make dev`启动开发模式
3. 检查浏览器控制台错误
4. 验证API响应格式
