package handlers

import (
	"foodiestats/models" // 假设你的模型在 models 包
	"net/http"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// 定义一个环境结构体
type Env struct {
	DB *gorm.DB
}

// 逻辑处理：创建报表并自动计算指标
func (e *Env) CreateReport(c *gin.Context) {
	var report models.DailyReport
	if err := c.ShouldBindJSON(&report); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "数据格式错误: " + err.Error()})
		return
	}

	// 后端严格校验必填项 (A, B, C, D)
	if report.Revenue == 0 || report.VariableCost == 0 || report.FixedCost == 0 || report.WasteCost == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "A, B, C, D 四项核心数值不能为空或零"})
		return
	}

	// 后端二次计算（防止前端篡改数据）
	report.GrossMargin = ((report.Revenue - report.VariableCost) / report.Revenue) * 100
	report.NetProfit = report.Revenue - report.VariableCost - report.FixedCost

	// 存入 SQLite
	if err := e.DB.Create(&report).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "保存失败: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "今日损益已记录", "data": report})
}

func (e *Env) GetReports(c *gin.Context) {
	var reports []models.DailyReport
	e.DB.Order("date desc").Find(&reports)
	c.JSON(http.StatusOK, reports)
}

// GetStats 获取统计信息
func (e *Env) GetStats(c *gin.Context) {
	var stats struct {
		TotalCount   int64   `json:"total_count"`
		TotalRevenue float64 `json:"total_revenue"`
		AvgMargin    float64 `json:"avg_margin"`
		TotalProfit  float64 `json:"total_profit"`
	}

	// 统计总记录数
	e.DB.Model(&models.DailyReport{}).Count(&stats.TotalCount)

	// 如果没有任何记录，直接返回
	if stats.TotalCount == 0 {
		c.JSON(http.StatusOK, stats)
		return
	}

	// 计算总营业额、平均毛利率、总净盈亏
	var results []struct {
		Revenue     float64
		GrossMargin float64
		NetProfit   float64
	}
	e.DB.Model(&models.DailyReport{}).
		Select("revenue, gross_margin, net_profit").
		Find(&results)

	for _, r := range results {
		stats.TotalRevenue += r.Revenue
		stats.AvgMargin += r.GrossMargin
		stats.TotalProfit += r.NetProfit
	}

	stats.AvgMargin = stats.AvgMargin / float64(stats.TotalCount)

	c.JSON(http.StatusOK, stats)
}
