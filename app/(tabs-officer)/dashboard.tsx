import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  RefreshControl,
  ScrollView,
} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {
  Text,
  Card,
  IconButton,
  FAB,
} from 'react-native-paper';
import {useRouter, useFocusEffect} from 'expo-router';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {getBooks} from '@/utils/data';
import {storage} from '@/utils/storage';
import {Book} from '@/types';
import {useTheme} from '@/contexts/ThemeContext';
import {useLanguage} from '@/contexts/LanguageContext';
import {
  Plus,
  BookOpen,
  Users,
  Clock,
  CheckCircle,
} from 'lucide-react-native';
import AnimatedBackground from '@/components/AnimatedBackground';

export default function OfficerDashboardScreen() {
  const router = useRouter();
  const {isDark} = useTheme();
  const {t} = useLanguage();
  const insets = useSafeAreaInsets();
  const [books, setBooks] = useState<Book[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalBorrowings: 0,
    pendingApprovals: 0,
    activeBorrowings: 0,
  });
  const [chartData, setChartData] = useState({
    pending: 0,
    approved: 0,
    borrowed: 0,
    returned: 0,
    rejected: 0,
  });

  useFocusEffect(
    useCallback(() => {
      loadData();
      
      // Real-time polling: refresh every 5 seconds when screen is focused
      const interval = setInterval(() => {
        loadData();
      }, 5000);
      
      return () => clearInterval(interval);
    }, []),
  );

  const loadData = async () => {
    // Use getBooks which merges JSON and storage data
    const allBooks = await getBooks();
    setBooks(allBooks);
    
    const borrowings = await storage.getBorrowings();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const pending = borrowings.filter(b => b.status === 'pending').length;
    const active = borrowings.filter(
      b => (b.status === 'borrowed' || b.status === 'approved') &&
      new Date(b.due_date) >= today
    ).length;

    // Calculate chart data
    const chart = {
      pending: borrowings.filter(b => b.status === 'pending').length,
      approved: borrowings.filter(b => b.status === 'approved').length,
      borrowed: borrowings.filter(b => b.status === 'borrowed').length,
      returned: borrowings.filter(b => b.status === 'returned').length,
      rejected: borrowings.filter(b => b.status === 'rejected').length,
    };
    setChartData(chart);

    setStats({
      totalBooks: allBooks.length,
      totalBorrowings: borrowings.length,
      pendingApprovals: pending,
      activeBorrowings: active,
    });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const renderBorrowingChart = () => {
    const maxValue = Math.max(
      chartData.pending,
      chartData.approved,
      chartData.borrowed,
      chartData.returned,
      chartData.rejected,
      1
    );

    const chartItems = [
      {label: t.pending || 'Pending', value: chartData.pending, color: '#f59e0b'},
      {label: t.approved || 'Approved', value: chartData.approved, color: '#10b981'},
      {label: t.borrowed || 'Borrowed', value: chartData.borrowed, color: '#3b82f6'},
      {label: t.returned || 'Returned', value: chartData.returned, color: '#8b5cf6'},
      {label: t.rejected || 'Rejected', value: chartData.rejected, color: '#ef4444'},
    ];

    return (
      <View>
        {/* Bar Chart */}
        <View className="mb-6">
          <Text
            variant="bodyMedium"
            className={`font-semibold mb-3 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            {t.barChart || 'Grafik Batang'}
          </Text>
          {/* Chart Container */}
          <View className="flex-row items-end justify-between h-48 mb-4">
            {chartItems.map((item, index) => {
              const percentage = (item.value / maxValue) * 100;
              const barHeight = (percentage / 100) * 160; // Max height 160
              
              return (
                <View key={index} className="flex-1 items-center justify-end px-1">
                  <View className="items-center w-full">
                    {/* Bar */}
                    <View
                      style={{
                        width: '80%',
                        height: barHeight || 4,
                        backgroundColor: item.color,
                        borderRadius: 8,
                        marginBottom: 8,
                        minHeight: item.value > 0 ? 4 : 0,
                      }}
                    />
                    {/* Value Label */}
                    <Text
                      className={`text-xs font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {item.value}
                    </Text>
                    {/* Category Label */}
                    <Text
                      className={`text-xs text-center ${isDark ? 'text-gray-400' : 'text-gray-600'}`}
                      numberOfLines={1}>
                      {item.label}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Pie Chart */}
        <View className="mt-6 pt-6 border-t border-gray-200">
          <Text
            variant="bodyMedium"
            className={`font-semibold mb-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            {t.pieChart || 'Grafik Lingkaran'}
          </Text>
          {renderPieChart(chartItems)}
        </View>
        
        {/* Legend */}
        <View className="mt-4 pt-4 border-t border-gray-200">
          <View className="flex-row flex-wrap gap-3">
            {chartItems.map((item, index) => (
              <View key={index} className="flex-row items-center">
                <View
                  style={{
                    width: 12,
                    height: 12,
                    backgroundColor: item.color,
                    borderRadius: 3,
                    marginRight: 6,
                  }}
                />
                <Text
                  className={`text-xs ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  {item.label}: {item.value}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    );
  };

  const renderPieChart = (items: Array<{label: string; value: number; color: string}>) => {
    const total = items.reduce((sum, item) => sum + item.value, 0);
    
    if (total === 0) {
      return (
        <View className="items-center py-8">
          <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            {t.noData || 'Tidak ada data'}
          </Text>
        </View>
      );
    }

    // Calculate angles for each slice
    let currentAngle = -90; // Start from top
    const slices = items
      .filter(item => item.value > 0)
      .map((item) => {
        const percentage = (item.value / total) * 100;
        const angle = (percentage / 100) * 360;
        const startAngle = currentAngle;
        const endAngle = currentAngle + angle;
        currentAngle = endAngle;
        
        return {
          ...item,
          startAngle,
          endAngle,
          percentage,
        };
      });

    const radius = 80;
    const centerX = 100;
    const centerY = 100;

    return (
      <View className="items-center">
        {/* Pie Chart using SVG */}
        <View style={{width: 200, height: 200, position: 'relative', marginBottom: 20}}>
          <Svg width={200} height={200} viewBox="0 0 200 200">
            {slices.map((slice, index) => {
              const startAngleRad = ((slice.startAngle + 90) * Math.PI) / 180;
              const endAngleRad = ((slice.endAngle + 90) * Math.PI) / 180;
              
              const x1 = centerX + radius * Math.cos(startAngleRad);
              const y1 = centerY + radius * Math.sin(startAngleRad);
              const x2 = centerX + radius * Math.cos(endAngleRad);
              const y2 = centerY + radius * Math.sin(endAngleRad);
              
              const largeArcFlag = slice.endAngle - slice.startAngle > 180 ? 1 : 0;
              
              const pathData = [
                `M ${centerX} ${centerY}`,
                `L ${x1} ${y1}`,
                `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
                'Z',
              ].join(' ');

              return (
                <Path
                  key={index}
                  d={pathData}
                  fill={slice.color}
                  opacity={0.8}
                />
              );
            })}
          </Svg>
          
          {/* Center Label */}
          <View
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              marginLeft: -30,
              marginTop: -15,
              alignItems: 'center',
              width: 60,
            }}>
            <Text
              className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {total}
            </Text>
            <Text
              className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              {t.total || 'Total'}
            </Text>
          </View>
        </View>
        
        {/* Pie Chart Labels with Percentage */}
        <View className="mt-4 w-full">
          {slices.map((item, index) => {
            return (
              <View
                key={index}
                className="flex-row items-center justify-between mb-3 px-2 py-2 rounded-lg"
                style={{
                  backgroundColor: isDark ? 'rgba(55, 65, 81, 0.5)' : 'rgba(243, 244, 246, 0.5)',
                }}>
                <View className="flex-row items-center flex-1">
                  <View
                    style={{
                      width: 16,
                      height: 16,
                      backgroundColor: item.color,
                      borderRadius: 4,
                      marginRight: 10,
                    }}
                  />
                  <Text
                    className={`text-sm font-medium flex-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    {item.label}
                  </Text>
                </View>
                <View className="flex-row items-center">
                  <Text
                    className={`text-sm font-bold mr-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {item.value}
                  </Text>
                  <Text
                    className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    ({item.percentage.toFixed(1)}%)
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <View className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`} style={{backgroundColor: isDark ? '#111827' : '#f9fafb'}}>
      <AnimatedBackground />
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
      {/* Header */}
      <View
        className={`shadow-md border-b relative z-10 ${
          isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'
        }`}
        style={{
          backgroundColor: isDark ? '#1f2937' : '#ffffff',
          borderBottomColor: isDark ? '#374151' : '#f3f4f6',
          paddingTop: insets.top,
        }}>
        <View className="flex-row justify-between items-center px-4 py-3">
          <View>
            <Text
              variant="titleLarge"
              className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {t.dashboard || 'Dashboard Petugas'}
            </Text>
            <Text
              variant="bodySmall"
              className={isDark ? 'text-gray-400' : 'text-gray-600'}>
              {t.manageBooks || 'Kelola koleksi buku'}
            </Text>
          </View>
          <IconButton
            icon={() => <Plus size={24} color="#3b82f6" />}
            onPress={() => router.push('/officer/book/new')}
            size={24}
            className="bg-blue-50"
          />
        </View>
      </View>

      {/* Stats Cards */}
      <View className="px-4 py-4">
        <View className="flex-row flex-wrap gap-3">
          <Card
            className={`flex-1 min-w-[48%] ${isDark ? 'bg-gray-800' : 'bg-white'}`}
            style={{backgroundColor: isDark ? '#1f2937' : '#ffffff'}}>
            <Card.Content className="p-4">
              <View className="flex-row items-center justify-between">
                <View>
                  <Text
                    className={`text-2xl font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {stats.totalBooks}
                  </Text>
                  <Text
                    className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    {t.totalBooks || 'Total Buku'}
                  </Text>
                </View>
                <View
                  className={`p-3 rounded-lg ${isDark ? 'bg-blue-900/50' : 'bg-blue-100'}`}>
                  <BookOpen size={24} color={isDark ? '#60a5fa' : '#3b82f6'} />
                </View>
              </View>
            </Card.Content>
          </Card>

          <Card
            className={`flex-1 min-w-[48%] ${isDark ? 'bg-gray-800' : 'bg-white'}`}
            style={{backgroundColor: isDark ? '#1f2937' : '#ffffff'}}>
            <Card.Content className="p-4">
              <View className="flex-row items-center justify-between">
                <View>
                  <Text
                    className={`text-2xl font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {stats.pendingApprovals}
                  </Text>
                  <Text
                    className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    {t.pendingApprovals || 'Menunggu Persetujuan'}
                  </Text>
                </View>
                <View
                  className={`p-3 rounded-lg ${isDark ? 'bg-yellow-900/50' : 'bg-yellow-100'}`}>
                  <Clock size={24} color={isDark ? '#fbbf24' : '#f59e0b'} />
                </View>
              </View>
            </Card.Content>
          </Card>

          <Card
            className={`flex-1 min-w-[48%] ${isDark ? 'bg-gray-800' : 'bg-white'}`}
            style={{backgroundColor: isDark ? '#1f2937' : '#ffffff'}}>
            <Card.Content className="p-4">
              <View className="flex-row items-center justify-between">
                <View>
                  <Text
                    className={`text-2xl font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {stats.activeBorrowings}
                  </Text>
                  <Text
                    className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    {t.activeBorrowings || 'Peminjaman Aktif'}
                  </Text>
                </View>
                <View
                  className={`p-3 rounded-lg ${isDark ? 'bg-green-900/50' : 'bg-green-100'}`}>
                  <CheckCircle size={24} color={isDark ? '#34d399' : '#10b981'} />
                </View>
              </View>
            </Card.Content>
          </Card>

          <Card
            className={`flex-1 min-w-[48%] ${isDark ? 'bg-gray-800' : 'bg-white'}`}
            style={{backgroundColor: isDark ? '#1f2937' : '#ffffff'}}>
            <Card.Content className="p-4">
              <View className="flex-row items-center justify-between">
                <View>
                  <Text
                    className={`text-2xl font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {stats.totalBorrowings}
                  </Text>
                  <Text
                    className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    {t.totalBorrowings || 'Total Peminjaman'}
                  </Text>
                </View>
                <View
                  className={`p-3 rounded-lg ${isDark ? 'bg-purple-900/50' : 'bg-purple-100'}`}>
                  <Users size={24} color={isDark ? '#a78bfa' : '#8b5cf6'} />
                </View>
              </View>
            </Card.Content>
          </Card>
        </View>
      </View>

      {/* Borrowing Chart */}
      <View className="px-4 pb-4">
        <Card
          className={`rounded-xl overflow-hidden ${isDark ? 'bg-gray-800' : 'bg-white'}`}
          style={{backgroundColor: isDark ? '#1f2937' : '#ffffff'}}>
          <Card.Content className="p-4">
            <Text
              variant="titleMedium"
              className={`font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {t.borrowingChart || 'Grafik Peminjaman'}
            </Text>
            
            {/* Simple Bar Chart */}
            <View className="mt-4">
              {renderBorrowingChart()}
            </View>
          </Card.Content>
        </Card>
      </View>

      </ScrollView>
      {/* FAB Add Book */}
      <FAB
        icon={() => <Plus size={24} color="#fff" />}
        style={{
          position: 'absolute',
          right: 16,
          bottom: 80,
          backgroundColor: '#3b82f6',
        }}
        onPress={() => router.push('/officer/book/new')}
      />
    </View>
  );
}


