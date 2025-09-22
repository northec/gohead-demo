# OpenWrt Package Makefile for GoAhead Web Management Interface

include $(TOPDIR)/rules.mk

PKG_NAME:=goahead-webui
PKG_VERSION:=2.0.0
PKG_RELEASE:=1

PKG_BUILD_DIR:=$(BUILD_DIR)/$(PKG_NAME)-$(PKG_VERSION)
PKG_SOURCE_DIR:=$(CURDIR)/../

include $(INCLUDE_DIR)/package.mk

define Package/goahead-webui
  SECTION:=net
  CATEGORY:=Network
  SUBMENU:=Web Servers/Proxies
  TITLE:=GoAhead Embedded Web Management Interface
  DEPENDS:=+goahead +busybox +uci +iwinfo +logread
  MAINTAINER:=Embedded Device Team
  URL:=https://github.com/embedthis/goahead
endef

define Package/goahead-webui/description
  A lightweight web management interface for OpenWrt embedded devices.
  Features include system monitoring, network configuration, log viewing,
  and firmware management through a modern responsive web interface.
endef

define Package/goahead-webui/conffiles
/etc/config/goahead-webui
/etc/goahead/goahead.conf
endef

define Build/Prepare
	$(INSTALL_DIR) $(PKG_BUILD_DIR)
	$(CP) $(PKG_SOURCE_DIR)/*.html $(PKG_BUILD_DIR)/
	$(CP) $(PKG_SOURCE_DIR)/css $(PKG_BUILD_DIR)/
	$(CP) $(PKG_SOURCE_DIR)/js $(PKG_BUILD_DIR)/
	$(CP) $(PKG_SOURCE_DIR)/cgi-bin $(PKG_BUILD_DIR)/
	$(CP) ./files/* $(PKG_BUILD_DIR)/
endef

define Build/Compile
	# 压缩JavaScript和CSS文件以节省空间
	if command -v uglifyjs >/dev/null 2>&1; then \
		uglifyjs $(PKG_BUILD_DIR)/js/app.js $(PKG_BUILD_DIR)/js/pages.js $(PKG_BUILD_DIR)/js/charts.js \
			-o $(PKG_BUILD_DIR)/js/app.min.js --compress --mangle; \
		mv $(PKG_BUILD_DIR)/js/app.min.js $(PKG_BUILD_DIR)/js/app.js; \
		rm -f $(PKG_BUILD_DIR)/js/pages.js $(PKG_BUILD_DIR)/js/charts.js; \
	fi
	
	if command -v csso >/dev/null 2>&1; then \
		csso $(PKG_BUILD_DIR)/css/style.css -o $(PKG_BUILD_DIR)/css/style.min.css; \
		mv $(PKG_BUILD_DIR)/css/style.min.css $(PKG_BUILD_DIR)/css/style.css; \
	fi
	
	# 删除开发文件
	rm -rf $(PKG_BUILD_DIR)/*.md $(PKG_BUILD_DIR)/docker* $(PKG_BUILD_DIR)/Dockerfile
endef

define Package/goahead-webui/install
	# 安装Web文件
	$(INSTALL_DIR) $(1)/www/goahead
	$(INSTALL_DATA) $(PKG_BUILD_DIR)/*.html $(1)/www/goahead/
	
	$(INSTALL_DIR) $(1)/www/goahead/css
	$(INSTALL_DATA) $(PKG_BUILD_DIR)/css/*.css $(1)/www/goahead/css/
	
	$(INSTALL_DIR) $(1)/www/goahead/js
	$(INSTALL_DATA) $(PKG_BUILD_DIR)/js/*.js $(1)/www/goahead/js/
	
	# 安装CGI脚本
	$(INSTALL_DIR) $(1)/www/goahead/cgi-bin
	$(INSTALL_BIN) $(PKG_BUILD_DIR)/cgi-bin/*.cgi $(1)/www/goahead/cgi-bin/
	
	# 安装配置文件
	$(INSTALL_DIR) $(1)/etc/goahead
	$(INSTALL_CONF) $(PKG_BUILD_DIR)/goahead.conf $(1)/etc/goahead/
	
	$(INSTALL_DIR) $(1)/etc/config
	$(INSTALL_CONF) $(PKG_BUILD_DIR)/goahead-webui.config $(1)/etc/config/goahead-webui
	
	# 安装启动脚本
	$(INSTALL_DIR) $(1)/etc/init.d
	$(INSTALL_BIN) $(PKG_BUILD_DIR)/goahead-webui.init $(1)/etc/init.d/goahead-webui
	
	# 安装UCI脚本
	$(INSTALL_DIR) $(1)/etc/uci-defaults
	$(INSTALL_BIN) $(PKG_BUILD_DIR)/99-goahead-webui $(1)/etc/uci-defaults/
endef

define Package/goahead-webui/postinst
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || {
	# 启用服务
	/etc/init.d/goahead-webui enable
	
	# 配置防火墙规则
	uci add firewall rule
	uci set firewall.@rule[-1].name='Allow-GoAhead-WebUI'
	uci set firewall.@rule[-1].src='lan'
	uci set firewall.@rule[-1].proto='tcp'
	uci set firewall.@rule[-1].dest_port='80'
	uci set firewall.@rule[-1].target='ACCEPT'
	uci commit firewall
	
	# 重启防火墙
	/etc/init.d/firewall reload
	
	# 启动服务
	/etc/init.d/goahead-webui start
	
	echo "GoAhead Web Management Interface installed successfully!"
	echo "Access via: http://$(uci get network.lan.ipaddr)/"
}
endef

define Package/goahead-webui/prerm
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || {
	# 停止服务
	/etc/init.d/goahead-webui stop
	/etc/init.d/goahead-webui disable
}
endef

$(eval $(call BuildPackage,goahead-webui))
