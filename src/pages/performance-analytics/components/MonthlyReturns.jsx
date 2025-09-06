import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { performanceAPI } from '../../../utils/api';

const MonthlyReturns = () => {
  const [selectedYear, setSelectedYear] = useState(2025);
  const [monthlyData, setMonthlyData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const years = [2023, 2024, 2025];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  useEffect(() => {
    const fetchMonthlyReturns = async () => {
      try {
        setLoading(true);
        const data = await performanceAPI.getMonthlyReturns();
        setMonthlyData(data);
      } catch (err) {
        setError('Failed to load monthly returns data');
        console.error('Error fetching monthly returns:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMonthlyReturns();
  }, []);

  const getReturnColor = (value) => {
    if (value === null) return 'bg-muted/20 text-muted-foreground';
    if (value > 3) return 'bg-success text-success-foreground';
    if (value > 1) return 'bg-success/70 text-success-foreground';
    if (value > 0) return 'bg-success/40 text-success-foreground';
    if (value > -1) return 'bg-destructive/40 text-destructive-foreground';
    if (value > -3) return 'bg-destructive/70 text-destructive-foreground';
    return 'bg-destructive text-destructive-foreground';
  };

  const calculateYearlyStats = (data) => {
    const validReturns = data?.filter(val => val !== null);
    const totalReturn = validReturns?.reduce((sum, val) => sum + val, 0);
    const positiveMonths = validReturns?.filter(val => val > 0)?.length;
    const negativeMonths = validReturns?.filter(val => val < 0)?.length;
    const bestMonth = Math.max(...validReturns);
    const worstMonth = Math.min(...validReturns);
    
    return {
      totalReturn: totalReturn?.toFixed(1),
      positiveMonths,
      negativeMonths,
      bestMonth: bestMonth?.toFixed(1),
      worstMonth: worstMonth?.toFixed(1),
      winRate: ((positiveMonths / validReturns?.length) * 100)?.toFixed(1)
    };
  };

  const yearlyStats = calculateYearlyStats(monthlyData?.[selectedYear] || []);

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 space-y-4 lg:space-y-0">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Monthly Returns Heatmap</h2>
          <p className="text-sm text-muted-foreground mt-1">Monthly performance visualization and statistics</p>
        </div>
        
        <div className="flex items-center space-x-2">
          {years?.map((year) => (
            <Button
              key={year}
              variant={selectedYear === year ? "default" : "ghost"}
              size="sm"
              onClick={() => setSelectedYear(year)}
              className="text-xs font-data"
            >
              {year}
            </Button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="text-center py-12">
          <div className="text-muted-foreground">Loading monthly returns data...</div>
        </div>
      )}

      {error && (
        <div className="text-center py-12 text-destructive">
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Heatmap Grid */}
          <div className="mb-6">
            <div className="grid grid-cols-12 gap-2 mb-4">
              {months?.map((month, index) => (
                <div key={month} className="text-center">
                  <div className="text-xs font-medium text-muted-foreground mb-2">{month}</div>
                  <div 
                    className={`h-16 rounded-lg flex items-center justify-center text-sm font-bold font-data transition-all duration-200 hover:scale-105 cursor-pointer ${
                      getReturnColor(monthlyData?.[selectedYear]?.[index])
                    }`}
                    title={`${month} ${selectedYear}: ${monthlyData?.[selectedYear]?.[index] !== null ? monthlyData?.[selectedYear]?.[index] + '%' : 'N/A'}`}
                  >
                    {monthlyData?.[selectedYear]?.[index] !== null 
                      ? `${monthlyData?.[selectedYear]?.[index] > 0 ? '+' : ''}${monthlyData?.[selectedYear]?.[index]}%`
                      : '-'
                    }
                  </div>
                </div>
              ))}
            </div>

            {/* Color Scale Legend */}
            <div className="flex items-center justify-center space-x-4 text-xs">
              <span className="text-muted-foreground">Negative</span>
              <div className="flex items-center space-x-1">
                <div className="w-4 h-4 bg-destructive rounded"></div>
                <div className="w-4 h-4 bg-destructive/70 rounded"></div>
                <div className="w-4 h-4 bg-destructive/40 rounded"></div>
                <div className="w-4 h-4 bg-muted/20 rounded"></div>
                <div className="w-4 h-4 bg-success/40 rounded"></div>
                <div className="w-4 h-4 bg-success/70 rounded"></div>
                <div className="w-4 h-4 bg-success rounded"></div>
              </div>
              <span className="text-muted-foreground">Positive</span>
            </div>
          </div>

          {/* Yearly Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
            <div className="bg-muted/10 rounded-lg p-4 text-center border border-border/30">
              <div className="text-lg font-bold text-foreground font-data">{yearlyStats?.totalReturn}%</div>
              <div className="text-xs text-muted-foreground">YTD Return</div>
            </div>
            <div className="bg-muted/10 rounded-lg p-4 text-center border border-border/30">
              <div className="text-lg font-bold text-success font-data">+{yearlyStats?.bestMonth}%</div>
              <div className="text-xs text-muted-foreground">Best Month</div>
            </div>
            <div className="bg-muted/10 rounded-lg p-4 text-center border border-border/30">
              <div className="text-lg font-bold text-destructive font-data">{yearlyStats?.worstMonth}%</div>
              <div className="text-xs text-muted-foreground">Worst Month</div>
            </div>
            <div className="bg-muted/10 rounded-lg p-4 text-center border border-border/30">
              <div className="text-lg font-bold text-success font-data">{yearlyStats?.positiveMonths}</div>
              <div className="text-xs text-muted-foreground">Positive Months</div>
            </div>
            <div className="bg-muted/10 rounded-lg p-4 text-center border border-border/30">
              <div className="text-lg font-bold text-destructive font-data">{yearlyStats?.negativeMonths}</div>
              <div className="text-xs text-muted-foreground">Negative Months</div>
            </div>
            <div className="bg-muted/10 rounded-lg p-4 text-center border border-border/30">
              <div className="text-lg font-bold text-foreground font-data">{yearlyStats?.winRate}%</div>
              <div className="text-xs text-muted-foreground">Win Rate</div>
            </div>
          </div>

          {/* Monthly Analysis */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-muted/10 rounded-lg p-4 border border-border/30">
              <h3 className="text-lg font-semibold text-foreground mb-4">Performance Insights</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-start space-x-2">
                  <Icon name="TrendingUp" size={14} color="var(--color-success)" className="mt-0.5" />
                  <span className="text-muted-foreground">
                    Consistent positive performance with {yearlyStats?.positiveMonths} winning months out of {yearlyStats?.positiveMonths + yearlyStats?.negativeMonths} completed
                  </span>
                </div>
                <div className="flex items-start space-x-2">
                  <Icon name="Target" size={14} color="var(--color-primary)" className="mt-0.5" />
                  <span className="text-muted-foreground">
                    Average monthly return of {(parseFloat(yearlyStats?.totalReturn) / (yearlyStats?.positiveMonths + yearlyStats?.negativeMonths))?.toFixed(1)}% demonstrates steady growth
                  </span>
                </div>
                <div className="flex items-start space-x-2">
                  <Icon name="Shield" size={14} color="var(--color-warning)" className="mt-0.5" />
                  <span className="text-muted-foreground">
                    Maximum monthly drawdown of {yearlyStats?.worstMonth}% shows controlled risk management
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-muted/10 rounded-lg p-4 border border-border/30">
              <h3 className="text-lg font-semibold text-foreground mb-4">Seasonal Patterns</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Q1 Average</span>
                  <span className="font-data text-foreground">
                    {selectedYear === 2025 
                      ? `+${((2.3 + 3.1 + 4.2) / 3)?.toFixed(1)}%`
                      : selectedYear === 2024
                      ? `+${((1.8 + 2.4 + -1.1) / 3)?.toFixed(1)}%`
                      : `+${((2.1 + -0.8 + 3.4) / 3)?.toFixed(1)}%`
                    }
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Q2 Average</span>
                  <span className="font-data text-foreground">
                    {selectedYear === 2025 
                      ? `+${((2.8 + 3.6 + 2.9) / 3)?.toFixed(1)}%`
                      : selectedYear === 2024
                      ? `+${((3.2 + 2.7 + 1.9) / 3)?.toFixed(1)}%`
                      : `+${((1.9 + -1.2 + 2.8) / 3)?.toFixed(1)}%`
                    }
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Q3 Average</span>
                  <span className="font-data text-foreground">
                    {selectedYear === 2025 
                      ? `+${((3.4 + 2.7 + 1.8) / 3)?.toFixed(1)}%`
                      : selectedYear === 2024
                      ? `+${((3.8 + -0.6 + 2.1) / 3)?.toFixed(1)}%`
                      : `+${((0.5 + 3.1 + -0.9) / 3)?.toFixed(1)}%`
                    }
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Q4 Average</span>
                  <span className="font-data text-foreground">
                    {selectedYear === 2025 
                      ? 'Pending'
                      : selectedYear === 2024
                      ? `+${((1.4 + 2.8 + 3.5) / 3)?.toFixed(1)}%`
                      : `+${((2.3 + 1.7 + 2.9) / 3)?.toFixed(1)}%`
                    }
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-border">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-2">
                  <span className="text-muted-foreground">Current Month:</span>
                  <span className="font-data text-foreground">September 2025</span>
                </div>
                <div className="w-px h-4 bg-border"></div>
                <div className="flex items-center space-x-2">
                  <span className="text-muted-foreground">MTD Return:</span>
                  <span className="font-data text-success font-medium">+1.8%</span>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                iconName="Calendar"
                iconPosition="left"
                className="text-xs"
              >
                View Calendar
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default MonthlyReturns;
