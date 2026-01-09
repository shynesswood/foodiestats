package database

import (
	"foodiestats/models"

	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
)

// InitDB 返回初始化好的 DB 实例
func InitDB() *gorm.DB {
	db, err := gorm.Open(sqlite.Open("foodiestats.db"), &gorm.Config{})
	if err != nil {
		panic("failed to connect database")
	}

	// 自动迁移：根据模型创建表结构
	err = db.AutoMigrate(&models.DailyReport{})
	if err != nil {
		panic("failed to migrate database: " + err.Error())
	}

	return db
}
