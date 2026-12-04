/**
 * @jest-environment node
 *
 * activeToolsService 单元测试
 * - 串行写入：并发 save 不会互相覆盖
 * - 初始化抑制窗口：initialize 后、下次 load 前的陈旧 save 被忽略
 * - load 后抑制窗口关闭，后续 save 正常生效
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  loadActiveTools,
  saveActiveTools,
  initializeActiveTools,
  resetActiveToolsServiceForTest,
} from '../activeToolsService';

const USER = 'user-aaa';
const OTHER_USER = 'user-bbb';
const key = `user_tools_${USER}`;
const otherKey = `user_tools_${OTHER_USER}`;

beforeEach(async () => {
  await AsyncStorage.clear();
  resetActiveToolsServiceForTest();
});

describe('activeToolsService', () => {
  it('save 后 load 能取回', async () => {
    await saveActiveTools(USER, [{ instanceId: 'i1', toolId: 'a' }]);
    expect(await loadActiveTools(USER)).toEqual([{ instanceId: 'i1', toolId: 'a' }]);
  });

  it('并发 save 串行执行，不出现交错覆盖', async () => {
    await Promise.all([
      saveActiveTools(USER, [{ instanceId: 'i1', toolId: 'a' }]),
      saveActiveTools(USER, [{ instanceId: 'i2', toolId: 'b' }]),
      saveActiveTools(USER, [{ instanceId: 'i3', toolId: 'c' }]),
    ]);
    const stored = await AsyncStorage.getItem(key);
    expect(stored).not.toBeNull();
    // 最终结果为其中一次完整写入（Json 合法且只有一条）
    expect(JSON.parse(stored!).length).toBe(1);
  });

  it('initialize 后立即出现的陈旧 save 被忽略', async () => {
    const picked = [{ instanceId: 'init', toolId: 'picked-tool' }];
    await initializeActiveTools(USER, picked);
    // 模拟首页挂载时的旧 state 保存
    await saveActiveTools(USER, []);
    expect(await AsyncStorage.getItem(key)).toBe(JSON.stringify(picked));
  });

  it('load 关闭抑制窗口，之后的 save 正常生效', async () => {
    await initializeActiveTools(USER, [{ instanceId: 'init', toolId: 'a' }]);
    const loaded = await loadActiveTools(USER);
    expect(loaded).toEqual([{ instanceId: 'init', toolId: 'a' }]);

    const next = [...loaded, { instanceId: 'i2', toolId: 'b' }];
    await saveActiveTools(USER, next);
    expect(await loadActiveTools(USER)).toEqual(next);
  });

  it('不同用户互不干扰', async () => {
    await initializeActiveTools(USER, [{ instanceId: 'i1', toolId: 'a' }]);
    await saveActiveTools(OTHER_USER, [{ instanceId: 'i2', toolId: 'b' }]);
    // 用 loadActiveTools 等待 user-bbb 的队列完成，再直接读底层存储；
    // 随便调用 load 只关闭抑制窗口，不会写入数据。
    await loadActiveTools(OTHER_USER);
    expect(await AsyncStorage.getItem(otherKey)).toBe(JSON.stringify([{ instanceId: 'i2', toolId: 'b' }]));
    expect(await AsyncStorage.getItem(key)).toBe(JSON.stringify([{ instanceId: 'i1', toolId: 'a' }]));
  });
});
