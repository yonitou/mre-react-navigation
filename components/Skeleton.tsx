import { LinearGradient } from "expo-linear-gradient";
import { useEffect } from "react";
import { type StyleProp, StyleSheet, View, type ViewStyle } from "react-native";
import Animated, {
	Easing,
	interpolate,
	useAnimatedStyle,
	useSharedValue,
	withRepeat,
	withTiming
} from "react-native-reanimated";

interface SkeletonProperties {
	height: number;
	style?: StyleProp<ViewStyle>;
	width: number;
}

const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);

const Skeleton = ({ height, style, width }: SkeletonProperties): React.ReactElement => {
	const animatedValue = useSharedValue(0);

	useEffect(() => {
		animatedValue.value = withRepeat(withTiming(1, { duration: 600, easing: Easing.linear }), -1, false);
	}, [animatedValue]);

	const animatedStyle = useAnimatedStyle(() => {
		const translateX = interpolate(animatedValue.value, [0, 1], [-width * 2, width * 2]);

		return {
			transform: [{ translateX }]
		};
	});

	return (
		<View style={[styles.container, { height, width }, style]}>
			<AnimatedLinearGradient
				colors={[
					"hsla(190, 14%, 91%, 1)",
					"hsla(180, 13%, 95%, 1)",
					"hsla(180, 13%, 95%, 1)",
					"hsla(190, 14%, 91%, 1)"
				]}
				end={{ x: 1, y: 1 }}
				start={{ x: 0, y: 0 }}
				style={[StyleSheet.absoluteFill, animatedStyle]}
			/>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		backgroundColor: "hsla(190, 14%, 91%, 1)",
		borderRadius: 4,
		overflow: "hidden"
	}
});

export default Skeleton;