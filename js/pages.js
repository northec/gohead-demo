// 页面内容加载函数

// 加载仪表盘
function loadDashboard() {
    const content = `
        <div class="dashboard">
            <div class="monitor-controls">
                <div class="monitor-status">
                    <div class="monitor-indicator" id="monitor-indicator"></div>
                    <span>实时监控</span>
                    <span id="monitor-status-text">运行中</span>
                </div>
                <div>
                    <button class="btn btn-secondary" onclick="toggleMonitoring()" id="monitor-toggle">暂停监控</button>
                    <button class="btn btn-secondary" onclick="refreshDashboard()">刷新数据</button>
                </div>
            </div>
            
            <h2>系统概览</h2>
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon">⚡</div>
                    <div class="stat-info">
                        <h3>CPU使用率</h3>
                        <div class="stat-value" id="cpu-usage">15%</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">💾</div>
                    <div class="stat-info">
                        <h3>内存使用率</h3>
                        <div class="stat-value" id="memory-usage">32%</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">🌡️</div>
                    <div class="stat-info">
                        <h3>设备温度</h3>
                        <div class="stat-value" id="temperature">45°C</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">🔌</div>
                    <div class="stat-info">
                        <h3>网络端口</h3>
                        <div class="stat-value" id="active-ports">4/8</div>
                    </div>
                </div>
            </div>
            
            <div class="quick-actions">
                <h3>快速操作</h3>
                <div class="action-buttons">
                    <button class="btn btn-primary" onclick="rebootDevice()">重启设备</button>
                    <button class="btn btn-secondary" onclick="exportConfig()">导出配置</button>
                    <button class="btn btn-warning" onclick="resetConfig()">恢复出厂设置</button>
                </div>
            </div>
        </div>
    `;
    document.getElementById('content-area').innerHTML = content;
    
    // 初始化实时监控
    setTimeout(() => {
        if (typeof initializeRealTimeMonitor === 'function') {
            initializeRealTimeMonitor();
        }
    }, 500);
}

// 加载设备状态页面
function loadStatusPage() {
    const content = `
        <div class="page-header">
            <h2>设备状态监控</h2>
            <p>实时监控设备运行状态和系统资源使用情况</p>
        </div>
        
        <div class="content-card">
            <h3>系统信息</h3>
            <table class="table">
                <tr><td><strong>设备型号</strong></td><td>EmbeddedRouter-X1</td></tr>
                <tr><td><strong>固件版本</strong></td><td>v2.1.3</td></tr>
                <tr><td><strong>内核版本</strong></td><td>Linux 5.4.0</td></tr>
                <tr><td><strong>运行时间</strong></td><td>72小时15分钟</td></tr>
                <tr><td><strong>系统负载</strong></td><td>0.15, 0.12, 0.08</td></tr>
            </table>
        </div>
        
        <div class="content-card">
            <h3>网络接口状态</h3>
            <table class="table">
                <thead>
                    <tr><th>接口</th><th>状态</th><th>IP地址</th><th>MAC地址</th><th>速率</th></tr>
                </thead>
                <tbody>
                    <tr>
                        <td>eth0</td>
                        <td><span class="status-indicator status-online"></span>在线</td>
                        <td>192.168.1.1</td>
                        <td>00:11:22:33:44:55</td>
                        <td>1000Mbps</td>
                    </tr>
                    <tr>
                        <td>eth1</td>
                        <td><span class="status-indicator status-online"></span>在线</td>
                        <td>192.168.2.1</td>
                        <td>00:11:22:33:44:56</td>
                        <td>1000Mbps</td>
                    </tr>
                    <tr>
                        <td>wlan0</td>
                        <td><span class="status-indicator status-warning"></span>待机</td>
                        <td>-</td>
                        <td>00:11:22:33:44:57</td>
                        <td>-</td>
                    </tr>
                </tbody>
            </table>
        </div>
    `;
    document.getElementById('content-area').innerHTML = content;
}

// 加载网络配置页面
function loadNetworkPage() {
    const content = `
        <div class="page-header">
            <h2>网络配置</h2>
            <p>配置设备的网络参数和连接设置</p>
        </div>
        
        <div class="content-card">
            <h3>LAN配置</h3>
            <form onsubmit="saveNetworkConfig(event)">
                <div class="form-group">
                    <label class="form-label">IP地址</label>
                    <input type="text" class="form-input" value="192.168.1.1">
                </div>
                <div class="form-group">
                    <label class="form-label">子网掩码</label>
                    <input type="text" class="form-input" value="255.255.255.0">
                </div>
                <div class="form-group">
                    <label class="form-label">网关</label>
                    <input type="text" class="form-input" value="192.168.1.254">
                </div>
                <button type="submit" class="btn btn-primary">保存配置</button>
            </form>
        </div>
        
        <div class="content-card">
            <h3>端口配置</h3>
            <table class="table">
                <thead>
                    <tr><th>端口</th><th>状态</th><th>速率</th><th>操作</th></tr>
                </thead>
                <tbody>
                    <tr>
                        <td>Port 1</td>
                        <td><span class="status-indicator status-online"></span>启用</td>
                        <td>1000Mbps</td>
                        <td><button class="btn btn-secondary" onclick="configPort(1)">配置</button></td>
                    </tr>
                    <tr>
                        <td>Port 2</td>
                        <td><span class="status-indicator status-online"></span>启用</td>
                        <td>1000Mbps</td>
                        <td><button class="btn btn-secondary" onclick="configPort(2)">配置</button></td>
                    </tr>
                </tbody>
            </table>
        </div>
    `;
    document.getElementById('content-area').innerHTML = content;
}

// 加载参数管理页面
function loadParamsPage() {
    const content = `
        <div class="page-header">
            <h2>参数管理</h2>
            <p>管理设备的系统参数和配置选项</p>
        </div>
        
        <div class="content-card">
            <h3>系统参数</h3>
            <form onsubmit="saveSystemParams(event)">
                <div class="form-group">
                    <label class="form-label">设备名称</label>
                    <input type="text" class="form-input" value="EmbeddedRouter-X1">
                </div>
                <div class="form-group">
                    <label class="form-label">时区</label>
                    <select class="form-select">
                        <option selected>Asia/Shanghai (GMT+8)</option>
                        <option>UTC (GMT+0)</option>
                    </select>
                </div>
                <button type="submit" class="btn btn-primary">保存参数</button>
            </form>
        </div>
        
        <div class="content-card">
            <h3>配置管理</h3>
            <div class="action-buttons">
                <button class="btn btn-secondary" onclick="exportConfig()">导出配置</button>
                <button class="btn btn-secondary" onclick="importConfig()">导入配置</button>
                <button class="btn btn-warning" onclick="resetConfig()">恢复出厂设置</button>
            </div>
        </div>
    `;
    document.getElementById('content-area').innerHTML = content;
}

// 加载日志查询页面
function loadLogsPage() {
    const content = `
        <div class="page-header">
            <h2>日志查询</h2>
            <p>查看和分析系统运行日志</p>
        </div>
        
        <div class="content-card">
            <h3>日志筛选</h3>
            <form onsubmit="filterLogs(event)">
                <div style="display: flex; gap: 15px; align-items: end;">
                    <div class="form-group">
                        <label class="form-label">日志级别</label>
                        <select class="form-select">
                            <option>全部</option>
                            <option>错误</option>
                            <option selected>信息</option>
                        </select>
                    </div>
                    <button type="submit" class="btn btn-primary">查询</button>
                    <button type="button" class="btn btn-secondary" onclick="clearLogs()">清空日志</button>
                </div>
            </form>
        </div>
        
        <div class="content-card">
            <h3>系统日志</h3>
            <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; font-family: monospace; font-size: 0.85rem; max-height: 300px; overflow-y: auto;">
                <div>[2024-01-15 10:30:15] INFO: 系统启动完成</div>
                <div>[2024-01-15 10:30:16] INFO: 网络接口eth0已启动</div>
                <div>[2024-01-15 10:35:22] INFO: 客户端192.168.1.100已连接</div>
                <div>[2024-01-15 10:40:33] WARNING: CPU使用率较高: 85%</div>
                <div>[2024-01-15 11:05:33] ERROR: 端口3连接异常</div>
                <div>[2024-01-15 11:10:15] INFO: 端口3已恢复正常</div>
            </div>
        </div>
    `;
    document.getElementById('content-area').innerHTML = content;
}

// 加载固件升级页面
function loadFirmwarePage() {
    const content = `
        <div class="page-header">
            <h2>固件升级</h2>
            <p>管理设备固件版本和执行升级操作</p>
        </div>
        
        <div class="content-card">
            <h3>当前固件信息</h3>
            <table class="table">
                <tr><td><strong>当前版本</strong></td><td>v2.1.3</td></tr>
                <tr><td><strong>发布日期</strong></td><td>2024-01-10</td></tr>
                <tr><td><strong>固件大小</strong></td><td>15.2 MB</td></tr>
            </table>
        </div>
        
        <div class="content-card">
            <h3>固件升级</h3>
            <div class="alert alert-warning">
                <strong>注意：</strong>固件升级过程中请勿断电或重启设备。
            </div>
            
            <form onsubmit="uploadFirmware(event)">
                <div class="form-group">
                    <label class="form-label">选择固件文件</label>
                    <input type="file" class="form-input" accept=".bin,.img,.fw" id="firmware-file">
                </div>
                
                <button type="submit" class="btn btn-warning">开始升级</button>
                <button type="button" class="btn btn-secondary" onclick="checkUpdate()">检查更新</button>
            </form>
        </div>
    `;
    document.getElementById('content-area').innerHTML = content;
}
