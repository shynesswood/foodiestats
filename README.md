# 食刻 FoodieStats

一个简洁实用的餐饮经营数据管理系统，帮助餐饮从业者记录和分析每日经营数据，掌握经营状况。

## 功能特性

- 📊 **每日数据录入**：记录营业额、变动成本、固定开支、损耗等核心经营数据
- 📈 **实时指标计算**：自动计算毛利率和净盈亏，实时显示经营状况
- 📋 **历史记录查看**：查看所有历史记录，支持日期筛选和多种排序方式
- 📉 **统计分析**：提供总营业额、平均毛利率、总净盈亏等统计信息
- ⚠️ **损耗专项排查**：重点记录和分析食材损耗，帮助优化经营
- 🎯 **基准线提示**：自动提示毛利率基准线（55%以上为优，低于50%需排查）

## 技术栈

### 后端
- **Go 1.25.1** - 编程语言
- **Gin** - Web 框架
- **GORM** - ORM 框架
- **SQLite** - 数据库

### 前端
- **HTML5** - 页面结构
- **Tailwind CSS** - 样式框架
- **Vanilla JavaScript** - 业务逻辑

## 项目结构

```
foodiestats/
├── database/          # 数据库相关
│   └── db.go         # 数据库初始化
├── handlers/         # 请求处理
│   └── report.go     # 报表相关接口
├── models/           # 数据模型
│   └── model.go      # DailyReport 模型
├── static/           # 静态资源
│   ├── index.html    # 数据录入页面
│   ├── history.html  # 历史记录页面
│   └── js/           # JavaScript 文件
│       ├── calculator.js  # 计算逻辑
│       └── history.js     # 历史记录逻辑
├── main.go           # 程序入口
├── go.mod            # Go 模块定义
└── README.md         # 项目说明
```

## 快速开始

### 环境要求

- Go 1.25.1 或更高版本
- 现代浏览器（Chrome、Firefox、Safari、Edge）

### 安装步骤

1. **克隆项目**
```bash
git clone <repository-url>
cd foodiestats
```

2. **安装依赖**
```bash
go mod download
```

3. **运行项目**
```bash
go run main.go
```

4. **访问应用**
   - 打开浏览器访问：http://localhost:8080
   - 数据录入页面：http://localhost:8080
   - 历史记录页面：http://localhost:8080/history

## 使用说明

### 数据录入

1. 填写基础信息：日期和今日总营业额 (A)
2. 填写变动成本：肉类、蔬菜、调料等成本，以及变动成本总计 (B)
3. 填写固定开支：人工、房租、水电等，以及固定开支总计 (C)
4. 查看核心指标：系统自动计算毛利率和净盈亏
5. 记录损耗信息：填写剩菜成本 (D)、剩余品类、原因和改进措施
6. 添加备注：记录特殊情况（如天气、活动等）
7. 提交数据：提交后自动跳转到历史记录页面

### 历史记录查看

- **统计概览**：查看总记录数、总营业额、平均毛利率、总净盈亏
- **筛选功能**：按日期范围筛选记录
- **排序功能**：按日期、营业额、毛利率排序
- **详细信息**：查看每条记录的完整数据

## API 接口

### 提交每日报表
```
POST /api/reports
Content-Type: application/json

{
  "date": "2024-01-01T00:00:00Z",
  "revenue": 10000.00,
  "variable_cost": 4000.00,
  "fixed_cost": 2000.00,
  "waste_cost": 200.00,
  ...
}
```

### 获取历史记录
```
GET /api/reports
```

### 获取统计信息
```
GET /api/stats
```

## 数据模型

### DailyReport（每日报表）

| 字段 | 类型 | 说明 | 必填 |
|------|------|------|------|
| ID | uint | 主键 | - |
| Date | time.Time | 日期 | ✅ |
| Revenue | float64 | 营业额 (A) | ✅ |
| VariableCost | float64 | 变动成本 (B) | ✅ |
| FixedCost | float64 | 固定成本 (C) | ✅ |
| WasteCost | float64 | 损耗成本 (D) | ✅ |
| GrossMargin | float64 | 毛利率（自动计算） | - |
| NetProfit | float64 | 净盈亏（自动计算） | - |
| ... | ... | 其他字段 | - |

## 核心计算公式

### 毛利率
```
毛利率 = [(营业额 - 变动成本) ÷ 营业额] × 100%
```

**基准线：**
- 55% 以上：优秀
- 50% - 55%：良好
- 低于 50%：需排查食材损耗

### 净盈亏
```
净盈亏 = 营业额 - 变动成本 - 固定成本
```

**说明：**
- 结果为正：盈利
- 结果为负：亏损

## 开发说明

### 数据库初始化

项目使用 SQLite 数据库，首次运行时会自动创建 `foodiestats.db` 文件和 `daily_reports` 表。

### 代码结构

- `database/db.go`：数据库连接和自动迁移
- `handlers/report.go`：API 接口处理逻辑
- `models/model.go`：数据模型定义
- `static/`：前端静态资源

### 扩展开发

如需添加新功能，可以：
1. 在 `models/model.go` 中添加新字段
2. 在 `handlers/report.go` 中添加新的处理函数
3. 在 `main.go` 中注册新路由
4. 在前端页面中添加对应的 UI 和逻辑

## 注意事项

1. **数据验证**：后端会对必填项（A、B、C、D）进行严格校验
2. **自动计算**：毛利率和净盈亏由后端计算，防止前端数据篡改
3. **日期唯一性**：同一日期只能录入一条记录
4. **数据备份**：建议定期备份 `foodiestats.db` 文件

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

## 联系方式

如有问题或建议，请通过 Issue 反馈。

