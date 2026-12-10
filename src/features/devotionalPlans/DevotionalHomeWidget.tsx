import { HStack, Text, VStack } from "@expo/ui/swift-ui";
import { background, cornerRadius, font, foregroundStyle, padding, widgetURL } from "@expo/ui/swift-ui/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";

export type DevotionalHomeWidgetProps = {
  appLabel: string;
  reference: string;
  shortStreakLabel: string;
  streak: number;
  streakLabel: string;
  verse: string;
};

function DevotionalHomeWidgetView(props: DevotionalHomeWidgetProps, environment: WidgetEnvironment) {
  "widget";
  const isSmall = environment.widgetFamily === "systemSmall";
  return (
    <VStack alignment="leading" spacing={8} modifiers={[background("#FBFAF7"), cornerRadius(22), padding({ all: 16 }), widgetURL("clean4jesus:///devotional")] }>
      {isSmall ? (
        <VStack alignment="leading" spacing={3}>
          <Text modifiers={[font({ weight: "bold", size: 12 }), foregroundStyle("#071F52")]}>{props.appLabel}</Text>
          <Text modifiers={[font({ weight: "semibold", size: 12 }), foregroundStyle("#8B641C")]}>{`✦ ${props.streak} ${props.shortStreakLabel}`}</Text>
        </VStack>
      ) : (
        <HStack spacing={6}>
          <Text modifiers={[font({ weight: "bold", size: 13 }), foregroundStyle("#071F52")]}>{props.appLabel}</Text>
          <Text modifiers={[font({ weight: "semibold", size: 12 }), foregroundStyle("#8B641C")]}>{`✦ ${props.streak} ${props.streakLabel}`}</Text>
        </HStack>
      )}
      <Text modifiers={[font({ weight: "regular", size: 15 }), foregroundStyle("#343D4F")]}>{`“${props.verse}”`}</Text>
      <Text modifiers={[font({ weight: "semibold", size: 12 }), foregroundStyle("#8B641C")]}>{props.reference}</Text>
    </VStack>
  );
}

export const DevotionalHomeWidget = createWidget("DevotionalHomeWidget", DevotionalHomeWidgetView);
