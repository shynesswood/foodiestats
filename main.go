package main

import (
	"foodiestats/database"
	"foodiestats/handlers"

	"github.com/gin-gonic/gin"
)

func main() {

	db := database.InitDB()
	// 实例化 handler 并注入 db
	reportHandler := &handlers.Env{DB: db}

	r := gin.Default()

	// 静态资源托管：将 static 文件夹映射到根路径
	r.StaticFile("/", "./static/index.html")
	r.StaticFile("/history", "./static/history.html")
	r.Static("/static", "./static")

	// 路由：提交每日报表
	r.POST("/api/reports", reportHandler.CreateReport)
	// 路由：获取历史列表（用于可视化展示）
	r.GET("/api/reports", reportHandler.GetReports)
	// 路由：获取统计信息
	r.GET("/api/stats", reportHandler.GetStats)

	r.Run(":8080") // 程序运行在 http://localhost:8080
}
