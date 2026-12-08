import { View, Text } from "react-native";
import { Link, Redirect } from "expo-router";
import { useAuth } from "@clerk/expo";

const Onboarding = () => {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return null;
  if (!isSignedIn) return <Redirect href="/(auth)/sign-in" />;

  return (
    <View className="flex-1 items-center justify-center bg-background">
      <Text className="text-xl font-bold text-success">I use Arch, btw!</Text>
      <Link href="/" className="mt-5 rounded bg-primary text-white p-4">
        {" "}
        Back to Home{" "}
      </Link>
    </View>
  );
};

export default Onboarding;
