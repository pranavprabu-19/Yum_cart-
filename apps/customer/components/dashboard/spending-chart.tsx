"use client"

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from "recharts"
import { GlassCard } from "@/components/ui/glass-card"
import { formatPrice } from "@yum-cart/lib"

interface SpendingChartProps {
    monthlySpending: { name: string; amount: number }[]
    categorySpending: { name: string; value: number }[]
}

const COLORS = ['#f97316', '#3b82f6', '#10b981', '#ef4444', '#8b5cf6', '#f59e0b', '#ec4899', '#6366f1']

export function SpendingChart({ monthlySpending, categorySpending }: SpendingChartProps) {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 my-8">
            {/* Monthly Spending Bar Chart */}
            <GlassCard className="p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-6">Monthly Spending</h3>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={monthlySpending}
                            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#6b7280', fontSize: 12 }}
                                dy={10}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#6b7280', fontSize: 12 }}
                                tickFormatter={(value) => `₹${value}`}
                            />
                            <Tooltip
                                cursor={{ fill: 'rgba(249, 115, 22, 0.1)' }}
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                formatter={(value: any) => [formatPrice(Number(value)), 'Spent']}
                            />
                            <Bar
                                dataKey="amount"
                                fill="#f97316"
                                radius={[4, 4, 0, 0]}
                                barSize={40}
                                animationDuration={1500}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </GlassCard>

            {/* Category Spending Pie Chart */}
            <GlassCard className="p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-6">Food Preferences</h3>
                <div className="h-[300px] w-full flex items-center justify-center">
                    {categorySpending.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={categorySpending}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {categorySpending.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                    formatter={(value: any) => [formatPrice(Number(value)), 'Spent']}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="text-gray-400 text-sm">No category data available</div>
                    )}
                </div>
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {categorySpending.map((entry, index) => (
                        <div key={index} className="flex items-center gap-2 text-xs text-gray-600">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                            <span className="truncate">{entry.name}</span>
                        </div>
                    ))}
                </div>
            </GlassCard>
        </div>
    )
}
