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
                        <div class="stat-value" id="cpu-usage">0.1%</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">💾</div>
                    <div class="stat-info">
                        <h3>内存使用率</h3>
                        <div class="stat-value" id="memory-usage">10.1%</div>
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
            
            <div class="charts-container" style="margin-top: 30px;">
                <h3 style="margin-bottom: 20px; color: #333;">实时监控图表</h3>
            </div>
        </div>
        
        <!-- 图表区域独立布局，覆盖整个内容宽度 -->
        <div class="full-width-charts" style="width: 100%; padding: 0 20px; margin-top: 20px;">
            <div class="charts-grid" style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; margin-bottom: 20px;">
                <div class="chart-card" style="background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); padding: 20px;">
                    <h4 style="margin: 0 0 15px 0; color: #e74c3c; font-size: 16px; text-align: center;">CPU使用率趋势</h4>
                    <div id="cpu-chart" class="chart-container" style="position: relative;">
                        <canvas id="cpu-canvas" width="350" height="200" style="width: 100%; height: auto; border-radius: 4px;"></canvas>
                    </div>
                </div>
                <div class="chart-card" style="background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); padding: 20px;">
                    <h4 style="margin: 0 0 15px 0; color: #f39c12; font-size: 16px; text-align: center;">内存使用率趋势</h4>
                    <div id="memory-chart" class="chart-container" style="position: relative;">
                        <canvas id="memory-canvas" width="350" height="200" style="width: 100%; height: auto; border-radius: 4px;"></canvas>
                    </div>
                </div>
                <div class="chart-card" style="background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); padding: 20px;">
                    <h4 style="margin: 0 0 15px 0; color: #9b59b6; font-size: 16px; text-align: center;">设备温度趋势</h4>
                    <div id="temperature-chart" class="chart-container" style="position: relative;">
                        <canvas id="temperature-canvas" width="350" height="200" style="width: 100%; height: auto; border-radius: 4px;"></canvas>
                    </div>
                </div>
            </div>
        </div>
        
        <div style="height: 1px;"> <!-- 占位符，确保HTML结构完整 -->
        </div>
    `;
    document.getElementById('content-area').innerHTML = content;
    
    // 初始化图表和实时更新
    setTimeout(() => {
        // 初始化图表数据存储
        window.chartData = {
            cpu: [],
            memory: [],
            temperature: []
        };
        
        // 绘制初始图表
        updateChartData();
        
        // 启动实时更新
        if (window.chartUpdateInterval) {
            clearInterval(window.chartUpdateInterval);
        }
        
        window.chartUpdateInterval = setInterval(() => {
            updateChartData();
        }, 3000); // 每3秒更新一次
        
        // 确保监控指示器正确显示
        updateMonitorIndicator(true);
        
        console.log('仪表盘初始化完成，实时更新已启动');
    }, 100);
}

// 更新监控指示器状态
function updateMonitorIndicator(isActive) {
    const indicator = document.getElementById('monitor-indicator');
    const statusText = document.getElementById('monitor-status-text');
    
    if (indicator && statusText) {
        if (isActive) {
            indicator.style.backgroundColor = '#2ecc71';
            statusText.textContent = '运行中';
        } else {
            indicator.style.backgroundColor = '#e74c3c';
            statusText.textContent = '已暂停';
        }
    }
}

// 更新图表数据
function updateChartData() {
    // 获取当前系统数据
    const cpuUsage = parseFloat(document.getElementById('cpu-usage')?.textContent) || Math.random() * 30 + 10;
    const memoryUsage = parseFloat(document.getElementById('memory-usage')?.textContent) || Math.random() * 40 + 20;
    const temperature = parseFloat(document.getElementById('temperature')?.textContent) || Math.random() * 20 + 35;
    
    const timestamp = Date.now();
    
    // 添加新数据点
    if (window.chartData) {
        window.chartData.cpu.push({value: cpuUsage, timestamp: timestamp});
        window.chartData.memory.push({value: memoryUsage, timestamp: timestamp});
        window.chartData.temperature.push({value: temperature, timestamp: timestamp});
        
        // 保持最多20个数据点
        if (window.chartData.cpu.length > 20) {
            window.chartData.cpu.shift();
            window.chartData.memory.shift();
            window.chartData.temperature.shift();
        }
        
        // 重新绘制图表
        drawRealTimeChart('cpu-canvas', 'CPU使用率', '#e74c3c', window.chartData.cpu, '%');
        drawRealTimeChart('memory-canvas', '内存使用率', '#f39c12', window.chartData.memory, '%');
        drawRealTimeChart('temperature-canvas', '设备温度', '#9b59b6', window.chartData.temperature, '°C');
    }
}

// 绘制简单图表
function drawSimpleChart(canvasId, title, color) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) {
        console.error('Canvas未找到: ' + canvasId);
        return;
    }
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    
    // 清空画布
    ctx.clearRect(0, 0, width, height);
    
    // 设置背景
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    
    // 绘制网格线
    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 1;
    
    // 水平网格线
    for (let i = 0; i <= 5; i++) {
        const y = padding + (chartHeight / 5) * i;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(width - padding, y);
        ctx.stroke();
    }
    
    // 垂直网格线
    for (let i = 0; i <= 10; i++) {
        const x = padding + (chartWidth / 10) * i;
        ctx.beginPath();
        ctx.moveTo(x, padding);
        ctx.lineTo(x, height - padding);
        ctx.stroke();
    }
    
    // 绘制坐标轴
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();
    
    // 绘制Y轴标签
    ctx.fillStyle = '#666';
    ctx.font = '12px Arial';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
        const value = 100 - (i * 20);
        const y = padding + (chartHeight / 5) * i + 4;
        ctx.fillText(value + '%', padding - 10, y);
    }
    
    // 绘制示例数据线
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    
    const points = [];
    for (let i = 0; i <= 20; i++) {
        const x = padding + (chartWidth / 20) * i;
        const value = Math.sin(i * 0.3) * 25 + 50 + Math.random() * 15;
        const y = padding + chartHeight - (value / 100) * chartHeight;
        points.push({x: x, y: y, value: value});
    }
    
    // 绘制填充区域
    ctx.fillStyle = color.replace('#', '').match(/.{2}/g).map(x => parseInt(x, 16)).join(',');
    ctx.fillStyle = 'rgba(' + ctx.fillStyle + ', 0.1)';
    ctx.beginPath();
    ctx.moveTo(points[0].x, height - padding);
    for (let i = 0; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.lineTo(points[points.length - 1].x, height - padding);
    ctx.closePath();
    ctx.fill();
    
    // 绘制数据线
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.stroke();
    
    // 绘制数据点
    ctx.fillStyle = color;
    for (let i = 0; i < points.length; i += 4) {
        ctx.beginPath();
        ctx.arc(points[i].x, points[i].y, 3, 0, 2 * Math.PI);
        ctx.fill();
    }
    
    console.log('图表绘制完成: ' + canvasId);
}

// 绘制实时图表
function drawRealTimeChart(canvasId, title, color, data, unit) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !data || data.length === 0) {
        return;
    }
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const padding = 30;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    
    // 清空画布
    ctx.clearRect(0, 0, width, height);
    
    // 设置背景
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    
    // 计算数据范围
    let maxValue = Math.max(...data.map(d => d.value));
    let minValue = Math.min(...data.map(d => d.value));
    
    // 根据数据类型调整范围
    if (unit === '%') {
        maxValue = Math.max(maxValue, 100);
        minValue = 0;
    } else if (unit === '°C') {
        maxValue = Math.max(maxValue + 10, 80);
        minValue = Math.max(minValue - 10, 0);
    }
    
    const valueRange = maxValue - minValue;
    
    // 绘制网格线
    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 1;
    
    // 水平网格线
    for (let i = 0; i <= 4; i++) {
        const y = padding + (chartHeight / 4) * i;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(width - padding, y);
        ctx.stroke();
    }
    
    // 绘制Y轴标签
    ctx.fillStyle = '#666';
    ctx.font = '10px Arial';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 4; i++) {
        const value = maxValue - (valueRange / 4) * i;
        const y = padding + (chartHeight / 4) * i + 3;
        ctx.fillText(Math.round(value) + unit, padding - 5, y);
    }
    
    if (data.length > 1) {
        // 绘制填充区域
        ctx.fillStyle = color.replace('#', '').match(/.{2}/g).map(x => parseInt(x, 16)).join(',');
        ctx.fillStyle = 'rgba(' + ctx.fillStyle + ', 0.1)';
        ctx.beginPath();
        ctx.moveTo(padding, height - padding);
        
        for (let i = 0; i < data.length; i++) {
            const x = padding + (chartWidth / (data.length - 1)) * i;
            const y = padding + chartHeight - ((data[i].value - minValue) / valueRange) * chartHeight;
            if (i === 0) {
                ctx.lineTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        
        ctx.lineTo(padding + chartWidth, height - padding);
        ctx.closePath();
        ctx.fill();
        
        // 绘制数据线
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        for (let i = 0; i < data.length; i++) {
            const x = padding + (chartWidth / (data.length - 1)) * i;
            const y = padding + chartHeight - ((data[i].value - minValue) / valueRange) * chartHeight;
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.stroke();
        
        // 绘制最后一个数据点
        if (data.length > 0) {
            const lastPoint = data[data.length - 1];
            const x = padding + chartWidth;
            const y = padding + chartHeight - ((lastPoint.value - minValue) / valueRange) * chartHeight;
            
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, 2 * Math.PI);
            ctx.fill();
            
            // 显示当前值
            ctx.fillStyle = '#333';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(Math.round(lastPoint.value) + unit, width / 2, height - 5);
        }
    }
}

// 切换监控状态
function toggleMonitoring() {
    const toggleBtn = document.getElementById('monitor-toggle');
    
    if (toggleBtn && toggleBtn.textContent === '暂停监控') {
        // 暂停监控
        toggleBtn.textContent = '开始监控';
        updateMonitorIndicator(false);
        
        // 停止图表更新
        if (window.chartUpdateInterval) {
            clearInterval(window.chartUpdateInterval);
            window.chartUpdateInterval = null;
        }
        
        console.log('监控已暂停');
    } else if (toggleBtn) {
        // 开始监控
        toggleBtn.textContent = '暂停监控';
        updateMonitorIndicator(true);
        
        // 重新启动图表更新
        if (window.chartUpdateInterval) {
            clearInterval(window.chartUpdateInterval);
        }
        
        window.chartUpdateInterval = setInterval(() => {
            updateChartData();
        }, 3000);
        
        console.log('监控已启动');
    }
}

// 刷新仪表盘数据
function refreshDashboard() {
    console.log('refreshDashboard: 开始刷新');
    
    // 更新设备状态
    if (typeof updateDeviceStatus === 'function') {
        updateDeviceStatus();
    }
    
    // 立即更新图表数据
    setTimeout(() => {
        updateChartData();
    }, 500);
    
    console.log('refreshDashboard: 仪表盘数据已刷新');
}

// 重启设备
function rebootDevice() {
    if (confirm('确定要重启设备吗？这将中断所有连接。')) {
        alert('设备重启命令已发送');
        console.log('设备重启');
    }
}

// 导出配置
function exportConfig() {
    alert('配置文件导出功能');
    console.log('导出配置');
}

// 恢复出厂设置
function resetConfig() {
    if (confirm('确定要恢复出厂设置吗？这将清除所有配置！')) {
        if (confirm('此操作不可逆，请再次确认！')) {
            alert('恢复出厂设置命令已发送');
            console.log('恢复出厂设置');
        }
    }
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
