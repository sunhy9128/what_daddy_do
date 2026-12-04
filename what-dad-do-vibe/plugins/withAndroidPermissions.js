const { withAndroidManifest } = require('@expo/config-plugins');

const REMOVED_PERMISSIONS = new Set([
  'android.permission.READ_EXTERNAL_STORAGE',
  'android.permission.SYSTEM_ALERT_WINDOW',
  'android.permission.WRITE_EXTERNAL_STORAGE',
]);

module.exports = function withAndroidPermissions(config) {
  return withAndroidManifest(config, (modConfig) => {
    const manifest = modConfig.modResults.manifest;
    if (Array.isArray(manifest['uses-permission'])) {
      manifest['uses-permission'] = manifest['uses-permission'].filter(
        (permission) => !REMOVED_PERMISSIONS.has(permission?.$?.['android:name'])
      );
    }
    return modConfig;
  });
};
