import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator, DrawerContentScrollView } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import HomeScreen from './screens/HomeScreen';
import TasksListScreen from './screens/TasksListScreen';

const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();
const Stack = createNativeStackNavigator();



// Custom Drawer Content (like DrawerCustom in your app)
const CustomDrawerContent = (props: any) => {
  return (
    <View style={{ flex: 1 }}>
      <View style={styles.drawerHeader}>
        <Text style={styles.username}>John Doe</Text>
      </View>
      <DrawerContentScrollView {...props} contentContainerStyle={styles.scrollView}>
        <View style={styles.drawerItemBorder}>
          <TouchableOpacity style={styles.drawerItem}>
            <Text style={styles.drawerItemText}>My Fields</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.drawerItemBorder}>
          <TouchableOpacity style={styles.drawerItem}>
            <Text style={styles.drawerItemText}>Equipment</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.drawerItemBorder}>
          <TouchableOpacity style={styles.drawerItem}>
            <Text style={styles.drawerItemText}>Help</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.drawerItemBorder}>
          <TouchableOpacity style={styles.drawerItem}>
            <Text style={styles.drawerItemText}>Settings</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.drawerItemBorder}>
          <TouchableOpacity style={styles.drawerItem}>
            <Text style={[styles.drawerItemText, styles.redText]}>Logout</Text>
          </TouchableOpacity>
        </View>
      </DrawerContentScrollView>
      <View style={styles.versionWrapper}>
        <Text style={styles.versionText}>Version 1.0.0</Text>
        <Text style={styles.versionText}>Build 123</Text>
      </View>
    </View>
  );
};

// Tab Navigator component
const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        animation: 'shift', // This is the key setting that causes flickering
        headerShown: false,
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />

      <Tab.Screen name="Tasks" component={TasksListScreen} />
    </Tab.Navigator>
  );
};

// Drawer Navigator wrapping the Tab Navigator (with custom drawerContent)
const DrawerNavigator = () => {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerStyle: { width: 300 },
        swipeEnabled: false,
      }}
    >
      <Drawer.Screen name="TabNavigator" component={TabNavigator} />
    </Drawer.Navigator>
  );
};

// Stack Navigator wrapping the Drawer (like in your app)
const StackNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="DrawerNavigator" component={DrawerNavigator} />
    </Stack.Navigator>
  );
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <StackNavigator />
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  drawerHeader: {
    padding: 16,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  username: {
    fontSize: 18,
    fontWeight: '700',
  },
  scrollView: {
    paddingTop: 0,
  },
  drawerItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  drawerItem: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  drawerItemText: {
    fontSize: 16,
    fontWeight: '600',
  },
  redText: {
    color: '#dc2626',
  },
  versionWrapper: {
    backgroundColor: '#f3f4f6',
    padding: 16,
  },
  versionText: {
    fontSize: 12,
    color: '#6b7280',
  },
});
