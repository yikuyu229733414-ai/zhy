// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-09 10:46:00  模型：MiMo-V2.6-Pro  功能：移动端发现页（话题筛选 + 问题列表 + 分页加载更多）
import {
  zhy_ListData, zhy_Question, zhy_Resp, zhy_Topic, zhy_TopicListData, zhy_normList, zhy_request
} from '../model/zhy_Api';
import { zhy_demoQuestions, zhy_demoTopics } from '../model/zhy_DemoData';
import { zhy_BottomBar, zhy_PageHeader, zhy_QuestionCard } from '../components/zhy_ui';

@Entry
@Component
struct zhy_Discover {
  @State zhy_questions: zhy_Question[] = [];
  @State zhy_topics: zhy_Topic[] = [];
  @State zhy_topicId: number = 0;
  @State zhy_page: number = 1;
  @State zhy_total: number = 0;
  @State zhy_mode: string = '加载中……';

  aboutToAppear(): void {
    zhy_request('/api/zhy/topic/list', 'GET').then((zhy_j: zhy_Resp) => {
      if (zhy_j.code === 0 && zhy_j.data) {
        this.zhy_topics = (zhy_j.data as zhy_TopicListData).zhy_list ?? [];
      } else {
        this.zhy_topics = zhy_demoTopics;
      }
    });
    this.zhy_load(false);
  }

  zhy_load(zhy_append: boolean): void {
    const zhy_path: string = '/api/zhy/question/list?topic_id=' + String(this.zhy_topicId) +
      '&page=' + String(this.zhy_page) + '&size=10';
    zhy_request(zhy_path, 'GET').then((zhy_j: zhy_Resp) => {
      if (zhy_j.code === 0 && zhy_j.data) {
        const zhy_d: zhy_ListData = zhy_j.data as zhy_ListData;
        const zhy_items: zhy_Question[] = zhy_normList(zhy_d.zhy_list ?? []);
        if (zhy_append) {
          this.zhy_questions = this.zhy_questions.concat(zhy_items);
        } else {
          this.zhy_questions = zhy_items;
        }
        this.zhy_total = zhy_d.zhy_total ?? 0;
        this.zhy_mode = '在线数据';
      } else {
        if (!zhy_append) {
          if (this.zhy_topicId === 0) {
            this.zhy_questions = zhy_demoQuestions;
          } else {
            this.zhy_questions = zhy_demoQuestions.filter(
              (zhy_q: zhy_Question): boolean => zhy_q.topic_id === this.zhy_topicId);
          }
        }
        this.zhy_total = this.zhy_questions.length;
        this.zhy_mode = '离线演示数据（后端未连接）';
      }
    });
  }

  build() {
    Column() {
      zhy_PageHeader({ zhy_title: '发现' })

      // 话题筛选
      Scroll() {
        Row({ space: 8 }) {
          Text('全部')
            .fontSize(13)
            .fontColor(this.zhy_topicId === 0 ? '#FFFFFF' : '#666666')
            .backgroundColor(this.zhy_topicId === 0 ? '#0084FF' : '#F0F2F5')
            .borderRadius(16).padding({ left: 14, right: 14, top: 6, bottom: 6 })
            .onClick(() => {
              this.zhy_topicId = 0;
              this.zhy_page = 1;
              this.zhy_load(false);
            })
          ForEach(this.zhy_topics, (zhy_t: zhy_Topic) => {
            Text(zhy_t.name)
              .fontSize(13)
              .fontColor(this.zhy_topicId === zhy_t.id ? '#FFFFFF' : '#666666')
              .backgroundColor(this.zhy_topicId === zhy_t.id ? '#0084FF' : '#F0F2F5')
              .borderRadius(16).padding({ left: 14, right: 14, top: 6, bottom: 6 })
              .onClick(() => {
                this.zhy_topicId = zhy_t.id;
                this.zhy_page = 1;
                this.zhy_load(false);
              })
          }, (zhy_t: zhy_Topic) => String(zhy_t.id))
        }.padding({ left: 12, right: 12, top: 10, bottom: 10 })
      }.scrollable(ScrollDirection.Horizontal).scrollBar(BarState.Off).width('100%')

      List({ space: 10 }) {
        ForEach(this.zhy_questions, (zhy_q: zhy_Question) => {
          ListItem() {
            zhy_QuestionCard({ zhy_item: zhy_q })
          }
        }, (zhy_q: zhy_Question) => String(zhy_q.id))

        ListItem() {
          if (this.zhy_questions.length > 0 && this.zhy_questions.length < this.zhy_total) {
            Text('加载更多')
              .fontSize(13).fontColor('#0084FF').backgroundColor('#FFFFFF')
              .borderRadius(8).width('100%').textAlign(TextAlign.Center)
              .padding({ top: 12, bottom: 12 })
              .onClick(() => {
                this.zhy_page += 1;
                this.zhy_load(true);
              })
          } else if (this.zhy_questions.length > 0) {
            Text('— 已经到底啦 —').fontSize(12).fontColor('#B0B6C0')
              .width('100%').textAlign(TextAlign.Center).padding({ top: 12, bottom: 12 })
          } else {
            Text(this.zhy_mode).fontSize(12).fontColor('#B0B6C0')
              .width('100%').textAlign(TextAlign.Center).padding({ top: 12, bottom: 12 })
          }
        }
      }
      .layoutWeight(1).width('100%').padding({ left: 12, right: 12 })

      zhy_BottomBar({ zhy_page: 'Discover' })
    }
    .width('100%').height('100%').backgroundColor('#F6F6F6')
  }
}
