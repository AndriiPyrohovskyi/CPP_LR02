import React, {useEffect, useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';

interface WeatherData {
  type: 'current' | 'hourly_forecast';
  location: string;
  temperature: string;
  condition: string;
  date: string;
  time: string;
}

function App(): React.JSX.Element {
  const [weatherData, setWeatherData] = useState<WeatherData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const fetchWeatherData = async () => {
    try {
      setError('');
      // Використовуємо localhost завдяки adb reverse tcp:3000 tcp:3000
      const response = await fetch('http://localhost:3000/api/weather');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: WeatherData[] = await response.json();
      setWeatherData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося завантажити дані');
      console.error('Помилка завантаження даних:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchWeatherData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchWeatherData();
  };

  const groupedData = weatherData.reduce((acc, item) => {
    if (!acc[item.location]) {
      acc[item.location] = [];
    }
    acc[item.location].push(item);
    return acc;
  }, {} as Record<string, WeatherData[]>);

  const renderWeatherItem = (item: WeatherData, index: number) => {
    const isCurrent = item.type === 'current';
    
    return (
      <View
        key={`${item.location}-${item.date}-${item.time}-${index}`}
        style={[styles.weatherItem, isCurrent && styles.currentWeather]}>
        <View style={styles.weatherHeader}>
          <Text style={styles.weatherType}>
            {isCurrent ? '🌡️ Поточна погода' : '📅 Прогноз'}
          </Text>
          <Text style={styles.temperature}>{item.temperature}</Text>
        </View>
        <Text style={styles.condition}>{item.condition}</Text>
        <View style={styles.dateTimeContainer}>
          <Text style={styles.dateTime}>
            📆 {item.date} ⏰ {item.time}
          </Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#E8F4F8" />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>Завантаження даних...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#E8F4F8" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>⛅ Погода в Україні</Text>
      </View>
      
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>❌ {error}</Text>
            <Text style={styles.errorHint}>
              Переконайтеся, що сервер запущено на http://localhost:3000
            </Text>
          </View>
        ) : (
          Object.entries(groupedData).map(([location, items]) => (
            <View key={location} style={styles.locationCard}>
              <Text style={styles.locationTitle}>📍 {location}</Text>
              {items.map((item, index) => renderWeatherItem(item, index))}
            </View>
          ))
        )}
        
        {!error && weatherData.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Немає даних про погоду</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8F4F8',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  scrollContainer: {
    padding: 16,
  },
  locationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  locationTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#E3F2FD',
    paddingBottom: 8,
  },
  weatherItem: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#64B5F6',
  },
  currentWeather: {
    backgroundColor: '#E3F2FD',
    borderLeftColor: '#2196F3',
  },
  weatherHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  weatherType: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
  },
  temperature: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1976D2',
  },
  condition: {
    fontSize: 16,
    color: '#333',
    marginBottom: 4,
  },
  dateTimeContainer: {
    marginTop: 4,
  },
  dateTime: {
    fontSize: 12,
    color: '#777',
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    padding: 16,
    marginTop: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#F44336',
  },
  errorText: {
    fontSize: 16,
    color: '#C62828',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  errorHint: {
    fontSize: 14,
    color: '#D32F2F',
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
});

export default App;
