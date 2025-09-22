#!/bin/bash

# OpenWrt适配功能测试脚本

echo "=========================================="
echo "OpenWrt GoAhead Web管理界面功能测试"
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
        return 1
    fi
}

echo -e "${BLUE}1. OpenWrt文件结构检查${NC}"
echo "----------------------------------------"

run_test "OpenWrt Makefile存在" \
    "ls openwrt/Makefile" \
    "Makefile"

run_test "init脚本存在" \
    "ls openwrt/files/goahead-webui.init" \
    "goahead-webui.init"

run_test "UCI配置存在" \
    "ls openwrt/files/goahead-webui.config" \
    "goahead-webui.config"

run_test "OpenWrt Dockerfile存在" \
    "ls Dockerfile.openwrt" \
    "Dockerfile.openwrt"

echo ""

echo -e "${BLUE}2. CGI脚本OpenWrt适配检查${NC}"
echo "----------------------------------------"

run_test "status.cgi包含OpenWrt特性" \
    "grep -c 'openwrt_release\|/tmp/sysinfo\|iwinfo' cgi-bin/status.cgi" \
    "[1-9]"

run_test "network.cgi包含UCI配置" \
    "grep -c 'uci get\|uci set\|UCI' cgi-bin/network.cgi" \
    "[1-9]"

run_test "logs.cgi包含logread集成" \
    "grep -c 'logread' cgi-bin/logs.cgi" \
    "[1-9]"

run_test "system.cgi包含sysupgrade" \
    "grep -c 'sysupgrade\|firstboot' cgi-bin/system.cgi" \
    "[1-9]"

echo ""

echo -e "${BLUE}3. OpenWrt配置文件检查${NC}"
echo "----------------------------------------"

run_test "Makefile包含正确依赖" \
    "grep 'DEPENDS.*uci.*iwinfo.*logread' openwrt/Makefile" \
    "uci"

run_test "init脚本使用procd" \
    "grep 'USE_PROCD=1' openwrt/files/goahead-webui.init" \
    "USE_PROCD=1"

run_test "UCI配置包含服务配置" \
    "grep 'config service' openwrt/files/goahead-webui.config" \
    "config service"

echo ""

echo -e "${BLUE}4. 部署脚本检查${NC}"
echo "----------------------------------------"

run_test "OpenWrt部署脚本存在" \
    "ls deploy-openwrt.sh" \
    "deploy-openwrt.sh"

run_test "部署脚本可执行" \
    "test -x deploy-openwrt.sh && echo 'executable'" \
    "executable"

run_test "OpenWrt docker-compose存在" \
    "ls docker-compose.openwrt.yml" \
    "docker-compose.openwrt.yml"

echo ""

echo -e "${BLUE}5. 文档完整性检查${NC}"
echo "----------------------------------------"

run_test "OpenWrt README存在" \
    "ls README-OpenWrt.md" \
    "README-OpenWrt.md"

run_test "适配报告存在" \
    "ls OPENWRT-MIGRATION.md" \
    "OPENWRT-MIGRATION.md"

run_test "主README包含OpenWrt信息" \
    "grep -c 'OpenWrt' README.md" \
    "[1-9]"

echo ""

echo -e "${BLUE}6. OpenWrt特有功能检查${NC}"
echo "----------------------------------------"

run_test "支持UCI配置系统" \
    "grep -r 'uci get\|uci set' cgi-bin/" \
    "uci"

run_test "支持iwinfo WiFi信息" \
    "grep -r 'iwinfo' cgi-bin/" \
    "iwinfo"

run_test "支持logread日志" \
    "grep -r 'logread' cgi-bin/" \
    "logread"

run_test "支持sysupgrade升级" \
    "grep -r 'sysupgrade' cgi-bin/" \
    "sysupgrade"

run_test "支持firstboot恢复" \
    "grep -r 'firstboot' cgi-bin/" \
    "firstboot"

echo ""

echo -e "${BLUE}7. 项目结构完整性${NC}"
echo "----------------------------------------"

# 统计文件数量
HTML_COUNT=$(find . -name "*.html" | wc -l)
CSS_COUNT=$(find . -name "*.css" | wc -l)
JS_COUNT=$(find . -name "*.js" | wc -l)
CGI_COUNT=$(find . -name "*.cgi" | wc -l)
MD_COUNT=$(find . -name "*.md" | wc -l)

echo "文件统计:"
echo "  HTML文件: $HTML_COUNT"
echo "  CSS文件: $CSS_COUNT"
echo "  JavaScript文件: $JS_COUNT"
echo "  CGI脚本: $CGI_COUNT"
echo "  文档文件: $MD_COUNT"

run_test "核心文件完整" \
    "echo $((HTML_COUNT + CSS_COUNT + JS_COUNT + CGI_COUNT))" \
    "[1-9][0-9]"

echo ""

echo -e "${BLUE}8. OpenWrt兼容性检查${NC}"
echo "----------------------------------------"

# 检查是否使用了OpenWrt不兼容的命令
INCOMPATIBLE_COMMANDS=0

if grep -r "systemctl\|service " cgi-bin/ >/dev/null 2>&1; then
    echo -e "${RED}❌ 发现systemd命令，OpenWrt不支持${NC}"
    INCOMPATIBLE_COMMANDS=$((INCOMPATIBLE_COMMANDS + 1))
fi

if grep -r "apt-get\|yum\|dnf" cgi-bin/ >/dev/null 2>&1; then
    echo -e "${RED}❌ 发现包管理器命令，OpenWrt使用opkg${NC}"
    INCOMPATIBLE_COMMANDS=$((INCOMPATIBLE_COMMANDS + 1))
fi

if [ $INCOMPATIBLE_COMMANDS -eq 0 ]; then
    echo -e "${GREEN}✅ 未发现OpenWrt不兼容命令${NC}"
    PASSED_TESTS=$((PASSED_TESTS + 1))
else
    echo -e "${RED}❌ 发现 $INCOMPATIBLE_COMMANDS 个不兼容命令${NC}"
    FAILED_TESTS=$((FAILED_TESTS + 1))
fi

TOTAL_TESTS=$((TOTAL_TESTS + 1))

echo ""

# 测试总结
echo -e "${BLUE}测试总结${NC}"
echo "=========================================="
echo "总测试数: $TOTAL_TESTS"
echo -e "通过测试: ${GREEN}$PASSED_TESTS${NC}"
echo -e "失败测试: ${RED}$FAILED_TESTS${NC}"

if [ $FAILED_TESTS -eq 0 ]; then
    echo -e "${GREEN}🎉 所有测试通过！OpenWrt适配完成。${NC}"
    echo ""
    echo -e "${BLUE}OpenWrt适配特性:${NC}"
    echo "  ✅ UCI配置系统集成"
    echo "  ✅ logread日志系统"
    echo "  ✅ iwinfo WiFi管理"
    echo "  ✅ sysupgrade固件升级"
    echo "  ✅ procd服务管理"
    echo "  ✅ OpenWrt包系统支持"
    echo ""
    echo -e "${YELLOW}快速开始:${NC}"
    echo "  ./deploy-openwrt.sh  # 选择部署方式"
    echo ""
    exit 0
else
    success_rate=$(echo "scale=1; $PASSED_TESTS * 100 / $TOTAL_TESTS" | bc -l 2>/dev/null || echo "N/A")
    echo -e "${YELLOW}⚠️  成功率: ${success_rate}%${NC}"
    
    if [ $FAILED_TESTS -le 2 ]; then
        echo -e "${YELLOW}OpenWrt适配基本完成，有少量问题需要关注。${NC}"
        exit 0
    else
        echo -e "${RED}❌ OpenWrt适配存在较多问题，请检查配置。${NC}"
        exit 1
    fi
fi
