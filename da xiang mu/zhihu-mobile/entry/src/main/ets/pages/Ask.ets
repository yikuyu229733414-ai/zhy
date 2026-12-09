// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-09 11:00:00  模型：MiMo-V2.6-Pro  功能：移动端提问页（标题/内容/话题选择 + 表单校验 + 发布问题）
import { promptAction, router } from '@kit.ArkUI';
import {
  zhy_QuestionBody, zhy_Resp, zhy_Topic, zhy_TopicListData,
  zhy_isLogin, zhy_request
} from '../model/zhy_Api';
import { zhy_demoTopics } from '../model/zhy_DemoData';

@Entry
@Component
struct zhy_Ask {
  @State zhy_title: string = '';
  @State zhy_content: string = '';
  @State zhy_topics: zhy_Topic[] = [];
  @State zhy_topicId: number = 0;

  aboutToAppear(): void {
    zhy_request('/api/zhy/topic/list', 'GET').then((zhy_j: zhy_Resp) => {
      if (zhy_j.code === 0 && zhy_j.data) {
        this.zhy_topics = (zhy_j.data as zhy_TopicListData).zhy_list ?? [];
      } else {
        this.zhy_topics = zhy_demoTopics;
      }
    });
  }

  zhy_submit(): void {
    const zhy_t: string = this.zhy_title.trim();
    const zhy_c: string = this.zhy_content.trim();
    if (zhy_t === '') {
      promptAction.showToast({ message: '请填写问题标题' });
      return;
    }
    if (zhy_c === '') {
      promptAction.showToast({ message: '请填写问题描述' });
      return;
    }
    if (!zhy_isLogin()) {
      promptAction.showToast({ message: '请先登录再提问' });
      router.pushUrl({ url: 'pages/Login' }).catch(() => {});
      return;
    }
    const zhy_body: zhy_QuestionBody = {
      zhy_title: zhy_t,
      zhy_content: zhy_c,
      zhy_topic_id: this.zhy_topicId
    };
    zhy_request('/api/zhy/question', 'POST', zhy_body).then((zhy_j: zhy_Resp) => {
      if (zhy_j.code === 0) {
        promptAction.showToast({ message: '提问成功' });
        router.back().catch(() => {});
      } else {
        promptAction.showToast({ message: zhy_j.msg });
      }
    });
  }

  build() {
    Column() {
      Row() {
        Text('‹ 返回').fontSize(15).fontColor('#0084FF')
          .onClick(() => { router.back().catch(() => {}); })
        Text('提问题').fontSize(18).fontWeight(FontWeight.Bold).margin({ left: 10 })
        Text('发布')
          .fontSize(13).fontColor('#FFFFFF').backgroundColor('#0084FF')
          .borderRadius(6).padding({ left: 14, right: 14, top: 5, bottom: 5 }).margin({ left: 'auto' })
          .onClick(() => { this.zhy_submit(); })
      }.width('100%').height(50).padding({ left: 16, right: 16 }).backgroundColor(Color.White)

      Column({ space: 12 }) {
        TextInput({ text: this.zhy_title, placeholder: '问题标题（一句话说清你的问题）' })
          .width('100%').height(46).backgroundColor(Color.White).borderRadius(10)
          .padding({ left: 14, right: 14 })
          .onChange((zhy_v: string) => {
            this.zhy_title = zhy_v;
          })

        TextArea({ text: this.zhy_content, placeholder: '补充问题的详细背景、你已尝试的方法…' })
          .width('100%').height(180).backgroundColor(Color.White).borderRadius(10)
          .padding({ left: 14, right: 14, top: 12, bottom: 12 })
          .onChange((zhy_v: string) => {
            this.zhy_content = zhy_v;
          })

        Column() {
          Text('选择话题').fontSize(13).fontColor('#8590A6').width('100%')
          Scroll() {
            Row({ space: 8 }) {
              ForEach(this.zhy_topics, (zhy_t: zhy_Topic) => {
                Text(zhy_t.name)
                  .fontSize(13)
                  .fontColor(this.zhy_topicId === zhy_t.id ? '#FFFFFF' : '#666666')
                  .backgroundColor(this.zhy_topicId === zhy_t.id ? '#0084FF' : '#F0F2F5')
                  .borderRadius(16).padding({ left: 14, right: 14, top: 6, bottom: 6 })
                  .onClick(() => {
                    this.zhy_topicId = zhy_t.id;
                  })
              }, (zhy_t: zhy_Topic) => String(zhy_t.id))
            }
          }.scrollable(ScrollDirection.Horizontal).scrollBar(BarState.Off).width('100%')
        }.width('100%').backgroundColor(Color.White).borderRadius(10).padding(14)

        Text('发布即代表遵守社区规范，请文明提问')
          .fontSize(11).fontColor('#B0B6C0')
      }
      .width('100%').padding(14).alignItems(HorizontalAlign.Start)

      Blank()

      Text('知乎模仿 · 提问').fontSize(11).fontColor('#B0B6C0')
        .width('100%').height(40).textAlign(TextAlign.Center)
    }
    .width('100%').height('100%').backgroundColor('#F6F6F6')
  }
}
