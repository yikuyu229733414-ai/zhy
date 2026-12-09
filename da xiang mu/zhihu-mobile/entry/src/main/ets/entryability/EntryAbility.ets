// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-09 10:28:00  模型：MiMo-V2.6-Pro  功能：应用入口 UIAbility（加载首页、初始化登录态存储）
import { AbilityConstant, UIAbility, Want } from '@kit.AbilityKit';
import { window } from '@kit.ArkUI';

export default class EntryAbility extends UIAbility {
  onCreate(want: Want, launchParam: AbilityConstant.LaunchParam): void {
    // 登录态全局存储（zhy_ 前缀）
    AppStorage.setOrCreate<string>('zhy_token', '');
    AppStorage.setOrCreate<string>('zhy_nickname', '');
    AppStorage.setOrCreate<string>('zhy_role', 'user');
  }

  onWindowStageCreate(windowStage: window.WindowStage): void {
    windowStage.loadContent('pages/Index');
  }
}
