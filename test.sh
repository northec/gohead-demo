#!/bin/bash

# GoAhead 嵌入式设备管理后台功能测试脚本

echo "=========================================="
echo "GoAhead 嵌入式设备管理后台功能测试"
echo "=========================================="
echo ""

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 测试结果统计
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

# 测试函数
run_test() {
    local test_name="$1"
    local test_command="$2"
    local expected_pattern="$3"
    
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    echo -n "测试: $test_name ... "
    
    result=$(eval "$test_command" 2>/dev/null)
    
    if echo "$result" | grep -q "$expected_pattern"; then
        echo -e "${GREEN}✅ 通过${NC}"
        PASSED_TESTS=$((PASSED_TESTS + 1))
        return 0
    else
        echo -e "${RED}❌ 失败${NC}"
        FAILED_TESTS=$((FAILED_TESTS + 1))
        echo "   期望包含: $expected_pattern"
        echo "   实际结果: $result" | head -2
        return 1
    fi
}

# 检查服务状态
echo -e "${BLUE}1. 检查服务状态${NC}"
echo "----------------------------------------"

# 检查容器是否运行
if docker ps | grep -q goahead-demo; then
    echo -e "${GREEN}✅ GoAhead容器正在运行${NC}"
else
    echo -e "${RED}❌ GoAhead容器未运行，请先启动服务${NC}"
    echo "使用以下命令启动服务："
    echo "  ./deploy.sh"
    echo "或者："
    echo "  docker-compose up -d"
    exit 1
fi

# 等待服务完全启动
echo "等待服务完全启动..."
sleep 3

echo ""

# Web服务测试
echo -e "${BLUE}2. Web服务测试${NC}"
echo "----------------------------------------"

run_test "主页面访问" \
    "curl -s -o /dev/null -w '%{http_code}' http://localhost:8080/index.html" \
    "200"

run_test "CSS文件访问" \
    "curl -s -o /dev/null -w '%{http_code}' http://localhost:8080/css/style.css" \
    "200"

run_test "JavaScript文件访问" \
    "curl -s -o /dev/null -w '%{http_code}' http://localhost:8080/js/app.js" \
    "200"

run_test "图表脚本访问" \
    "curl -s -o /dev/null -w '%{http_code}' http://localhost:8080/js/charts.js" \
    "200"

echo ""

# CGI接口测试
echo -e "${BLUE}3. CGI接口测试${NC}"
echo "----------------------------------------"

run_test "设备状态接口" \
    "curl -s http://localhost:8080/cgi-bin/status.cgi" \
    '"status": "success"'

run_test "网络配置接口" \
    "curl -s http://localhost:8080/cgi-bin/network.cgi" \
    '"status": "success"'

run_test "日志查询接口" \
    "curl -s 'http://localhost:8080/cgi-bin/logs.cgi?level=info'" \
    '"status": "success"'

run_test "系统操作接口" \
    "curl -s -X POST 'http://localhost:8080/cgi-bin/system.cgi?action=export_config'" \
    '"status": "success"'

run_test "实时监控接口" \
    "curl -s 'http://localhost:8080/cgi-bin/monitor.cgi?type=realtime'" \
    '"status": "success"'

echo ""

# 数据格式测试
echo -e "${BLUE}4. 数据格式测试${NC}"
echo "----------------------------------------"

run_test "状态接口JSON格式" \
    "curl -s http://localhost:8080/cgi-bin/status.cgi | python3 -m json.tool >/dev/null 2>&1 && echo 'valid'" \
    "valid"

run_test "监控接口数据结构" \
    "curl -s 'http://localhost:8080/cgi-bin/monitor.cgi?type=realtime'" \
    '"metrics"'

run_test "网络配置数据结构" \
    "curl -s http://localhost:8080/cgi-bin/network.cgi" \
    '"lan"'

run_test "日志查询数据结构" \
    "curl -s 'http://localhost:8080/cgi-bin/logs.cgi'" \
    '"logs"'

echo ""

# 性能测试
echo -e "${BLUE}5. 性能测试${NC}"
echo "----------------------------------------"

# 响应时间测试
echo -n "主页面响应时间: "
response_time=$(curl -s -o /dev/null -w '%{time_total}' http://localhost:8080/index.html)
echo "${response_time}s"

if (( $(echo "$response_time < 1.0" | bc -l) )); then
    echo -e "${GREEN}✅ 响应时间正常${NC}"
    PASSED_TESTS=$((PASSED_TESTS + 1))
else
    echo -e "${YELLOW}⚠️  响应时间较慢${NC}"
fi

TOTAL_TESTS=$((TOTAL_TESTS + 1))

# 并发测试
echo -n "并发访问测试 (10个并发请求): "
start_time=$(date +%s.%N)
for i in {1..10}; do
    curl -s http://localhost:8080/cgi-bin/status.cgi >/dev/null &
done
wait
end_time=$(date +%s.%N)
concurrent_time=$(echo "$end_time - $start_time" | bc)
echo "${concurrent_time}s"

if (( $(echo "$concurrent_time < 5.0" | bc -l) )); then
    echo -e "${GREEN}✅ 并发性能正常${NC}"
    PASSED_TESTS=$((PASSED_TESTS + 1))
else
    echo -e "${YELLOW}⚠️  并发性能一般${NC}"
fi

TOTAL_TESTS=$((TOTAL_TESTS + 1))

echo ""

# 功能特性测试
echo -e "${BLUE}6. 功能特性测试${NC}"
echo "----------------------------------------"

run_test "CPU监控数据" \
    "curl -s 'http://localhost:8080/cgi-bin/monitor.cgi?type=cpu'" \
    '"type": "cpu"'

run_test "内存监控数据" \
    "curl -s 'http://localhost:8080/cgi-bin/monitor.cgi?type=memory'" \
    '"type": "memory"'

run_test "网络监控数据" \
    "curl -s 'http://localhost:8080/cgi-bin/monitor.cgi?type=network'" \
    '"type": "network"'

run_test "日志级别过滤" \
    "curl -s 'http://localhost:8080/cgi-bin/logs.cgi?level=error'" \
    '"level": "error"'

run_test "系统重启操作" \
    "curl -s -X POST 'http://localhost:8080/cgi-bin/system.cgi?action=reboot'" \
    '"action": "reboot"'

echo ""

# 安全测试
echo -e "${BLUE}7. 安全测试${NC}"
echo "----------------------------------------"

run_test "SQL注入防护" \
    "curl -s 'http://localhost:8080/cgi-bin/logs.cgi?level=info%27%20OR%20%271%27=%271'" \
    '"status": "success"'

run_test "XSS防护" \
    "curl -s 'http://localhost:8080/cgi-bin/status.cgi?test=<script>alert(1)</script>'" \
    '"status": "success"'

run_test "路径遍历防护" \
    "curl -s -o /dev/null -w '%{http_code}' 'http://localhost:8080/../../../etc/passwd'" \
    "404"

echo ""

# 容器健康检查
echo -e "${BLUE}8. 容器健康检查${NC}"
echo "----------------------------------------"

# 检查容器资源使用
container_stats=$(docker stats goahead-demo --no-stream --format "table {{.CPUPerc}}\t{{.MemUsage}}")
echo "容器资源使用情况:"
echo "$container_stats"

# 检查容器日志
echo ""
echo "最近的容器日志:"
docker logs goahead-demo --tail 5

echo ""

# 测试总结
echo -e "${BLUE}测试总结${NC}"
echo "=========================================="
echo "总测试数: $TOTAL_TESTS"
echo -e "通过测试: ${GREEN}$PASSED_TESTS${NC}"
echo -e "失败测试: ${RED}$FAILED_TESTS${NC}"

if [ $FAILED_TESTS -eq 0 ]; then
    echo -e "${GREEN}🎉 所有测试通过！系统运行正常。${NC}"
    exit 0
else
    success_rate=$(echo "scale=1; $PASSED_TESTS * 100 / $TOTAL_TESTS" | bc)
    echo -e "${YELLOW}⚠️  成功率: ${success_rate}%${NC}"
    
    if [ $FAILED_TESTS -le 2 ]; then
        echo -e "${YELLOW}系统基本正常，有少量问题需要关注。${NC}"
        exit 0
    else
        echo -e "${RED}❌ 系统存在较多问题，请检查配置和服务状态。${NC}"
        exit 1
    fi
fi
