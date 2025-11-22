import { useCallback, useEffect, useState } from "react";
import { Dimensions, StyleSheet, Text, View } from "react-native";
import { FlatList, Gesture, GestureDetector, ScrollView } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useIsFocused } from "@react-navigation/native";
import Skeleton from "../components/Skeleton";

const MOCK_TASKS = Array.from({ length: 25 }, (_, index) => ({
	id: index
}));

const HEADER_HEIGHT = 60;
const snapPoints = [85, 300];

const TasksListScreen = (): React.ReactElement => {
	const isFocused = useIsFocused();
	const [loading, setLoading] = useState(true);
	const cardHeight = 120;
	const cardSeparator = 8;
	const [scrollEnabled, setScrollEnabled] = useState(false);
	const [screenHeight, setScreenHeight] = useState(0);

	// BottomSheet animation
	const topAnimation = useSharedValue(0);
	const context = useSharedValue(0);

	useEffect(() => {
		if (!isFocused) {
			setLoading(true);
		}
	}, [isFocused]);

	useEffect(() => {
		if (!isFocused) return;

		// Simulate API loading delay (like fetching tasks/irrigations)
		const randomDelay = Math.random() * (900 - 400) + 400; // Random between 400-900ms
		const timer = setTimeout(() => {
			setLoading(false);
		}, randomDelay);

		return () => clearTimeout(timer);
	}, [isFocused]);

	const maxSnapPoint = screenHeight - HEADER_HEIGHT - 48;

	const expand = useCallback(
		(snapIndex: number) => {
			const snapPointsArray = [...snapPoints, maxSnapPoint].sort((a, b) => a - b);
			const targetHeight = screenHeight - HEADER_HEIGHT - (snapPointsArray[snapIndex] ?? 0);

			setScrollEnabled(snapIndex === snapPointsArray.length - 1);
			topAnimation.value = withTiming(targetHeight);
		},
		[screenHeight, maxSnapPoint, topAnimation]
	);

	const animationStyle = useAnimatedStyle(() => {
		return {
			transform: [{ translateY: topAnimation.value }]
		};
	});

	const pan = Gesture.Pan()
		.onBegin(() => {
			context.value = topAnimation.value;
		})
		.onUpdate((event) => {
			const newValue = context.value + event.translationY;
			const minValue = screenHeight - HEADER_HEIGHT - maxSnapPoint;

			if (newValue >= minValue) {
				topAnimation.value = withSpring(context.value + event.translationY, {
					damping: 100,
					mass: 0.1,
					stiffness: 500
				});
			}
		})
		.onEnd((event) => {
			const isGoingUp = event.velocityY <= 0;
			const targetSnap = isGoingUp ? 2 : 1;

			expand(targetSnap);
		});

	const renderSkeletonTask = () => {
		const { width } = Dimensions.get("window");
		const cardWidth = width - 32;

		return (
			<View style={[styles.taskCard, { height: cardHeight }]}>
				<View style={styles.taskHeader}>
					<Skeleton width={40} height={40} style={{ borderRadius: 20 }} />
					<View style={styles.taskContent}>
						<Skeleton width={cardWidth * 0.3} height={16} style={{ marginBottom: 4 }} />
						<Skeleton width={cardWidth * 0.25} height={14} style={{ marginBottom: 4 }} />
						<Skeleton width={70} height={18} style={{ borderRadius: 4 }} />
					</View>
				</View>
				<View style={styles.taskBody}>
					<Skeleton width={cardWidth * 0.75} height={14} style={{ marginBottom: 4 }} />
					<Skeleton width={cardWidth * 0.6} height={14} style={{ marginBottom: 4 }} />
					<Skeleton width={cardWidth * 0.65} height={14} />
				</View>
			</View>
		);
	};

	return (
		<View
			onLayout={(layoutEvent) => {
				const height = layoutEvent.nativeEvent.layout.height;

				setScreenHeight(height);

				if (height > 0 && topAnimation.value === 0) {
					// Initialize to snap point 1
					setTimeout(() => {
						expand(1);
					}, 100);
				}
			}}
			style={styles.container}
		>
			<View style={styles.header}>
				<Text style={styles.headerTitle}>Tasks Screen</Text>
			</View>

			{screenHeight > 0 && (
				<>
					{loading ? (
						<>
							<View style={styles.mapPlaceholder}>
								<Skeleton width={200} height={100} />
							</View>

							<View pointerEvents="box-none" style={styles.container}>
								<View style={[styles.bottomSheet, { transform: [{ translateY: screenHeight - HEADER_HEIGHT - 300 }] }]}>
									<View style={styles.handle}>
										<View style={styles.handleBar} />
									</View>
									<View style={styles.sheetContent}>
										<View style={styles.headerWrapper}>
											<Skeleton width={100} height={20} />
										</View>

										<ScrollView showsVerticalScrollIndicator={false}>
											{Array.from({ length: 8 }).map((_, index) => (
												<View key={`skeleton-${index}`} style={{ marginBottom: cardSeparator }}>
													{renderSkeletonTask()}
												</View>
											))}
										</ScrollView>
									</View>
								</View>
							</View>
						</>
					) : (
						<>
							<View style={styles.mapPlaceholder}>
								<Text>Map Area</Text>
							</View>

							<View pointerEvents="box-none" style={styles.container}>
								<GestureDetector gesture={pan}>
									<Animated.View style={[styles.bottomSheet, animationStyle]}>
										<View style={styles.handle}>
											<View style={styles.handleBar} />
										</View>
										<View style={styles.sheetContent}>
											<View style={styles.headerWrapper}>
												<Text style={styles.sheetTitle}>Tasks</Text>
											</View>

											<FlatList
												data={MOCK_TASKS}
												getItemLayout={(_, index) => ({
													index,
													length: cardHeight,
													offset: (cardHeight + cardSeparator) * index
												})}
												ItemSeparatorComponent={() => <View style={{ height: cardSeparator }} />}
												keyExtractor={(item) => `task-${item.id.toString()}`}
												renderItem={({ item }) => (
													<View style={[styles.taskCard, { height: cardHeight }]}>
														<View style={styles.taskHeader}>
															<View style={styles.taskIcon}>
																<View style={styles.innerTaskIcon} />
															</View>
															<View style={styles.taskContent}>
																<Text style={styles.taskTitle}>Task {item.id + 1}</Text>
																<Text style={styles.taskSubtitle}>Date info</Text>
																<View style={styles.badge}>
																	<Text style={styles.badgeText}>Completed</Text>
																</View>
															</View>
														</View>
														<View style={styles.taskBody}>
															<Text>Field: Field Name • 2.5 ha</Text>
															<Text>Products: Product A, B, C</Text>
															<Text>Dose: 125 L/ha • Duration: 3h</Text>
														</View>
													</View>
												)}
												scrollEnabled={scrollEnabled}
												showsVerticalScrollIndicator={false}
											/>
										</View>
									</Animated.View>
								</GestureDetector>
							</View>
						</>
					)}
				</>
			)}
		</View>
	);
};

const styles = StyleSheet.create({
	badge: {
		alignSelf: "flex-start",
		backgroundColor: "#ef4444",
		borderRadius: 4,
		paddingHorizontal: 8,
		paddingVertical: 2
	},
	badgeText: {
		color: "#ffffff",
		fontSize: 10
	},
	bottomSheet: {
		backgroundColor: "#ffffff",
		borderTopLeftRadius: 16,
		borderTopRightRadius: 16,
		height: "100%",
		left: 0,
		position: "absolute",
		right: 0
	},
	container: {
		flex: 1
	},
	handle: {
		alignItems: "center",
		marginBottom: 20,
		marginTop: 6
	},
	handleBar: {
		backgroundColor: "#d1d5db",
		borderRadius: 20,
		height: 3,
		width: 32
	},
	header: {
		alignItems: "center",
		backgroundColor: "#374151",
		flexDirection: "row",
		height: HEADER_HEIGHT,
		paddingHorizontal: 16
	},
	headerTitle: {
		color: "#ffffff",
		fontSize: 20,
		fontWeight: "600"
	},
	headerWrapper: {
		alignItems: "center",
		flexDirection: "row",
		justifyContent: "space-between",
		marginBottom: 8,
		paddingHorizontal: 16
	},
	innerTaskIcon: {
		backgroundColor: "#ef4444",
		borderRadius: 10,
		height: 20,
		width: 20
	},
	mapPlaceholder: {
		alignItems: "center",
		backgroundColor: "#bfdbfe",
		flex: 1,
		justifyContent: "center"
	},
	sheetContent: {
		backgroundColor: "#f3f4f6",
		flex: 1,
		paddingTop: 8
	},
	sheetTitle: {
		fontSize: 18,
		fontWeight: "700"
	},
	taskBody: {
		gap: 4
	},
	taskCard: {
		backgroundColor: "#ffffff",
		borderRadius: 12,
		gap: 12,
		justifyContent: "center",
		marginHorizontal: 16,
		padding: 16
	},
	taskContent: {
		flex: 1,
		gap: 4
	},
	taskHeader: {
		alignItems: "center",
		flexDirection: "row",
		gap: 12
	},
	taskIcon: {
		alignItems: "center",
		backgroundColor: "#fca5a5",
		borderRadius: 20,
		height: 40,
		justifyContent: "center",
		width: 40
	},
	taskSubtitle: {
		color: "#6b7280"
	},
	taskTitle: {
		fontSize: 16,
		fontWeight: "600"
	}
});

export default TasksListScreen;