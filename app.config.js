module.exports = ({ config }) => {
  const isIosProductionBuild = process.env.C4J_IOS_PRODUCTION === "1";
  const updatesChannel = process.env.C4J_UPDATES_CHANNEL
    || (isIosProductionBuild ? "ios-production" : "closed-beta");
  const resolvedConfig = {
    ...config,
    updates: {
      ...config.updates,
      requestHeaders: {
        ...config.updates?.requestHeaders,
        "expo-channel-name": updatesChannel,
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
