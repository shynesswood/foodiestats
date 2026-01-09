package models

import "time"

type DailyReport struct {
	ID   uint      `gorm:"primaryKey" json:"id"`
	Date time.Time `gorm:"uniqueIndex" json:"date"`
	// 一、营业收入
	Revenue float64 `json:"revenue"` // A (必填)
	// 二、变动成本
	MeatCost          float64 `json:"meat_cost"`           // 选填
	VegCost           float64 `json:"veg_cost"`            // 选填
	OtherMaterialCost float64 `json:"other_material_cost"` // 选填
	VariableCost      float64 `json:"variable_cost"`       // B (必填)
	// 三、固定开支
	LaborCost      float64 `json:"labor_cost"`
	RentCost       float64 `json:"rent_cost"`
	UtilityCost    float64 `json:"utility_cost"`
	OtherFixedCost float64 `json:"other_fixed_cost"`
	FixedCost      float64 `json:"fixed_cost"` // C (必填)
	// 四、自动计算项
	GrossMargin float64 `json:"gross_margin"`
	NetProfit   float64 `json:"net_profit"`
	// 五、损耗
	WasteCost   float64 `json:"waste_cost"` // D (必填)
	WasteItems  string  `json:"waste_items"`
	WasteReason string  `json:"waste_reason"`
	Improvement string  `json:"improvement"`
	// 六、备注
	Note string `json:"note"`
}
