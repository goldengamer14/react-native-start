import { View, Text } from "react-native";
import { Link, Redirect, useLocalSearchParams } from "expo-router";
import { useAuth } from "@clerk/expo";

const SubscriptionDetails = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return null;
  if (!isSignedIn) return <Redirect href="/(auth)/sign-in" />;

  return (
    <View className="flex-1 items-center justify-center bg-background">
      <Text>Subscription Details for: {id}</Text>
      <Link href="/(tabs)/subscriptions" className="mt-5 rounded bg-primary text-white p-4">
        Go Back to Subscriptions
      </Link>
    </View>
  );
};

export default SubscriptionDetails;
