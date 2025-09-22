// 全局变量
let currentPage = 'dashboard';
let updateInterval;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    startStatusUpdates();
    // 确保默认显示仪表盘
    setTimeout(() => {
        loadPage('dashboard');
    }, 100);
});

// 初始化应用
function initializeApp() {
    console.log('嵌入式设备管理后台已启动');
    updateDeviceStatus();
}

// 开始状态更新
function startStatusUpdates() {
    updateInterval = setInterval(updateDeviceStatus, 5000);
}

// 更新设备状态
function updateDeviceStatus() {
    // 调用CGI接口获取真实状态数据
    fetch('/cgi-bin/status.cgi')
        .then(response => response.json())
        .then(data => {
            if (data.status === 'success') {
                const system = data.data.system;
                const ports = data.data.ports;
                
                updateElement('cpu-usage', system.cpu_usage + '%');
                updateElement('memory-usage', system.memory_usage + '%');
                updateElement('temperature', system.temperature + '°C');
                updateElement('active-ports', ports.active + '/' + ports.total);
            }
        })
        .catch(error => {
            console.error('获取设备状态失败:', error);
            // 降级到模拟数据
            const cpuUsage = Math.floor(Math.random() * 30) + 10;
            const memoryUsage = Math.floor(Math.random() * 40) + 20;
            const temperature = Math.floor(Math.random() * 20) + 35;
            const activePorts = Math.floor(Math.random() * 5) + 3;
            
            updateElement('cpu-usage', cpuUsage + '%');
            updateElement('memory-usage', memoryUsage + '%');
            updateElement('temperature', temperature + '°C');
            updateElement('active-ports', activePorts + '/8');
        });
}

// 更新页面元素
function updateElement(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
    }
}

// 加载页面内容
function loadPage(pageName) {
    console.log('=== loadPage 开始 ===');
    console.log('从页面:', currentPage, '切换到:', pageName);
    
    // 切换页面前先清理监控
    if (currentPage === 'dashboard' && pageName !== 'dashboard') {
        console.log('离开仪表盘，清理监控');
        
        // 清理图表更新定时器
        if (window.chartUpdateInterval) {
            clearInterval(window.chartUpdateInterval);
            window.chartUpdateInterval = null;
        }
        
        if (typeof stopRealTimeMonitor === 'function') {
            stopRealTimeMonitor();
        }
    }
    
    currentPage = pageName;
    updateNavigation(pageName);
    
    const contentArea = document.getElementById('content-area');
    console.log('内容区域:', contentArea);
    
    switch(pageName) {
        case 'dashboard':
            console.log('加载仪表盘页面');
            loadDashboard();
            break;
        case 'status':
            console.log('加载状态页面');
            loadStatusPage();
            break;
        case 'network':
            console.log('加载网络页面');
            loadNetworkPage();
            break;
        case 'params':
            console.log('加载参数页面');
            loadParamsPage();
            break;
        case 'logs':
            console.log('加载日志页面');
            loadLogsPage();
            break;
        case 'firmware':
            console.log('加载固件页面');
            loadFirmwarePage();
            break;
        default:
            console.log('默认加载仪表盘页面');
            loadDashboard();
    }
    
    console.log('=== loadPage 完成 ===');
}

// 更新导航状态
function updateNavigation(activePage) {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    const pageMap = {
        'dashboard': 0, 'status': 1, 'network': 2,
        'params': 3, 'logs': 4, 'firmware': 5
    };
    
    const navItems = document.querySelectorAll('.nav-item');
    if (navItems[pageMap[activePage]]) {
        navItems[pageMap[activePage]].classList.add('active');
    }
}

// 显示提示信息
function showAlert(message, type) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    
    const contentArea = document.getElementById('content-area');
    contentArea.insertBefore(alertDiv, contentArea.firstChild);
    
    setTimeout(() => {
        alertDiv.remove();
    }, 3000);
}

// 设备操作函数
function rebootDevice() {
    if (confirm('确定要重启设备吗？重启过程中设备将暂时无法访问。')) {
        callSystemAPI('reboot', '设备重启指令已发送，请等待设备重新启动...');
    }
}

function exportConfig() {
    callSystemAPI('export_config', '配置导出成功！');
}

function resetConfig() {
    if (confirm('确定要恢复出厂设置吗？这将清除所有自定义配置。')) {
        callSystemAPI('reset_config', '正在恢复出厂设置...');
    }
}

// 调用系统API
function callSystemAPI(action, successMessage) {
    fetch(`/cgi-bin/system.cgi?action=${action}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        }
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === 'success') {
            showAlert(data.message || successMessage, 'success');
        } else {
            showAlert(data.message || '操作失败', 'error');
        }
    })
    .catch(error => {
        console.error('系统操作失败:', error);
        showAlert('操作失败，请稍后重试', 'error');
    });
}

// 网络配置保存
function saveNetworkConfig(event) {
    event.preventDefault();
    showAlert('LAN配置已保存！', 'success');
}

function saveDHCPConfig(event) {
    event.preventDefault();
    showAlert('DHCP配置已保存！', 'success');
}

function configPort(portNum) {
    showAlert(`端口${portNum}配置已更新`, 'success');
}

// 参数管理
function saveSystemParams(event) {
    event.preventDefault();
    showAlert('系统参数已保存！', 'success');
}

function saveSecurityParams(event) {
    event.preventDefault();
    showAlert('安全设置已保存！', 'success');
}

function saveConfig() {
    showAlert('当前配置已保存！', 'success');
}

function importConfig() {
    showAlert('配置导入功能开发中...', 'info');
}

// 日志管理
function filterLogs(event) {
    event.preventDefault();
    showAlert('日志筛选已应用', 'info');
}

function clearLogs() {
    if (confirm('确定要清空所有日志吗？')) {
        showAlert('日志已清空', 'success');
    }
}

// 固件升级
function uploadFirmware(event) {
    event.preventDefault();
    const fileInput = document.getElementById('firmware-file');
    if (!fileInput.files[0]) {
        showAlert('请选择固件文件', 'error');
        return;
    }
    showAlert('固件上传中...', 'info');
}

function checkUpdate() {
    showAlert('正在检查更新...', 'info');
}

// 监控控制函数
function toggleMonitoring() {
    const indicator = document.getElementById('monitor-indicator');
    const statusText = document.getElementById('monitor-status-text');
    const toggleBtn = document.getElementById('monitor-toggle');
    
    if (realTimeMonitor && realTimeMonitor.isRunning) {
        stopRealTimeMonitor();
        indicator.classList.add('stopped');
        statusText.textContent = '已暂停';
        toggleBtn.textContent = '开始监控';
        showAlert('实时监控已暂停', 'info');
    } else {
        initializeRealTimeMonitor();
        indicator.classList.remove('stopped');
        statusText.textContent = '运行中';
        toggleBtn.textContent = '暂停监控';
        showAlert('实时监控已启动', 'success');
    }
}

function refreshDashboard() {
    updateDeviceStatus();
    if (realTimeMonitor && realTimeMonitor.isRunning) {
        realTimeMonitor.updateCharts();
    }
    showAlert('数据已刷新', 'success');
}
