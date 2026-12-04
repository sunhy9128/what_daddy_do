/**
 * 登录后的路由决策（纯函数）
 *
 * 完成标志异步读取期间不能渲染 tabs，否则用户会看到首页一闪再跳引导页。
 * 页面在加载完成前保持空白/loading，拿到结果后一次 replace 到位。
 */
export type PostLoginRoute = '/(tabs)' | '/onboarding';

export function resolvePostLoginRoute(onboardingCompleted: boolean): PostLoginRoute {
  return onboardingCompleted ? '/(tabs)' : '/onboarding';
}
