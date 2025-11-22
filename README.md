# React Navigation Bottom Tabs Flickering Bug on Android

## Description

Severe screen flickering occurs when navigating between tabs in a Bottom Tab Navigator with `animation: "shift"` on Android with Expo SDK 54.

The flickering happens specifically when transitioning from **TasksListScreen** (with a BottomSheet using Reanimated gestures) to **HomeScreen** (with animated ScrollView).

## Environment

- **Expo SDK**: 54.0.25
- **React Native**: 0.81.5
- **@react-navigation/bottom-tabs**: ^7.8.6
- **react-native-reanimated**: ~4.0.1
- **react-native-gesture-handler**: ~3.0.3
- **Platform**: Android (not reproducible on iOS)

## Setup

```bash
cd react-navigation-flicker-bug
npm install
```

## Run

```bash
npm run android
```

## Steps to Reproduce

1. Launch the app on Android
2. Navigate to the "Tasks" tab
3. Navigate back to the "Home" tab
4. **Observe severe flickering** during the transition

## Expected Behavior

Smooth transition between tabs without any visual flickering.

## Actual Behavior

Severe screen flickering during the transition from Tasks → Home tab when using `animation: "shift"`.

## Workaround

Setting `animation: undefined` in the Bottom Tab Navigator removes the flickering, but also removes the desired tab transition animation.

```tsx
<Tab.Navigator
  screenOptions={{
    animation: undefined, // Removes flickering but also removes animation
    headerShown: false,
  }}
>
```

## Key Components Causing the Issue

1. **BottomSheet with Reanimated** in TasksListScreen (with Pan gesture handlers)
2. **Animated ScrollView** in HomeScreen (with interpolation and useAnimatedProps)
3. **Complex content** (20-25 items with nested Views)
4. **`animation: "shift"`** setting on Bottom Tab Navigator

Removing any of these significantly reduces or eliminates the flickering, suggesting it's an interaction between:
- React Navigation's "shift" animation
- Reanimated gesture handlers in the BottomSheet
- Animated ScrollView components
- Heavy content rendering

## Notes

- The flickering is **very pronounced** with this configuration
- It only happens on **Android** (iOS works fine)
- The issue appeared after upgrading to **Expo SDK 54**
- Removing the BottomSheet or simplifying the content greatly reduces the flickering