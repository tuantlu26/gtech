// Component for displaying foodcourt table statistics
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { TableStatistics as Statistics } from '../../types/foodcourt';
import { Users, CheckCircle, XCircle, TrendingUp } from 'lucide-react';

interface TableStatisticsProps {
  statistics: Statistics;
  isLoading?: boolean;
}

const TableStatistics: React.FC<TableStatisticsProps> = React.memo(({ statistics, isLoading }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 bg-gray-200 animate-pulse rounded w-20"></div>
              <div className="h-4 w-4 bg-gray-200 animate-pulse rounded"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-gray-200 animate-pulse rounded w-16 mb-2"></div>
              <div className="h-3 bg-gray-200 animate-pulse rounded w-24"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Total Tables */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Tổng số bàn</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{statistics.total}</div>
          <p className="text-xs text-muted-foreground">Tất cả bàn đã đăng ký</p>
        </CardContent>
      </Card>

      {/* Active Tables */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Bàn hoạt động</CardTitle>
          <CheckCircle className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">{statistics.active}</div>
          <p className="text-xs text-muted-foreground">
            <Badge variant="secondary" className="bg-green-100 text-green-800">
              {statistics.activePercentage}%
            </Badge>{' '}
            trong tổng số bàn
          </p>
        </CardContent>
      </Card>

      {/* Inactive Tables */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Bàn không hoạt động</CardTitle>
          <XCircle className="h-4 w-4 text-red-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-red-600">{statistics.inactive}</div>
          <p className="text-xs text-muted-foreground">
            <Badge variant="secondary" className="bg-red-100 text-red-800">
              {Math.round((statistics.inactive / statistics.total) * 100)}%
            </Badge>{' '}
            trong tổng số bàn
          </p>
        </CardContent>
      </Card>

      {/* Recently Created */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Tạo gần đây</CardTitle>
          <TrendingUp className="h-4 w-4 text-blue-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-blue-600">{statistics.recentlyCreated}</div>
          <p className="text-xs text-muted-foreground">7 ngày qua</p>
        </CardContent>
      </Card>
    </div>
  );
});

TableStatistics.displayName = 'TableStatistics';

export default TableStatistics;
