# GoAhead 嵌入式设备管理后台 Makefile

.PHONY: help build run stop clean test deploy logs shell backup restore

# 默认目标
.DEFAULT_GOAL := help

# 项目配置
PROJECT_NAME := goahead-embedded-demo
CONTAINER_NAME := goahead-demo
IMAGE_NAME := $(PROJECT_NAME):latest
NETWORK_NAME := goahead_network
PORT := 8080

# 颜色定义
RED := \033[0;31m
GREEN := \033[0;32m
YELLOW := \033[1;33m
BLUE := \033[0;34m
NC := \033[0m # No Color

help: ## 显示帮助信息
	@echo "$(BLUE)GoAhead 嵌入式设备管理后台$(NC)"
	@echo "$(BLUE)========================================$(NC)"
	@echo ""
	@echo "$(GREEN)可用命令:$(NC)"
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  $(YELLOW)%-15s$(NC) %s\n", $$1, $$2}' $(MAKEFILE_LIST)
	@echo ""
	@echo "$(GREEN)示例:$(NC)"
	@echo "  make build          # 构建Docker镜像"
	@echo "  make run            # 启动服务"
	@echo "  make test           # 运行测试"
	@echo "  make logs           # 查看日志"
	@echo ""

build: ## 构建Docker镜像
	@echo "$(BLUE)构建Docker镜像...$(NC)"
	docker build -t $(IMAGE_NAME) .
	@echo "$(GREEN)✅ 镜像构建完成$(NC)"

build-prod: ## 构建生产环境镜像
	@echo "$(BLUE)构建生产环境镜像...$(NC)"
	docker-compose -f docker-compose.prod.yml build
	@echo "$(GREEN)✅ 生产环境镜像构建完成$(NC)"

run: ## 启动开发环境服务
	@echo "$(BLUE)启动开发环境服务...$(NC)"
	docker-compose up -d
	@echo "$(GREEN)✅ 服务启动完成$(NC)"
	@echo "$(YELLOW)访问地址: http://localhost:$(PORT)$(NC)"

run-prod: ## 启动生产环境服务
	@echo "$(BLUE)启动生产环境服务...$(NC)"
	docker-compose -f docker-compose.prod.yml up -d
	@echo "$(GREEN)✅ 生产环境服务启动完成$(NC)"

run-with-proxy: ## 启动服务（包含Nginx代理）
	@echo "$(BLUE)启动服务（包含Nginx代理）...$(NC)"
	docker-compose -f docker-compose.prod.yml --profile proxy up -d
	@echo "$(GREEN)✅ 服务启动完成（包含代理）$(NC)"

run-with-monitoring: ## 启动服务（包含监控）
	@echo "$(BLUE)启动服务（包含监控）...$(NC)"
	docker-compose -f docker-compose.prod.yml --profile monitoring up -d
	@echo "$(GREEN)✅ 服务启动完成（包含监控）$(NC)"

stop: ## 停止服务
	@echo "$(BLUE)停止服务...$(NC)"
	docker-compose down
	docker-compose -f docker-compose.prod.yml down
	@echo "$(GREEN)✅ 服务已停止$(NC)"

restart: stop run ## 重启服务

clean: ## 清理Docker资源
	@echo "$(BLUE)清理Docker资源...$(NC)"
	docker-compose down -v --remove-orphans
	docker-compose -f docker-compose.prod.yml down -v --remove-orphans
	docker system prune -f
	@echo "$(GREEN)✅ 清理完成$(NC)"

test: ## 运行功能测试
	@echo "$(BLUE)运行功能测试...$(NC)"
	@if [ -f test.sh ]; then \
		chmod +x test.sh && ./test.sh; \
	else \
		echo "$(RED)❌ 测试脚本不存在$(NC)"; \
	fi

test-quick: ## 快速测试（仅检查服务状态）
	@echo "$(BLUE)快速测试服务状态...$(NC)"
	@if curl -s -f http://localhost:$(PORT)/index.html > /dev/null; then \
		echo "$(GREEN)✅ 服务正常运行$(NC)"; \
	else \
		echo "$(RED)❌ 服务无法访问$(NC)"; \
	fi

deploy: build run test ## 完整部署流程（构建、运行、测试）
	@echo "$(GREEN)🎉 部署完成！$(NC)"

logs: ## 查看服务日志
	@echo "$(BLUE)查看服务日志...$(NC)"
	docker-compose logs -f

logs-prod: ## 查看生产环境日志
	@echo "$(BLUE)查看生产环境日志...$(NC)"
	docker-compose -f docker-compose.prod.yml logs -f

shell: ## 进入容器Shell
	@echo "$(BLUE)进入容器Shell...$(NC)"
	docker exec -it $(CONTAINER_NAME) /bin/bash

status: ## 查看服务状态
	@echo "$(BLUE)服务状态:$(NC)"
	@docker ps --filter "name=$(CONTAINER_NAME)" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
	@echo ""
	@echo "$(BLUE)镜像信息:$(NC)"
	@docker images --filter "reference=$(PROJECT_NAME)" --format "table {{.Repository}}\t{{.Tag}}\t{{.Size}}\t{{.CreatedAt}}"

health: ## 健康检查
	@echo "$(BLUE)执行健康检查...$(NC)"
	@if docker exec $(CONTAINER_NAME) curl -f http://localhost/index.html > /dev/null 2>&1; then \
		echo "$(GREEN)✅ 容器健康状态正常$(NC)"; \
	else \
		echo "$(RED)❌ 容器健康状态异常$(NC)"; \
	fi

backup: ## 备份配置和数据
	@echo "$(BLUE)备份配置和数据...$(NC)"
	@mkdir -p backup/$(shell date +%Y%m%d_%H%M%S)
	@if docker ps --filter "name=$(CONTAINER_NAME)" | grep -q $(CONTAINER_NAME); then \
		docker exec $(CONTAINER_NAME) tar -czf /tmp/backup.tar.gz -C /tmp config logs; \
		docker cp $(CONTAINER_NAME):/tmp/backup.tar.gz backup/$(shell date +%Y%m%d_%H%M%S)/; \
		echo "$(GREEN)✅ 备份完成$(NC)"; \
	else \
		echo "$(YELLOW)⚠️  容器未运行，跳过备份$(NC)"; \
	fi

restore: ## 恢复配置和数据
	@echo "$(BLUE)恢复配置和数据...$(NC)"
	@echo "$(YELLOW)请手动指定备份文件路径$(NC)"

update: ## 更新服务（重新构建并重启）
	@echo "$(BLUE)更新服务...$(NC)"
	$(MAKE) build
	$(MAKE) restart
	$(MAKE) test-quick
	@echo "$(GREEN)✅ 服务更新完成$(NC)"

monitor: ## 查看资源使用情况
	@echo "$(BLUE)资源使用情况:$(NC)"
	@docker stats $(CONTAINER_NAME) --no-stream --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.NetIO}}\t{{.BlockIO}}"

network: ## 查看网络信息
	@echo "$(BLUE)网络信息:$(NC)"
	@docker network ls --filter "name=$(NETWORK_NAME)"
	@echo ""
	@docker network inspect $(NETWORK_NAME) 2>/dev/null | grep -A 5 "Containers" || echo "网络不存在"

volumes: ## 查看数据卷信息
	@echo "$(BLUE)数据卷信息:$(NC)"
	@docker volume ls --filter "name=goahead"

dev: ## 开发模式（挂载本地目录）
	@echo "$(BLUE)启动开发模式...$(NC)"
	docker run -d \
		--name $(CONTAINER_NAME)-dev \
		-p $(PORT):80 \
		-v $(PWD):/var/www/goahead \
		--rm \
		vulhub/goahead:5.1.4 \
		sh -c "chmod +x /var/www/goahead/cgi-bin/*.cgi && goahead -v --home /var/www/goahead"
	@echo "$(GREEN)✅ 开发模式启动完成$(NC)"

dev-stop: ## 停止开发模式
	@echo "$(BLUE)停止开发模式...$(NC)"
	docker stop $(CONTAINER_NAME)-dev 2>/dev/null || true
	@echo "$(GREEN)✅ 开发模式已停止$(NC)"

install: ## 安装依赖（检查Docker环境）
	@echo "$(BLUE)检查环境依赖...$(NC)"
	@command -v docker >/dev/null 2>&1 || { echo "$(RED)❌ Docker未安装$(NC)"; exit 1; }
	@command -v docker-compose >/dev/null 2>&1 || { echo "$(RED)❌ Docker Compose未安装$(NC)"; exit 1; }
	@echo "$(GREEN)✅ 环境检查通过$(NC)"

init: install ## 初始化项目（首次运行）
	@echo "$(BLUE)初始化项目...$(NC)"
	@mkdir -p logs config backup
	@chmod +x *.sh 2>/dev/null || true
	@echo "$(GREEN)✅ 项目初始化完成$(NC)"
	@echo "$(YELLOW)现在可以运行: make deploy$(NC)"
