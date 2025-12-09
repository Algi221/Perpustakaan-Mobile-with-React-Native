import {Tabs} from 'expo-router';
import React, {useState, useEffect} from 'react';
import {View, Text} from 'react-native';
import {HapticTab} from '@/components/haptic-tab';
import {LayoutDashboard, BookOpen, CheckCircle, User} from 'lucide-react-native';
import {storage} from '@/utils/storage';

export default function OfficerTabLayout() {
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    loadPendingCount();
    const interval = setInterval(loadPendingCount, 3000);
    return () => clearInterval(interval);
  }, []);

  const loadPendingCount = async () => {
    const borrowings = await storage.getBorrowings();
    const pending = borrowings.filter(b => b.status === 'pending').length;
    setPendingCount(pending);
  };

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#3b82f6',
        tabBarInactiveTintColor: '#6b7280',
        headerShown: false,
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({color, size}) => <LayoutDashboard size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="books"
        options={{
          title: 'Buku',
          tabBarIcon: ({color, size}) => <BookOpen size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="approvals"
        options={{
          title: 'Persetujuan',
          tabBarIcon: ({color, size}) => (
            <View style={{position: 'relative'}}>
              <CheckCircle size={size} color={color} />
              {pendingCount > 0 && (
                <View
                  style={{
                    position: 'absolute',
                    top: -6,
                    right: -6,
                    backgroundColor: '#ef4444',
                    borderRadius: 10,
                    minWidth: 20,
                    height: 20,
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 4,
                    borderWidth: 2,
                    borderColor: '#fff',
                  }}>
                  <Text
                    style={{
                      color: '#fff',
                      fontSize: 10,
                      fontWeight: 'bold',
                    }}>
                    {pendingCount > 99 ? '99+' : pendingCount}
                  </Text>
                </View>
              )}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({color, size}) => <User size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}


