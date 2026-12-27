import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const require = createRequire(import.meta.url);
const read = (file) => readFileSync(resolve(root, file), "utf8");
const app = JSON.parse(read("app.json")).expo;
const eas = JSON.parse(read("eas.json"));
const readiness = JSON.parse(read("config/ios-release-readiness.json"));
const swift = read("modules/clean4jesus-ios-protection/ios/Clean4JesusIosProtectionModule.swift");
const jsModule = read("modules/clean4jesus-ios-protection/index.js");
const dts = read("modules/clean4jesus-ios-protection/index.d.ts");
const workflow = read(".github/workflows/ios-local-build.yml");
const failures = [];
const checks = [];
const check = (label, condition, failure) => {
  checks.push({ label, passed: Boolean(condition) });
  if (!condition) failures.push(failure);
};

const profile = eas.build?.[readiness.candidate.easProfile];
const dynamicConfig = require(resolve(root, "app.config.js"));
const iosConfig = dynamicConfig({ config: app, projectRoot: root });
process.env.C4J_IOS_PRODUCTION = "1";
const iosProductionConfig = dynamicConfig({ config: app, projectRoot: root });
delete process.env.C4J_IOS_PRODUCTION;
process.env.CLEAN4JESUS_PLATFORM = "android";
const androidConfig = dynamicConfig({ config: app, projectRoot: root });
delete process.env.CLEAN4JESUS_PLATFORM;

check("iOS marketing version matches candidate", app.ios?.version === readiness.candidate.version, "iOS version differs from config/ios-release-readiness.json");
check("iOS build number matches candidate", app.ios?.buildNumber === readiness.candidate.buildNumber, "iOS build number differs from config/ios-release-readiness.json");
check("iOS runtime is platform-specific", app.ios?.runtimeVersion === readiness.candidate.runtimeVersion && app.runtimeVersion !== app.ios.runtimeVersion, "iOS runtime is missing or shared with Android");
check("Android version/code preserved", app.version === "1.4.3" && app.android?.versionCode === 82, "Android version or versionCode changed unexpectedly");
check("Native Apple sign-in capability configured", app.ios?.usesAppleSignIn === true && app.plugins?.includes("expo-apple-authentication"), "Native Sign in with Apple capability/plugin is missing");
check("Bundle ID and Family Controls entitlement configured", app.ios?.bundleIdentifier === readiness.candidate.bundleIdentifier && app.ios?.entitlements?.["com.apple.developer.family-controls"] === true, "iOS bundle ID or Family Controls entitlement is missing");
const targetConfigs = [
  "targets/DeviceActivityMonitor/expo-target.config.js",
  "targets/DeviceActivityReport/expo-target.config.js",
  "targets/ShieldAction/expo-target.config.js",
  "targets/ShieldConfiguration/expo-target.config.js",
].map((file) => require(resolve(root, file)));
const expectedFamilyControlsTargets = [
  { target: "Main app", bundleIdentifier: readiness.candidate.bundleIdentifier },
  ...targetConfigs.map((target) => ({
    target: target.name,
    bundleIdentifier: target.bundleIdentifier
      ? target.bundleIdentifier.startsWith(".")
        ? `${readiness.candidate.bundleIdentifier}${target.bundleIdentifier}`
        : target.bundleIdentifier
      : `${readiness.candidate.bundleIdentifier}.${target.type}`,
  })),
].sort((a, b) => a.bundleIdentifier.localeCompare(b.bundleIdentifier));
const configuredFamilyControlsTargets = (readiness.familyControlsDistributionTargets ?? [])
  .map(({ target, bundleIdentifier }) => ({ target, bundleIdentifier }))
  .sort((a, b) => a.bundleIdentifier.localeCompare(b.bundleIdentifier));
check("Family Controls distribution gate uses generated IDs for the app and four Screen Time extensions", JSON.stringify(configuredFamilyControlsTargets) === JSON.stringify(expectedFamilyControlsTargets), "Family Controls distribution target checklist differs from the actual Expo target configuration");
check("App Group entitlement configured", app.ios?.entitlements?.["com.apple.security.application-groups"]?.includes("group.com.clean4jesus.app"), "iOS App Group entitlement is missing");
check("iOS production EAS profile and channel configured", profile?.channel === readiness.candidate.easChannel && profile?.environment === "production" && profile?.distribution === "store", "EAS iOS production profile does not match candidate settings");
check("iOS dynamic config selects production OTA channel", iosProductionConfig.updates?.requestHeaders?.["expo-channel-name"] === "ios-production", "iOS production config is not pinned to ios-production OTA channel");
check("default OTA channel remains Android closed beta", iosConfig.updates?.requestHeaders?.["expo-channel-name"] === "closed-beta", "Default/Android OTA channel was changed from closed-beta");
check("Android config still removes Apple targets plugin", !androidConfig.plugins?.some((plugin) => (Array.isArray(plugin) ? plugin[0] : plugin) === "@bacons/apple-targets"), "Android config unexpectedly includes Apple targets plugin");
check("iOS build and submit workflow use dedicated profile", workflow.includes("--profile ios-production") && workflow.includes("expo.ios.version || require('./app.json').expo.version"), "GitHub iOS workflow does not use the platform-specific release config");
check("iOS per-app limits offer 15-minute increments through 3 hours", /stride\(from: 15, through: 180, by: 15\)/.test(swift), "Native iOS limit options do not cover 15-minute increments through 180 minutes");
check("JS and native limit-editor signatures accept duration-choice gate", /presentPerAppLimitEditor\(language, allowIncrease = false, requireDurationChoice = false\)/.test(jsModule) && /presentPerAppLimitEditor\(language: string, allowIncrease\?: boolean, requireDurationChoice\?: boolean\)/.test(dts) && /AsyncFunction\("presentPerAppLimitEditor"\) \{ \(language: String, allowIncrease: Bool, requireDurationChoice: Bool, promise: Promise\)/.test(swift), "The iOS limit-editor JS/type/Swift signatures do not agree");

console.log("iOS release static configuration:");
for (const item of checks) console.log(`${item.passed ? "PASS" : "FAIL"} ${item.label}`);
if (failures.length) {
  console.error("\nStatic configuration failures:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`\nStatic candidate config is internally consistent: iOS ${app.ios.version} (${app.ios.buildNumber}), runtime ${app.ios.runtimeVersion}.`);
}

const pending = Object.entries(readiness.manualGates ?? {}).filter(([, complete]) => complete !== true).map(([name]) => name);
console.log(`\nManual App Store/device gates pending: ${pending.length}`);
for (const name of pending) console.log(`- ${name}`);
if (pending.length) console.log("\nThis candidate is not declared production-ready. Mark a gate complete only after recording verifiable App Store Connect or device evidence.");


