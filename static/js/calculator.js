/**
 * 食刻 (FoodieStats) 核心业务计算逻辑
 */
const FoodieCalculator = {
    // 1. 初始化并绑定事件
    init() {
        this.form = document.getElementById('profitForm');
        this.inputs = {
            A: this.form.querySelector('input[name="revenue"]'),
            B: this.form.querySelector('input[name="variable_cost"]'),
            C: this.form.querySelector('input[name="fixed_cost"]'),
            D: this.form.querySelector('input[name="waste_cost"]')
        };
        this.displays = {
            margin: document.getElementById('display-margin'),
            profit: document.getElementById('display-profit')
        };

        this.bindEvents();
    },

    // 2. 绑定输入监听
    bindEvents() {
        const triggerInputs = [this.inputs.A, this.inputs.B, this.inputs.C];
        triggerInputs.forEach(el => {
            el.addEventListener('input', () => this.updateMetrics());
        });

        // 模块五：损耗专项排查逻辑
        const wasteReasonSelect = this.form.querySelector('select[name="waste_reason"]');
        const improvementSelect = this.form.querySelector('select[name="improvement"]');

        // 逻辑联动：根据剩菜原因自动建议改进动作
        wasteReasonSelect.addEventListener('change', (e) => {
            const reason = e.target.value;
            if (reason === "备货预估过多 (客流没达到预期)") {
                improvementSelect.value = "减少采购量";
            } else if (reason === "制作失误 (做错单或炒焦等)") {
                improvementSelect.value = "减量预制";
            } else if (reason === "菜品口味问题 (客人点多但没吃完)") {
                improvementSelect.value = "维持现状"; // 建议进一步检查配方
            }
        });

        // 表单提交处理
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    },

    // 3. 核心计算与 UI 更新
    updateMetrics() {
        const a = parseFloat(this.inputs.A.value) || 0;
        const b = parseFloat(this.inputs.B.value) || 0;
        const c = parseFloat(this.inputs.C.value) || 0;

        // 计算毛利率 [(A - B) ÷ A]
        if (a > 0) {
            const margin = ((a - b) / a) * 100;
            this.displays.margin.innerText = `${margin.toFixed(2)} %`;
            this.updateStatusStyle(this.displays.margin, margin);
        } else {
            this.displays.margin.innerText = '-- %';
            this.displays.margin.className = "metric-value";
        }

        // 计算净盈亏 (A - B - C)
        const netProfit = a - b - c;
        this.displays.profit.innerText = `${netProfit >= 0 ? '+' : ''}${netProfit.toFixed(2)} 元`;
        this.updateProfitStyle(this.displays.profit, netProfit);
    },

    // 4. 根据业务基准线更新样式
    updateStatusStyle(el, value) {
        // 餐饮基准线：55%以上为优，低于50%必须排查食材损耗
        if (value >= 55) {
            el.style.color = '#10b981';
        } else if (value < 50) {
            el.style.color = '#ef4444';
        } else {
            el.style.color = '#f59e0b';
        }
        el.className = "metric-value";
    },

    // 更新净盈亏样式
    updateProfitStyle(el, value) {
        if (value >= 0) {
            el.style.color = '#10b981';
        } else {
            el.style.color = '#ef4444';
        }
        el.className = "metric-value";
    },

    // 5. 提交逻辑
    async handleSubmit(e) {
        e.preventDefault();
        const formData = new FormData(this.form);
        const data = Object.fromEntries(formData.entries());

        // 类型转换：确保数值字段正确转换，避免 NaN
        const numericFields = ['revenue', 'variable_cost', 'fixed_cost', 'waste_cost', 'meat_cost', 'veg_cost', 'other_material_cost', 'labor_cost', 'rent_cost', 'utility_cost', 'other_fixed_cost'];
        numericFields.forEach(field => {
            const value = data[field];
            if (value && value.trim() !== '') {
                const num = parseFloat(value);
                data[field] = isNaN(num) ? 0 : num;
            } else {
                data[field] = 0;
            }
        });

        // 日期格式转换：将 "YYYY-MM-DD" 转换为 RFC3339 格式 "YYYY-MM-DDT00:00:00Z"
        if (data.date) {
            data.date = data.date + 'T00:00:00Z';
        }

        // 清理空字符串字段（可选字段如果为空则设为空字符串，而不是 undefined）
        const stringFields = ['waste_items', 'waste_reason', 'improvement', 'note'];
        stringFields.forEach(field => {
            if (!data[field]) {
                data[field] = '';
            }
        });

        // 发送给后端 Go 接口
        try {
            const response = await fetch('/api/reports', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                // 提交成功后跳转到历史页面
                window.location.href = '/history';
            } else {
                const err = await response.json();
                alert(`保存失败: ${err.error}`);
            }
        } catch (error) {
            alert('网络连接错误，请检查服务器。');
        }
    }
};

// 页面加载完成后启动
document.addEventListener('DOMContentLoaded', () => FoodieCalculator.init());