// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-09 10:42:00  模型：MiMo-V2.6-Pro  功能：移动端首页（轮播图 + 话题筛选 + 问题流 + 登录态入口 + 底部导航）
import { router } from '@kit.ArkUI';
import {
  zhy_ListData, zhy_Question, zhy_Resp, zhy_Topic, zhy_TopicListData,
  zhy_isLogin, zhy_normList, zhy_request
} from '../model/zhy_Api';
import { zhy_demoQuestions, zhy_demoTopics } from '../model/zhy_DemoData';
import { zhy_BottomBar, zhy_QuestionCard } from '../components/zhy_ui';

@Entry
@Component
struct zhy_Index {
  @State zhy_questions: zhy_Question[] = [];
  @State zhy_topics: zhy_Topic[] = [];
  @State zhy_topicId: number = 0;
  @State zhy_mode: string = '加载中……';
  @State zhy_nickname: string = '';

  aboutToAppear(): void {
    this.zhy_nickname = AppStorage.get<string>('zhy_nickname') ?? '';
    this.zhy_loadTopics();
    this.zhy_loadQuestions();
  }

  zhy_loadTopics(): void {
    zhy_request('/api/zhy/topic/list', 'GET').then((zhy_j: zhy_Resp) => {
      if (zhy_j.code === 0 && zhy_j.data) {
        this.zhy_topics = (zhy_j.data as zhy_TopicListData).zhy_list ?? [];
      } else {
        this.zhy_topics = zhy_demoTopics;
      }
    });
  }

  zhy_loadQuestions(): void {
    const zhy_path: string = '/api/zhy/question/list?topic_id=' + String(this.zhy_topicId) + '&page=1&size=20';
    zhy_request(zhy_path, 'GET').then((zhy_j: zhy_Resp) => {
      if (zhy_j.code === 0 && zhy_j.data) {
        this.zhy_questions = zhy_normList((zhy_j.data as zhy_ListData).zhy_list ?? []);
        this.zhy_mode = '在线数据';
      } else {
        if (this.zhy_topicId === 0) {
          this.zhy_questions = zhy_demoQuestions;
        } else {
          this.zhy_questions = zhy_demoQuestions.filter(
            (zhy_q: zhy_Question): boolean => zhy_q.topic_id === this.zhy_topicId);
        }
        this.zhy_mode = '离线演示数据（后端未连接）';
      }
    });
  }

  build() {
    Column() {
      // ===== 顶栏 =====
      Row() {
        Text('知乎').fontSize(22).fontWeight(FontWeight.Bold).fontColor('#0084FF')
        Text('模仿').fontSize(13).fontColor('#1A1A1A').margin({ left: 4 })
        Text(this.zhy_nickname === '' ? '登录' : this.zhy_nickname)
          .fontSize(13).fontColor('#0084FF').margin({ left: 'auto' })
          .onClick(() => {
            if (zhy_isLogin()) {
              router.pushUrl({ url: 'pages/Profile' }).catch(() => {});
            } else {
              router.pushUrl({ url: 'pages/Login' }).catch(() => {});
            }
          })
        Text('提问').fontSize(13).fontColor('#FFFFFF').backgroundColor('#0084FF')
          .borderRadius(6).padding({ left: 12, right: 12, top: 5, bottom: 5 }).margin({ left: 12 })
          .onClick(() => { router.pushUrl({ url: 'pages/Ask' }).catch(() => {}); })
      }.width('100%').height(50).padding({ left: 16, right: 16 }).backgroundColor(Color.White)

      // ===== 主内容 =====
      List({ space: 10 }) {
        // 轮播图
        ListItem() {
          Swiper() {
            Image($r('app.media.banner_tech')).width('100%').height('100%').objectFit(ImageFit.Cover)
            Image($r('app.media.banner_life')).width('100%').height('100%').objectFit(ImageFit.Cover)
            Image($r('app.media.banner_work')).width('100%').height('100%').objectFit(ImageFit.Cover)
          }
          .autoPlay(true).interval(4000).indicator(true).height(160).borderRadius(12)
        }

        // 话题筛选
        ListItem() {
          Scroll() {
            Row({ space: 8 }) {
              Text('全部')
                .fontSize(13)
                .fontColor(this.zhy_topicId === 0 ? '#FFFFFF' : '#666666')
                .backgroundColor(this.zhy_topicId === 0 ? '#0084FF' : '#F0F2F5')
                .borderRadius(16).padding({ left: 14, right: 14, top: 6, bottom: 6 })
                .onClick(() => {
                  this.zhy_topicId = 0;
                  this.zhy_loadQuestions();
                })
              ForEach(this.zhy_topics, (zhy_t: zhy_Topic) => {
                Text(zhy_t.name)
                  .fontSize(13)
                  .fontColor(this.zhy_topicId === zhy_t.id ? '#FFFFFF' : '#666666')
                  .backgroundColor(this.zhy_topicId === zhy_t.id ? '#0084FF' : '#F0F2F5')
                  .borderRadius(16).padding({ left: 14, right: 14, top: 6, bottom: 6 })
                  .onClick(() => {
                    this.zhy_topicId = zhy_t.id;
                    this.zhy_loadQuestions();
                  })
              }, (zhy_t: zhy_Topic) => String(zhy_t.id))
            }
          }.scrollable(ScrollDirection.Horizontal).scrollBar(BarState.Off).width('100%')
        }

        // 数据来源提示
        ListItem() {
          Text('当前显示：' + this.zhy_mode).fontSize(11).fontColor('#B0B6C0')
        }

        // 问题流
        ForEach(this.zhy_questions, (zhy_q: zhy_Question) => {
          ListItem() {
            zhy_QuestionCard({ zhy_item: zhy_q })
          }
        }, (zhy_q: zhy_Question) => String(zhy_q.id))
      }
      .layoutWeight(1).width('100%').padding({ left: 12, right: 12, top: 12 })

      zhy_BottomBar({ zhy_page: 'Index' })
    }
    .width('100%').height('100%').backgroundColor('#F6F6F6')
  }
}
