// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-09 11:10:00  模型：MiMo-V2.6-Pro  功能：移动端个人中心（用户信息 + 我的提问/我的回答 + 退出登录 + 底部导航）
import { promptAction, router } from '@kit.ArkUI';
import {
  zhy_Answer, zhy_Question, zhy_Resp, zhy_UserData, zhy_avatarRes, zhy_fmtTime, zhy_isLogin, zhy_request
} from '../model/zhy_Api';
import { zhy_demoAnswers, zhy_demoQuestions } from '../model/zhy_DemoData';
import { zhy_BottomBar } from '../components/zhy_ui';

interface zhy_MyQuestion {
  id: number;
  title: string;
  views: number;
  votes: number;
  created_at: string;
}

interface zhy_MyAnswer {
  id: number;
  content: string;
  votes: number;
  created_at: string;
  question_id: number;
  question_title: string;
}

interface zhy_MyQuestionListData {
  zhy_list: zhy_MyQuestion[];
}

interface zhy_MyAnswerListData {
  zhy_list: zhy_MyAnswer[];
}

@Entry
@Component
struct zhy_Profile {
  @State zhy_nickname: string = '';
  @State zhy_username: string = '';
  @State zhy_role: string = 'user';
  @State zhy_tab: number = 0;
  @State zhy_myQuestions: zhy_MyQuestion[] = [];
  @State zhy_myAnswers: zhy_MyAnswer[] = [];

  aboutToAppear(): void {
    this.zhy_nickname = AppStorage.get<string>('zhy_nickname') ?? '';
    this.zhy_username = this.zhy_nickname;
    this.zhy_role = AppStorage.get<string>('zhy_role') ?? 'user';
    if (zhy_isLogin()) {
      zhy_request('/api/zhy/user/me', 'GET').then((zhy_j: zhy_Resp) => {
        if (zhy_j.code === 0 && zhy_j.data) {
          const zhy_u: zhy_UserData = zhy_j.data as zhy_UserData;
          this.zhy_nickname = zhy_u.zhy_nickname;
          this.zhy_username = zhy_u.zhy_username;
          this.zhy_role = zhy_u.zhy_role;
        }
      });
      this.zhy_loadMy();
    } else {
      this.zhy_demoMy();
    }
  }

  zhy_loadMy(): void {
    zhy_request('/api/zhy/user/my/questions', 'GET').then((zhy_j: zhy_Resp) => {
      if (zhy_j.code === 0 && zhy_j.data) {
        this.zhy_myQuestions = (zhy_j.data as zhy_MyQuestionListData).zhy_list ?? [];
      } else {
        this.zhy_demoMy();
      }
    });
    zhy_request('/api/zhy/user/my/answers', 'GET').then((zhy_j: zhy_Resp) => {
      if (zhy_j.code === 0 && zhy_j.data) {
        this.zhy_myAnswers = (zhy_j.data as zhy_MyAnswerListData).zhy_list ?? [];
      }
    });
  }

  // 离线演示数据
  zhy_demoMy(): void {
    this.zhy_myQuestions = zhy_demoQuestions.slice(0, 3).map((zhy_q: zhy_Question): zhy_MyQuestion => {
      return {
        id: zhy_q.id, title: zhy_q.title, views: zhy_q.views,
        votes: zhy_q.votes, created_at: zhy_q.created_at
      };
    });
    this.zhy_myAnswers = zhy_demoAnswers.slice(0, 2).map((zhy_a: zhy_Answer): zhy_MyAnswer => {
      return {
        id: zhy_a.id, content: zhy_a.content, votes: zhy_a.votes,
        created_at: zhy_a.created_at, question_id: zhy_a.question_id,
        question_title: '问题 #' + String(zhy_a.question_id)
      };
    });
  }

  zhy_logout(): void {
    AppStorage.setOrCreate<string>('zhy_token', '');
    AppStorage.setOrCreate<string>('zhy_nickname', '');
    AppStorage.setOrCreate<string>('zhy_role', 'user');
    promptAction.showToast({ message: '已退出登录' });
    router.replaceUrl({ url: 'pages/Index' }).catch(() => {});
  }

  zhy_openDetail(zhy_id: number, zhy_title: string): void {
    const zhy_p: zhy_Question = {
      id: zhy_id, title: zhy_title, content: '', votes: 0, views: 0, answer_count: 0,
      author_name: this.zhy_nickname, author_avatar: 'avatar_01.jpg',
      topic_id: 0, topic_name: '', created_at: ''
    };
    router.pushUrl({ url: 'pages/Detail', params: zhy_p }).catch(() => {});
  }

  build() {
    Column() {
      // ===== 顶部 =====
      Row() {
        Text('我的').fontSize(18).fontWeight(FontWeight.Bold)
      }.width('100%').height(50).padding({ left: 16, right: 16 }).backgroundColor(Color.White)

      // ===== 用户卡片 =====
      Row() {
        Image(zhy_avatarRes('avatar_01.jpg')).width(56).height(56).borderRadius(28)
        Column() {
          Text(this.zhy_nickname === '' ? '未登录' : this.zhy_nickname)
            .fontSize(18).fontWeight(FontWeight.Bold).fontColor('#1A1A1A')
          Text((this.zhy_role === 'admin' ? '管理员' : '普通用户') + ' · ' +
            (this.zhy_username === '' ? '点击右侧登录' : this.zhy_username))
            .fontSize(12).fontColor('#8590A6').margin({ top: 4 })
        }.alignItems(HorizontalAlign.Start).margin({ left: 12 })

        if (!zhy_isLogin()) {
          Text('去登录')
            .fontSize(13).fontColor('#FFFFFF').backgroundColor('#0084FF')
            .borderRadius(6).padding({ left: 14, right: 14, top: 6, bottom: 6 }).margin({ left: 'auto' })
            .onClick(() => { router.pushUrl({ url: 'pages/Login' }).catch(() => {}); })
        } else {
          Text('退出登录')
            .fontSize(12).fontColor('#8590A6').margin({ left: 'auto' })
            .onClick(() => { this.zhy_logout(); })
        }
      }.width('100%').padding(16).backgroundColor(Color.White).borderRadius(12)

      // ===== 内容切换 =====
      Row() {
        Text('我的提问')
          .fontSize(14).fontWeight(this.zhy_tab === 0 ? FontWeight.Bold : FontWeight.Normal)
          .fontColor(this.zhy_tab === 0 ? '#0084FF' : '#666666')
          .layoutWeight(1).textAlign(TextAlign.Center).padding({ top: 12, bottom: 12 })
          .onClick(() => { this.zhy_tab = 0; })
        Text('我的回答')
          .fontSize(14).fontWeight(this.zhy_tab === 1 ? FontWeight.Bold : FontWeight.Normal)
          .fontColor(this.zhy_tab === 1 ? '#0084FF' : '#666666')
          .layoutWeight(1).textAlign(TextAlign.Center).padding({ top: 12, bottom: 12 })
          .onClick(() => { this.zhy_tab = 1; })
      }.width('100%').backgroundColor(Color.White).borderRadius(12)

      List({ space: 10 }) {
        if (this.zhy_tab === 0) {
          ForEach(this.zhy_myQuestions, (zhy_q: zhy_MyQuestion) => {
            ListItem() {
              Column() {
                Text(zhy_q.title).fontSize(15).fontWeight(FontWeight.Medium).fontColor('#1A1A1A')
                  .maxLines(2).textOverflow({ overflow: TextOverflow.Ellipsis })
                Text('赞同 ' + String(zhy_q.votes) + ' · 浏览 ' + String(zhy_q.views) +
                  ' · ' + zhy_fmtTime(zhy_q.created_at))
                  .fontSize(11).fontColor('#B0B6C0').margin({ top: 6 })
              }
              .width('100%').padding(14).backgroundColor(Color.White).borderRadius(12)
              .onClick(() => { this.zhy_openDetail(zhy_q.id, zhy_q.title); })
            }
          }, (zhy_q: zhy_MyQuestion) => String(zhy_q.id))
        } else {
          ForEach(this.zhy_myAnswers, (zhy_a: zhy_MyAnswer) => {
            ListItem() {
              Column() {
                Text(zhy_a.question_title).fontSize(11).fontColor('#0084FF')
                Text(zhy_a.content).fontSize(13).fontColor('#333333').margin({ top: 6 })
                  .maxLines(3).textOverflow({ overflow: TextOverflow.Ellipsis })
                Text('赞同 ' + String(zhy_a.votes) + ' · ' + zhy_fmtTime(zhy_a.created_at))
                  .fontSize(11).fontColor('#B0B6C0').margin({ top: 6 })
              }
              .width('100%').padding(14).backgroundColor(Color.White).borderRadius(12)
              .onClick(() => { this.zhy_openDetail(zhy_a.question_id, zhy_a.question_title); })
            }
          }, (zhy_a: zhy_MyAnswer) => String(zhy_a.id))
        }
      }
      .layoutWeight(1).width('100%').padding({ left: 12, right: 12, top: 12 })

      zhy_BottomBar({ zhy_page: 'Profile' })
    }
    .width('100%').height('100%').backgroundColor('#F6F6F6')
  }
}
