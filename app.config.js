module.exports = ({ config }) => {
  const isIosProductionBuild = process.env.C4J_IOS_PRODUCTION === "1";
  const resolvedConfig = {
    ...config,
    updates: {
      ...config.updates,
      requestHeaders: {
        ...config.updates?.requestHeaders,
        "expo-channel-name": isIosProductionBuild ? "ios-production" : "closed-beta",
      },
    },
  };

  if (process.env.CLEAN4JESUS_PLATFORM === "android") {
    return {
      ...resolvedConfig,
      plugins: (resolvedConfig.plugins ?? []).filter((plugin) => {
        const name = Array.isArray(plugin) ? plugin[0] : plugin;
        return name !== "@bacons/apple-targets";
      }),
    };
  }

  return resolvedConfig;
};
