/**
 * 历史记录查看页面逻辑
 */
const HistoryViewer = {
    reports: [],
    filteredReports: [],

    // 初始化
    init() {
        this.bindEvents();
        this.loadReports();
    },

    // 绑定事件
    bindEvents() {
        document.getElementById('refreshBtn').addEventListener('click', () => this.loadReports());
        document.getElementById('filterBtn').addEventListener('click', () => this.applyFilters());
        
        // 回车键触发筛选
        ['startDate', 'endDate'].forEach(id => {
            document.getElementById(id).addEventListener('change', () => this.applyFilters());
        });
        document.getElementById('sortBy').addEventListener('change', () => this.applyFilters());
    },

    // 加载报告列表
    async loadReports() {
        try {
            const response = await fetch('/api/reports');
            if (!response.ok) {
                throw new Error('加载失败');
            }
            this.reports = await response.json();
            this.applyFilters();
        } catch (error) {
            alert('加载历史记录失败: ' + error.message);
            this.showEmptyState();
        }
    },

    // 应用筛选和排序
    applyFilters() {
        let filtered = [...this.reports];

        // 日期范围筛选
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;
        
        if (startDate) {
            const start = new Date(startDate);
            filtered = filtered.filter(report => {
                const reportDate = new Date(report.date);
                return reportDate >= start;
            });
        }
        
        if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999); // 包含整天
            filtered = filtered.filter(report => {
                const reportDate = new Date(report.date);
                return reportDate <= end;
            });
        }

        // 排序
        const sortBy = document.getElementById('sortBy').value;
        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'date_desc':
                    return new Date(b.date) - new Date(a.date);
                case 'date_asc':
                    return new Date(a.date) - new Date(b.date);
                case 'revenue_desc':
                    return b.revenue - a.revenue;
                case 'revenue_asc':
                    return a.revenue - b.revenue;
                case 'margin_desc':
                    return b.gross_margin - a.gross_margin;
                case 'margin_asc':
                    return a.gross_margin - b.gross_margin;
                default:
                    return 0;
            }
        });

        this.filteredReports = filtered;
        this.updateStats();
        this.renderReports();
    },

    // 更新统计信息
    updateStats() {
        const reports = this.filteredReports;
        
        if (reports.length === 0) {
            document.getElementById('totalCount').textContent = '0';
            document.getElementById('totalRevenue').textContent = '0 元';
            document.getElementById('avgMargin').textContent = '-- %';
            document.getElementById('totalProfit').textContent = '0 元';
            return;
        }

        const totalCount = reports.length;
        const totalRevenue = reports.reduce((sum, r) => sum + r.revenue, 0);
        const avgMargin = reports.reduce((sum, r) => sum + r.gross_margin, 0) / totalCount;
        const totalProfit = reports.reduce((sum, r) => sum + r.net_profit, 0);

        document.getElementById('totalCount').textContent = totalCount;
        document.getElementById('totalRevenue').textContent = totalRevenue.toFixed(2) + ' 元';
        document.getElementById('avgMargin').textContent = avgMargin.toFixed(2) + ' %';
        document.getElementById('totalProfit').textContent = totalProfit.toFixed(2) + ' 元';
    },

    // 渲染报告列表
    renderReports() {
        const container = document.getElementById('reportsList');
        const emptyState = document.getElementById('emptyState');

        if (this.filteredReports.length === 0) {
            container.innerHTML = '';
            emptyState.classList.remove('hidden');
            return;
        }

        emptyState.classList.add('hidden');
        container.innerHTML = this.filteredReports.map(report => this.renderReportCard(report)).join('');
    },

    // 渲染单个报告卡片
    renderReportCard(report) {
        const date = new Date(report.date);
        const dateStr = date.toLocaleDateString('zh-CN', { 
            year: 'numeric', 
            month: '2-digit', 
            day: '2-digit' 
        });

        const marginColor = report.gross_margin >= 55 ? 'text-green-600' : 
                           report.gross_margin < 50 ? 'text-red-600' : 'text-yellow-600';
        const profitColor = report.net_profit >= 0 ? 'text-green-600' : 'text-red-600';
        const marginBadge = report.gross_margin >= 55 ? 'bg-green-100 text-green-800' :
                           report.gross_margin < 50 ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800';

        return `
            <div class="report-card">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <h3 class="text-xl font-bold text-gray-800">${dateStr}</h3>
                        <p class="text-sm text-gray-500">ID: ${report.id}</p>
                    </div>
                    <div class="text-right">
                        <span class="badge ${marginBadge}">毛利率 ${report.gross_margin.toFixed(2)}%</span>
                    </div>
                </div>

                <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                        <p class="text-xs text-gray-500 mb-1">营业额 (A)</p>
                        <p class="text-lg font-bold text-gray-800">¥${report.revenue.toFixed(2)}</p>
                    </div>
                    <div>
                        <p class="text-xs text-gray-500 mb-1">变动成本 (B)</p>
                        <p class="text-lg font-semibold text-gray-700">¥${report.variable_cost.toFixed(2)}</p>
                    </div>
                    <div>
                        <p class="text-xs text-gray-500 mb-1">固定成本 (C)</p>
                        <p class="text-lg font-semibold text-gray-700">¥${report.fixed_cost.toFixed(2)}</p>
                    </div>
                    <div>
                        <p class="text-xs text-gray-500 mb-1">损耗成本 (D)</p>
                        <p class="text-lg font-semibold text-red-600">¥${report.waste_cost.toFixed(2)}</p>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <p class="text-xs text-gray-500 mb-1">毛利率</p>
                        <p class="text-xl font-bold ${marginColor}">${report.gross_margin.toFixed(2)}%</p>
                    </div>
                    <div>
                        <p class="text-xs text-gray-500 mb-1">净盈亏</p>
                        <p class="text-xl font-bold ${profitColor}">¥${report.net_profit.toFixed(2)}</p>
                    </div>
                </div>

                ${this.renderDetailSection(report)}
            </div>
        `;
    },

    // 渲染详细信息部分
    renderDetailSection(report) {
        const hasDetails = report.waste_items || report.waste_reason || report.improvement || report.note;
        
        if (!hasDetails) {
            return '';
        }

        let html = '<div class="border-t pt-4 mt-4 space-y-2">';
        
        if (report.waste_items) {
            html += `<div><span class="text-xs text-gray-500">剩余品类:</span> <span class="text-sm text-gray-700">${report.waste_items}</span></div>`;
        }
        
        if (report.waste_reason) {
            html += `<div><span class="text-xs text-gray-500">剩菜原因:</span> <span class="text-sm text-gray-700">${report.waste_reason}</span></div>`;
        }
        
        if (report.improvement) {
            html += `<div><span class="text-xs text-gray-500">改进动作:</span> <span class="text-sm text-blue-600">${report.improvement}</span></div>`;
        }
        
        if (report.note) {
            html += `<div><span class="text-xs text-gray-500">备注:</span> <span class="text-sm text-gray-700">${report.note}</span></div>`;
        }
        
        html += '</div>';
        return html;
    },

    // 显示空状态
    showEmptyState() {
        document.getElementById('reportsList').innerHTML = '';
        document.getElementById('emptyState').classList.remove('hidden');
    }
};

// 页面加载完成后启动
document.addEventListener('DOMContentLoaded', () => HistoryViewer.init());

