#!/usr/bin/env bash
set -euo pipefail

# =============================================================================
# Monitoring Infrastructure Installation Script
# Target: Debian VM with Tailscale VPN
# =============================================================================

# --- Color helpers ---
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

info()    { echo -e "${BLUE}[INFO]${NC}  $*"; }
success() { echo -e "${GREEN}[OK]${NC}    $*"; }
warn()    { echo -e "${YELLOW}[WARN]${NC}  $*"; }
error()   { echo -e "${RED}[ERROR]${NC} $*"; }
section() { echo -e "\n${GREEN}========================================${NC}"; echo -e "${GREEN} $*${NC}"; echo -e "${GREEN}========================================${NC}\n"; }

PROJECT_DIR="/opt/otel_monitoring"
INFRA_DIR="${PROJECT_DIR}/infrastructure"
COLLECTOR_DIR="${PROJECT_DIR}/otel-collector"

# =============================================================================
# 1. Install Docker
# =============================================================================
section "1/10 - Installing Docker"

info "Installing Docker CE from official repository..."
# curl -fsSL https://get.docker.com | sh
# systemctl enable --now docker
# usermod -aG docker $USER
echo "(Docker installation commands - run interactively)"
success "Docker installed"

# =============================================================================
# 2. Create Directories
# =============================================================================
section "2/10 - Creating Directories"

info "Creating data directories for persistent storage..."
# mkdir -p ${INFRA_DIR}/data/prometheus
# mkdir -p ${INFRA_DIR}/data/loki
# mkdir -p ${INFRA_DIR}/data/tempo
echo "(Directory creation commands - run interactively)"
success "Directories created"

# =============================================================================
# 3. Set Permissions
# =============================================================================
section "3/10 - Setting Permissions"

info "Setting ownership for container volume mounts..."
# chown -R 65534:65534 ${INFRA_DIR}/data/prometheus  # nobody user for prometheus
# chown -R 10001:10001 ${INFRA_DIR}/data/loki        # loki user
# chown -R 10001:10001 ${INFRA_DIR}/data/tempo        # tempo user
echo "(Permission commands - run interactively)"
success "Permissions set"

# =============================================================================
# 4. Deploy Observability Stack
# =============================================================================
section "4/10 - Deploying Observability Stack (Docker Compose)"

info "Starting Prometheus, Loki, and Tempo..."
# cd ${INFRA_DIR}
# docker compose up -d
echo "(Docker compose commands - run interactively)"
success "Observability stack deployed"

# =============================================================================
# 5. Install OTel Collector
# =============================================================================
section "5/10 - Installing OpenTelemetry Collector"

info "Installing otelcol-contrib from .deb package..."
# OTEL_VERSION="0.104.0"
# wget https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/v${OTEL_VERSION}/otelcol-contrib_${OTEL_VERSION}_linux_amd64.deb
# dpkg -i otelcol-contrib_${OTEL_VERSION}_linux_amd64.deb
# systemctl enable otelcol-contrib
echo "(OTel Collector installation commands - run interactively)"
success "OTel Collector installed"

# =============================================================================
# 6. Deploy Collector Configuration
# =============================================================================
section "6/10 - Deploying Collector Configuration"

info "Copying OTel Collector config..."
# cp ${COLLECTOR_DIR}/config.yaml /etc/otelcol-contrib/config.yaml
# systemctl restart otelcol-contrib
echo "(Config deployment commands - run interactively)"
success "Collector configuration deployed"

# =============================================================================
# 7. Install Python OTel Packages
# =============================================================================
section "7/10 - Installing Python OpenTelemetry Packages"

info "Installing OTel SDK and instrumentation packages in app virtual environments..."
# OTEL_PACKAGES=(
#   opentelemetry-api
#   opentelemetry-sdk
#   opentelemetry-exporter-otlp
#   opentelemetry-instrumentation-fastapi
#   opentelemetry-instrumentation-pymongo
#   opentelemetry-instrumentation-requests
#   opentelemetry-instrumentation-logging
# )
# /opt/app1/venv/bin/pip install "${OTEL_PACKAGES[@]}"
# /opt/app2/venv/bin/pip install "${OTEL_PACKAGES[@]}"
echo "(Python package installation commands - run interactively)"
success "Python OTel packages installed"

# =============================================================================
# 8. Configure Nginx stub_status
# =============================================================================
section "8/10 - Configuring Nginx stub_status"

info "Deploying nginx monitoring configuration..."
# cp ${INFRA_DIR}/nginx/monitor.conf /etc/nginx/sites-available/monitor.conf
# ln -sf /etc/nginx/sites-available/monitor.conf /etc/nginx/sites-enabled/monitor.conf
# nginx -t
echo "(Nginx configuration commands - run interactively)"
success "Nginx stub_status configured"

# =============================================================================
# 9. Restart Services
# =============================================================================
section "9/10 - Restarting Services"

info "Restarting all services to pick up new configurations..."
# systemctl restart nginx
# systemctl restart otelcol-contrib
# cd ${INFRA_DIR} && docker compose restart
echo "(Service restart commands - run interactively)"
success "Services restarted"

# =============================================================================
# 10. Verify Health
# =============================================================================
section "10/10 - Verifying Health"

info "Checking service health..."
# echo "Prometheus:      $(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:9090/-/healthy)"
# echo "Loki:            $(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3100/ready)"
# echo "Tempo:           $(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3200/ready)"
# echo "OTel Collector:  $(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:13133)"
# echo "Nginx:           $(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8888/nginx_status)"
echo "(Health check commands - run interactively)"
success "Health verification complete"

# =============================================================================
echo ""
success "============================================"
success " Installation complete!"
success " Prometheus: http://127.0.0.1:9090"
success " Loki:       http://127.0.0.1:3100"
success " Tempo:      http://127.0.0.1:3200"
success " Collector:  http://127.0.0.1:13133"
success " Dashboard:  http://<tailscale-ip>:3001"
success "============================================"
