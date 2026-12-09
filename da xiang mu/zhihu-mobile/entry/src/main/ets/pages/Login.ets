// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-09 11:05:00  模型：MiMo-V2.6-Pro  功能：移动端登录/注册页（图形验证码 + 表单校验 + 登录态写入 + 离线演示登录）
import { promptAction, router } from '@kit.ArkUI';
import { zhy_LoginBody, zhy_RegisterBody, zhy_Resp, zhy_request } from '../model/zhy_Api';

interface zhy_CaptchaData {
  zhy_captchaId: string;
  zhy_captchaSvg: string;
}

interface zhy_LoginData {
  zhy_token: string;
  zhy_username: string;
  zhy_nickname: string;
  zhy_role: string;
}

@Entry
@Component
struct zhy_Login {
  @State zhy_isRegister: boolean = false;
  @State zhy_username: string = '';
  @State zhy_password: string = '';
  @State zhy_nickname: string = '';
  @State zhy_captchaCode: string = '';
  @State zhy_captchaId: string = '';
  @State zhy_captchaSvg: string = '';

  aboutToAppear(): void {
    this.zhy_refreshCaptcha();
  }

  // 获取图形验证码
  zhy_refreshCaptcha(): void {
    zhy_request('/api/zhy/user/captcha', 'GET').then((zhy_j: zhy_Resp) => {
      if (zhy_j.code === 0 && zhy_j.data) {
        const zhy_d: zhy_CaptchaData = zhy_j.data as zhy_CaptchaData;
        this.zhy_captchaId = zhy_d.zhy_captchaId;
        this.zhy_captchaSvg = zhy_d.zhy_captchaSvg;
      } else {
        this.zhy_captchaId = '';
        this.zhy_captchaSvg = '';
      }
    });
  }

  // 离线演示登录（后端未连接时降级）
  zhy_demoLogin(zhy_name: string): void {
    let zhy_showName: string = zhy_name;
    if (this.zhy_isRegister && this.zhy_nickname.trim() !== '') {
      zhy_showName = this.zhy_nickname.trim();
    }
    AppStorage.setOrCreate<string>('zhy_token', 'demo-token');
    AppStorage.setOrCreate<string>('zhy_nickname', zhy_showName);
    AppStorage.setOrCreate<string>('zhy_role', 'user');
    promptAction.showToast({ message: '后端未连接，已进入离线演示模式' });
    router.replaceUrl({ url: 'pages/Profile' }).catch(() => {});
  }

  zhy_submit(): void {
    const zhy_u: string = this.zhy_username.trim();
    const zhy_p: string = this.zhy_password;
    if (zhy_u === '' || zhy_p === '') {
      promptAction.showToast({ message: '请填写用户名和密码' });
      return;
    }
    if (this.zhy_captchaId === '') {
      this.zhy_demoLogin(zhy_u);
      return;
    }
    if (this.zhy_captchaCode.trim() === '') {
      promptAction.showToast({ message: '请填写图形验证码' });
      return;
    }
    if (this.zhy_isRegister) {
      const zhy_body: zhy_RegisterBody = {
        zhy_username: zhy_u,
        zhy_nickname: this.zhy_nickname.trim() === '' ? zhy_u : this.zhy_nickname.trim(),
        zhy_password: zhy_p,
        zhy_captchaId: this.zhy_captchaId,
        zhy_captchaCode: this.zhy_captchaCode.trim()
      };
      zhy_request('/api/zhy/user/register', 'POST', zhy_body).then((zhy_j: zhy_Resp) => {
        if (zhy_j.code === 0) {
          promptAction.showToast({ message: '注册成功，请登录' });
          this.zhy_isRegister = false;
          this.zhy_password = '';
          this.zhy_captchaCode = '';
          this.zhy_refreshCaptcha();
        } else {
          promptAction.showToast({ message: zhy_j.msg });
          this.zhy_captchaCode = '';
          this.zhy_refreshCaptcha();
        }
      });
      return;
    }
    const zhy_body: zhy_LoginBody = {
      zhy_username: zhy_u,
      zhy_password: zhy_p,
      zhy_captchaId: this.zhy_captchaId,
      zhy_captchaCode: this.zhy_captchaCode.trim()
    };
    zhy_request('/api/zhy/user/login', 'POST', zhy_body).then((zhy_j: zhy_Resp) => {
      if (zhy_j.code === 0 && zhy_j.data) {
        const zhy_d: zhy_LoginData = zhy_j.data as zhy_LoginData;
        AppStorage.setOrCreate<string>('zhy_token', zhy_d.zhy_token);
        AppStorage.setOrCreate<string>('zhy_nickname', zhy_d.zhy_nickname);
        AppStorage.setOrCreate<string>('zhy_role', zhy_d.zhy_role);
        promptAction.showToast({ message: '登录成功' });
        router.replaceUrl({ url: 'pages/Profile' }).catch(() => {});
      } else {
        promptAction.showToast({ message: zhy_j.msg });
        this.zhy_captchaCode = '';
        this.zhy_refreshCaptcha();
      }
    });
  }

  build() {
    Column() {
      Row() {
        Text('‹ 返回').fontSize(15).fontColor('#0084FF')
          .onClick(() => { router.back().catch(() => {}); })
        Text(this.zhy_isRegister ? '注册' : '登录').fontSize(18).fontWeight(FontWeight.Bold).margin({ left: 10 })
      }.width('100%').height(50).padding({ left: 16, right: 16 }).backgroundColor(Color.White)

      Column({ space: 14 }) {
        Text('知乎模仿').fontSize(26).fontWeight(FontWeight.Bold).fontColor('#0084FF').margin({ top: 30 })
        Text(this.zhy_isRegister ? '创建你的账号' : '登录后即可提问、回答和收藏').fontSize(13).fontColor('#8590A6')

        TextInput({ text: this.zhy_username, placeholder: '用户名' })
          .width('100%').height(46).backgroundColor(Color.White).borderRadius(10).padding({ left: 14, right: 14 })
          .onChange((zhy_v: string) => { this.zhy_username = zhy_v; })

        if (this.zhy_isRegister) {
          TextInput({ text: this.zhy_nickname, placeholder: '昵称（可不填，默认同用户名）' })
            .width('100%').height(46).backgroundColor(Color.White).borderRadius(10).padding({ left: 14, right: 14 })
            .onChange((zhy_v: string) => { this.zhy_nickname = zhy_v; })
        }

        TextInput({ text: this.zhy_password, placeholder: '密码' })
          .type(InputType.Password)
          .width('100%').height(46).backgroundColor(Color.White).borderRadius(10).padding({ left: 14, right: 14 })
          .onChange((zhy_v: string) => { this.zhy_password = zhy_v; })

        Row({ space: 8 }) {
          TextInput({ text: this.zhy_captchaCode, placeholder: '图形验证码' })
            .layoutWeight(1).height(46).backgroundColor(Color.White).borderRadius(10).padding({ left: 12, right: 12 })
            .onChange((zhy_v: string) => { this.zhy_captchaCode = zhy_v; })
          if (this.zhy_captchaSvg !== '') {
            Web({ src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(this.zhy_captchaSvg) })
              .width(104).height(44).backgroundColor('#F6F6F6').borderRadius(6)
          } else {
            Text('无验证码\n(离线)').fontSize(10).fontColor('#B0B6C0')
              .width(104).height(44).textAlign(TextAlign.Center)
          }
          Text('换一张').fontSize(12).fontColor('#0084FF')
            .onClick(() => { this.zhy_refreshCaptcha(); })
        }.width('100%')

        Text(this.zhy_isRegister ? '注册' : '登录')
          .width('100%').height(46).fontSize(16).fontColor('#FFFFFF').fontWeight(FontWeight.Bold)
          .backgroundColor('#0084FF').borderRadius(10).textAlign(TextAlign.Center)
          .onClick(() => { this.zhy_submit(); })

        Text(this.zhy_isRegister ? '已有账号？去登录' : '没有账号？去注册')
          .fontSize(13).fontColor('#0084FF')
          .onClick(() => {
            this.zhy_isRegister = !this.zhy_isRegister;
            this.zhy_captchaCode = '';
            this.zhy_refreshCaptcha();
          })

        Text('演示账号：zhanghaoyang / 123456').fontSize(11).fontColor('#B0B6C0')
      }
      .width('100%').padding({ left: 24, right: 24 }).alignItems(HorizontalAlign.Start)
    }
    .width('100%').height('100%').backgroundColor('#F6F6F6')
  }
}
