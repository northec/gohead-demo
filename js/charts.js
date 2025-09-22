// 图表和实时监控功能

// 简单的图表实现（无需外部库）
class SimpleChart {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.options = {
            width: options.width || 400,
            height: options.height || 200,
            maxDataPoints: options.maxDataPoints || 20,
            lineColor: options.lineColor || '#3498db',
            fillColor: options.fillColor || 'rgba(52, 152, 219, 0.1)',
            ...options
        };
        this.data = [];
        this.init();
    }

    init() {
        this.canvas = document.createElement('canvas');
        this.canvas.width = this.options.width;
        this.canvas.height = this.options.height;
        this.canvas.style.width = '100%';
        this.canvas.style.height = 'auto';
        this.container.appendChild(this.canvas);
        this.ctx = this.canvas.getContext('2d');
    }

    addData(value, timestamp = Date.now()) {
        this.data.push({ value, timestamp });
        if (this.data.length > this.options.maxDataPoints) {
            this.data.shift();
        }
        this.render();
    }

    setData(newData) {
        this.data = newData;
        this.render();
    }

    render() {
        const { ctx, canvas, data, options } = this;
        const { width, height } = canvas;
        
        // 清空画布
        ctx.clearRect(0, 0, width, height);
        
        if (data.length < 2) return;

        // 计算缩放
        const maxValue = Math.max(...data.map(d => d.value));
        const minValue = Math.min(...data.map(d => d.value));
        const valueRange = maxValue - minValue || 1;
        
        const padding = 20;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;

        // 绘制网格线
        ctx.strokeStyle = '#ecf0f1';
        ctx.lineWidth = 1;
        
        // 水平网格线
        for (let i = 0; i <= 4; i++) {
            const y = padding + (chartHeight / 4) * i;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(width - padding, y);
            ctx.stroke();
        }

        // 绘制数据线
        ctx.strokeStyle = options.lineColor;
        ctx.lineWidth = 2;
        ctx.beginPath();

        data.forEach((point, index) => {
            const x = padding + (chartWidth / (data.length - 1)) * index;
            const y = padding + chartHeight - ((point.value - minValue) / valueRange) * chartHeight;
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.stroke();

        // 绘制填充区域
        if (options.fillColor) {
            ctx.fillStyle = options.fillColor;
            ctx.beginPath();
            
            data.forEach((point, index) => {
                const x = padding + (chartWidth / (data.length - 1)) * index;
                const y = padding + chartHeight - ((point.value - minValue) / valueRange) * chartHeight;
                
                if (index === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            });
            
            // 闭合填充区域
            const lastX = padding + chartWidth;
            const firstX = padding;
            ctx.lineTo(lastX, padding + chartHeight);
            ctx.lineTo(firstX, padding + chartHeight);
            ctx.closePath();
            ctx.fill();
        }

        // 绘制数值标签
        ctx.fillStyle = '#666';
        ctx.font = '12px Arial';
        ctx.textAlign = 'right';
        
        // Y轴标签
        for (let i = 0; i <= 4; i++) {
            const value = minValue + (valueRange / 4) * (4 - i);
            const y = padding + (chartHeight / 4) * i + 4;
            ctx.fillText(Math.round(value), padding - 5, y);
        }
    }
}

// 实时监控管理器
class RealTimeMonitor {
    constructor() {
        this.charts = {};
        this.updateInterval = null;
        this.isRunning = false;
    }

    init() {
        // 创建图表容器
        this.createChartContainers();
        
        // 初始化图表
        this.charts.cpu = new SimpleChart('cpu-chart', {
            lineColor: '#e74c3c',
            fillColor: 'rgba(231, 76, 60, 0.1)'
        });
        
        this.charts.memory = new SimpleChart('memory-chart', {
            lineColor: '#f39c12',
            fillColor: 'rgba(243, 156, 18, 0.1)'
        });
        
        this.charts.temperature = new SimpleChart('temp-chart', {
            lineColor: '#9b59b6',
            fillColor: 'rgba(155, 89, 182, 0.1)'
        });
    }

    createChartContainers() {
        const chartsHTML = `
            <div class="charts-container">
                <div class="chart-card">
                    <h4>CPU使用率</h4>
                    <div id="cpu-chart"></div>
                    <div class="chart-value" id="cpu-value">--</div>
                </div>
                <div class="chart-card">
                    <h4>内存使用率</h4>
                    <div id="memory-chart"></div>
                    <div class="chart-value" id="memory-value">--</div>
                </div>
                <div class="chart-card">
                    <h4>设备温度</h4>
                    <div id="temp-chart"></div>
                    <div class="chart-value" id="temp-value">--</div>
                </div>
            </div>
        `;
        
        // 将图表添加到仪表盘
        const dashboard = document.querySelector('.dashboard');
        if (dashboard) {
            dashboard.insertAdjacentHTML('beforeend', chartsHTML);
        }
    }

    start() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.updateCharts();
        this.updateInterval = setInterval(() => {
            this.updateCharts();
        }, 5000); // 每5秒更新一次
    }

    stop() {
        this.isRunning = false;
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }
    }

    updateCharts() {
        fetch('/cgi-bin/monitor.cgi?type=realtime')
            .then(response => response.json())
            .then(data => {
                if (data.status === 'success') {
                    const metrics = data.data.metrics;
                    
                    // 更新图表
                    this.charts.cpu.addData(metrics.cpu.value);
                    this.charts.memory.addData(metrics.memory.value);
                    this.charts.temperature.addData(metrics.temperature.value);
                    
                    // 更新数值显示
                    this.updateValueDisplay('cpu-value', metrics.cpu.value, metrics.cpu.unit, metrics.cpu.status);
                    this.updateValueDisplay('memory-value', metrics.memory.value, metrics.memory.unit, metrics.memory.status);
                    this.updateValueDisplay('temp-value', metrics.temperature.value, metrics.temperature.unit, metrics.temperature.status);
                }
            })
            .catch(error => {
                console.error('获取监控数据失败:', error);
            });
    }

    updateValueDisplay(elementId, value, unit, status) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = `${value}${unit}`;
            element.className = `chart-value status-${status}`;
        }
    }
}

// 全局监控实例
let realTimeMonitor = null;

// 在页面加载时初始化监控
document.addEventListener('DOMContentLoaded', function() {
    // 延迟初始化，确保其他组件已加载
    setTimeout(() => {
        if (currentPage === 'dashboard') {
            initializeRealTimeMonitor();
        }
    }, 1000);
});

// 初始化实时监控
function initializeRealTimeMonitor() {
    if (!realTimeMonitor) {
        realTimeMonitor = new RealTimeMonitor();
        realTimeMonitor.init();
    }
    realTimeMonitor.start();
}

// 停止实时监控
function stopRealTimeMonitor() {
    if (realTimeMonitor) {
        realTimeMonitor.stop();
    }
}

// 导出函数供其他模块使用
window.initializeRealTimeMonitor = initializeRealTimeMonitor;
window.stopRealTimeMonitor = stopRealTimeMonitor;
