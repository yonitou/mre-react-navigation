import { useEffect, useState } from "react";
import { Dimensions, StyleSheet, Text, View } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedProps,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useIsFocused } from "@react-navigation/native";
import Skeleton from "../components/Skeleton";

const HEADER_HEIGHT = 52;
const WEATHER_HEIGHT = 200;
const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);

const MOCK_ITEMS = Array.from({ length: 50 }, (_, index) => ({
  id: index
}));

const HomeScreen = (): React.ReactElement => {
  const { top } = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const [loading, setLoading] = useState(true);
  const scrollValue = useSharedValue(0);

  useEffect(() => {
    if (!isFocused) {
      setLoading(true);
    }
  }, [isFocused]);

  useEffect(() => {
    if (!isFocused) return;

    // Simulate API loading delay (like fetching mixtures/weather)
    const randomDelay = Math.random() * (800 - 300) + 300; // Random between 300-800ms
    const timer = setTimeout(() => {
      setLoading(false);
    }, randomDelay);

    return () => clearTimeout(timer);
  }, [isFocused]);

  const animatedHeightStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollValue.value,
          [0, WEATHER_HEIGHT],
          [0, -WEATHER_HEIGHT - (HEADER_HEIGHT + top + 9)],
          Extrapolation.CLAMP
        )
      }
    ]
  }));

  const onScrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollValue.set(event.contentOffset.y);
    }
  });

  const animatedProperties = useAnimatedProps(() => {
    return {
      snapToInterval: scrollValue.value >= 0 && scrollValue.value <= WEATHER_HEIGHT ? WEATHER_HEIGHT : 1
    };
  });

  const renderSkeletonCard = () => {
    const { width } = Dimensions.get("window");
    const cardWidth = width - 32;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Skeleton width={40} height={40} style={{ borderRadius: 20 }} />
          <View style={styles.cardContent}>
            <Skeleton width={cardWidth * 0.4} height={16} style={{ marginBottom: 4 }} />
            <Skeleton width={cardWidth * 0.3} height={14} style={{ marginBottom: 4 }} />
            <Skeleton width={60} height={18} style={{ borderRadius: 4 }} />
          </View>
        </View>
        <View style={styles.cardBody}>
          <Skeleton width={cardWidth * 0.8} height={14} style={{ marginBottom: 4 }} />
          <Skeleton width={cardWidth * 0.6} height={14} style={{ marginBottom: 4 }} />
          <Skeleton width={cardWidth * 0.7} height={14} />
        </View>
        <View style={styles.cardFooter}>
          <Skeleton width={100} height={28} style={{ borderRadius: 8 }} />
          <Skeleton width={80} height={28} style={{ borderRadius: 8 }} />
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: top }]}>
        <Text style={styles.title}>Home Screen</Text>
      </View>

      {loading ? (
        <View style={styles.safeArea}>
          <View style={[styles.weatherWrapper, { height: WEATHER_HEIGHT, position: "relative" }]}>
            <View style={styles.weatherCard}>
              <Skeleton width={Dimensions.get("window").width - 64} height={100} />
            </View>
          </View>
          <ScrollView
            contentContainerStyle={{
              paddingTop: WEATHER_HEIGHT + 16
            }}
            showsVerticalScrollIndicator={false}
          >
            {Array.from({ length: 8 }).map((_, index) => (
              <View key={`skeleton-${index}`}>
                {renderSkeletonCard()}
              </View>
            ))}
          </ScrollView>
        </View>
      ) : (
        <View style={styles.safeArea}>
          <Animated.View style={[animatedHeightStyle, styles.weatherWrapper, { height: WEATHER_HEIGHT }]}>
            <View style={styles.weatherCard}>
              <Text>Weather Section</Text>
            </View>
          </Animated.View>

          <AnimatedScrollView
            animatedProps={animatedProperties}
            contentContainerStyle={{
              paddingTop: WEATHER_HEIGHT
            }}
            decelerationRate="fast"
            onScroll={onScrollHandler}
            overScrollMode="never"
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
            snapToAlignment="start"
          >
            {MOCK_ITEMS.map((item) => (
              <View key={item.id.toString()} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.icon}>
                    <View style={styles.innerIcon} />
                  </View>
                  <View style={styles.cardContent}>
                    <Text style={styles.cardTitle}>Item {item.id + 1}</Text>
                    <Text style={styles.cardSubtitle}>Subtitle text here</Text>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>Active</Text>
                    </View>
                  </View>
                </View>
                <View style={styles.cardBody}>
                  <View style={styles.cardRow}>
                    <Text style={styles.label}>Products:</Text>
                    <Text>Product A, Product B</Text>
                  </View>
                  <View style={styles.cardRow}>
                    <Text style={styles.label}>Dose:</Text>
                    <Text>125 L/ha</Text>
                  </View>
                  <View style={styles.cardRow}>
                    <Text style={styles.label}>Date:</Text>
                    <Text>12/01/2024</Text>
                  </View>
                </View>
                <View style={styles.cardFooter}>
                  <View style={styles.button}>
                    <Text style={styles.buttonText}>View Details</Text>
                  </View>
                  <View style={styles.button}>
                    <Text style={styles.buttonText}>Duplicate</Text>
                  </View>
                </View>
              </View>
            ))}
          </AnimatedScrollView>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#3b82f6",
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 2
  },
  badgeText: {
    color: "#ffffff",
    fontSize: 10
  },
  button: {
    alignItems: "center",
    backgroundColor: "#3b82f6",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 12
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    marginBottom: 8,
    marginHorizontal: 16,
    padding: 16
  },
  cardBody: {
    gap: 8
  },
  cardContent: {
    flex: 1,
    gap: 4
  },
  cardFooter: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8
  },
  cardHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    marginBottom: 12
  },
  cardRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    justifyContent: "space-between"
  },
  cardSubtitle: {
    color: "#6b7280"
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600"
  },
  container: {
    backgroundColor: "#f3f4f6",
    flex: 1
  },
  header: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    flexDirection: "row",
    gap: 16,
    paddingBottom: 16,
    paddingHorizontal: 16,
    zIndex: 2
  },
  icon: {
    alignItems: "center",
    backgroundColor: "#93c5fd",
    borderRadius: 20,
    height: 40,
    justifyContent: "center",
    width: 40
  },
  innerIcon: {
    backgroundColor: "#3b82f6",
    borderRadius: 10,
    height: 20,
    width: 20
  },
  label: {
    color: "#6b7280"
  },
  safeArea: {
    flex: 1
  },
  title: {
    fontSize: 24,
    fontWeight: "700"
  },
  weatherCard: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 12,
    height: 180,
    justifyContent: "center",
    marginHorizontal: 16
  },
  weatherWrapper: {
    ...StyleSheet.absoluteFillObject,
    paddingHorizontal: 16,
    zIndex: 1
  }
});

export default HomeScreen;
