// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-09 10:55:00  模型：MiMo-V2.6-Pro  功能：移动端问题详情页（问题内容 + 赞同/收藏 + AI 智能摘要 + 回答列表 + 写回答）
import { promptAction, router } from '@kit.ArkUI';
import {
  zhy_Answer, zhy_AnswerListData, zhy_Question, zhy_Resp, zhy_SummaryBody,
  zhy_AnswerBody, zhy_TargetBody,
  zhy_avatarRes, zhy_fmtTime, zhy_isLogin, zhy_request
} from '../model/zhy_Api';
import { zhy_demoAnswers } from '../model/zhy_DemoData';

interface zhy_SummaryData {
  zhy_summary: string;
  zhy_model: string;
}

@Entry
@Component
struct zhy_Detail {
  @State zhy_question: zhy_Question = {
    id: 0, title: '', content: '', votes: 0, views: 0, answer_count: 0,
    author_name: '', author_avatar: 'avatar_01.jpg', topic_id: 0, topic_name: '', created_at: ''
  };
  @State zhy_answers: zhy_Answer[] = [];
  @State zhy_summary: string = '';
  @State zhy_summaryRunning: boolean = false;
  @State zhy_answerText: string = '';
  @State zhy_mode: string = '';

  aboutToAppear(): void {
    const zhy_p = router.getParams() as zhy_Question;
    if (zhy_p) {
      this.zhy_question = zhy_p;
    }
    this.zhy_load();
  }

  zhy_load(): void {
    zhy_request('/api/zhy/question/detail/' + String(this.zhy_question.id), 'GET').then((zhy_j: zhy_Resp) => {
      if (zhy_j.code === 0 && zhy_j.data) {
        this.zhy_question = zhy_j.data as zhy_Question;
        this.zhy_mode = '在线数据';
      } else {
        this.zhy_mode = '离线演示数据（后端未连接）';
      }
    });
    zhy_request('/api/zhy/answer/list?question_id=' + String(this.zhy_question.id), 'GET').then((zhy_j: zhy_Resp) => {
      if (zhy_j.code === 0 && zhy_j.data) {
        this.zhy_answers = (zhy_j.data as zhy_AnswerListData).zhy_list ?? [];
      } else {
        const zhy_demo = zhy_demoAnswers.filter(
          (zhy_a: zhy_Answer): boolean => zhy_a.question_id === this.zhy_question.id);
        this.zhy_answers = zhy_demo.length > 0 ? zhy_demo : zhy_demoAnswers.slice(0, 2);
      }
    });
  }

  // 赞同 / 收藏
  zhy_act(zhy_path: string, zhy_msg: string): void {
    if (!zhy_isLogin()) {
      promptAction.showToast({ message: '请先登录' });
      router.pushUrl({ url: 'pages/Login' }).catch(() => {});
      return;
    }
    const zhy_body: zhy_TargetBody = {
      zhy_target_type: 'question',
      zhy_target_id: this.zhy_question.id
    };
    zhy_request(zhy_path, 'POST', zhy_body).then((zhy_j: zhy_Resp) => {
      promptAction.showToast({ message: zhy_j.code === 0 ? zhy_msg : zhy_j.msg });
    });
  }

  // AI 智能摘要
  zhy_aiSummary(): void {
    if (this.zhy_summaryRunning) {
      return;
    }
    this.zhy_summaryRunning = true;
    const zhy_body: zhy_SummaryBody = {
      zhy_text: this.zhy_question.title + '。' + this.zhy_question.content
    };
    zhy_request('/api/zhy/ai/summary', 'POST', zhy_body).then((zhy_j: zhy_Resp) => {
      this.zhy_summaryRunning = false;
      if (zhy_j.code === 0 && zhy_j.data) {
        this.zhy_summary = (zhy_j.data as zhy_SummaryData).zhy_summary;
      } else {
        this.zhy_summary = '摘要生成失败：' + zhy_j.msg;
      }
    });
  }

  // 发布回答
  zhy_postAnswer(): void {
    const zhy_text: string = this.zhy_answerText.trim();
    if (zhy_text === '') {
      promptAction.showToast({ message: '回答内容不能为空' });
      return;
    }
    if (!zhy_isLogin()) {
      promptAction.showToast({ message: '请先登录再回答' });
      router.pushUrl({ url: 'pages/Login' }).catch(() => {});
      return;
    }
    const zhy_body: zhy_AnswerBody = {
      zhy_question_id: this.zhy_question.id,
      zhy_content: zhy_text
    };
    zhy_request('/api/zhy/answer', 'POST', zhy_body).then((zhy_j: zhy_Resp) => {
      promptAction.showToast({ message: zhy_j.code === 0 ? '回答成功' : zhy_j.msg });
      if (zhy_j.code === 0) {
        this.zhy_answerText = '';
        this.zhy_load();
      }
    });
  }

  build() {
    Column() {
      Row() {
        Text('‹ 返回').fontSize(15).fontColor('#0084FF')
          .onClick(() => { router.back().catch(() => {}); })
        Text('问题详情').fontSize(18).fontWeight(FontWeight.Bold).margin({ left: 10 })
        Text(this.zhy_mode).fontSize(10).fontColor('#B0B6C0').margin({ left: 'auto' })
      }.width('100%').height(50).padding({ left: 16, right: 16 }).backgroundColor(Color.White)

      List({ space: 10 }) {
        // ===== 问题主体 =====
        ListItem() {
          Column() {
            Text(this.zhy_question.title)
              .fontSize(20).fontWeight(FontWeight.Bold).fontColor('#1A1A1A')
            Row() {
              Image(zhy_avatarRes(this.zhy_question.author_avatar)).width(22).height(22).borderRadius(11)
              Text(this.zhy_question.author_name === '' ? '匿名用户' : this.zhy_question.author_name)
                .fontSize(12).fontColor('#8590A6').margin({ left: 6 })
              Text(zhy_fmtTime(this.zhy_question.created_at))
                .fontSize(11).fontColor('#B0B6C0').margin({ left: 'auto' })
            }.margin({ top: 10 }).width('100%')
            Text(this.zhy_question.content)
              .fontSize(15).fontColor('#333333').margin({ top: 12 }).lineHeight(24)
            Row({ space: 10 }) {
              Text('赞同 ' + String(this.zhy_question.votes))
                .fontSize(13).fontColor('#0084FF').backgroundColor('#E8F3FF')
                .borderRadius(16).padding({ left: 16, right: 16, top: 7, bottom: 7 })
                .onClick(() => { this.zhy_act('/api/zhy/vote', '已赞同'); })
              Text('收藏')
                .fontSize(13).fontColor('#0084FF').backgroundColor('#E8F3FF')
                .borderRadius(16).padding({ left: 16, right: 16, top: 7, bottom: 7 })
                .onClick(() => { this.zhy_act('/api/zhy/favorite', '已收藏'); })
              Text(this.zhy_summaryRunning ? '摘要生成中…' : 'AI 摘要')
                .fontSize(13).fontColor('#FFFFFF').backgroundColor('#7C3AED')
                .borderRadius(16).padding({ left: 16, right: 16, top: 7, bottom: 7 })
                .onClick(() => { this.zhy_aiSummary(); })
            }.margin({ top: 14 })
            Text('浏览 ' + String(this.zhy_question.views) + ' · ' + this.zhy_question.topic_name)
              .fontSize(11).fontColor('#B0B6C0').margin({ top: 10 })
          }.width('100%').padding(16).backgroundColor(Color.White).borderRadius(12)
        }

        // ===== AI 摘要结果 =====
        if (this.zhy_summary !== '') {
          ListItem() {
            Column() {
              Row() {
                Text('AI 智能摘要').fontSize(13).fontWeight(FontWeight.Bold).fontColor('#7C3AED')
              }.width('100%')
              Text(this.zhy_summary).fontSize(13).fontColor('#444444').lineHeight(22).margin({ top: 8 })
            }.width('100%').padding(16).backgroundColor('#F5F0FF').borderRadius(12)
          }
        }

        // ===== 回答列表 =====
        ListItem() {
          Text(String(this.zhy_answers.length) + ' 个回答')
            .fontSize(15).fontWeight(FontWeight.Bold).fontColor('#1A1A1A')
        }

        ForEach(this.zhy_answers, (zhy_a: zhy_Answer) => {
          ListItem() {
            Column() {
              Row() {
                Image(zhy_avatarRes(zhy_a.author_avatar)).width(20).height(20).borderRadius(10)
                Text(zhy_a.author_name === '' ? '匿名用户' : zhy_a.author_name)
                  .fontSize(12).fontColor('#8590A6').margin({ left: 6 })
                Text('赞同 ' + String(zhy_a.votes))
                  .fontSize(11).fontColor('#B0B6C0').margin({ left: 'auto' })
              }.width('100%')
              Text(zhy_a.content).fontSize(14).fontColor('#333333').lineHeight(22).margin({ top: 8 })
              Text(zhy_fmtTime(zhy_a.created_at)).fontSize(11).fontColor('#B0B6C0').margin({ top: 8 })
            }.width('100%').padding(14).backgroundColor(Color.White).borderRadius(12)
          }
        }, (zhy_a: zhy_Answer) => String(zhy_a.id))
      }
      .layoutWeight(1).width('100%').padding({ left: 12, right: 12, top: 12 })

      // ===== 写回答 =====
      Row({ space: 8 }) {
        TextInput({ text: this.zhy_answerText, placeholder: '写下你的回答…' })
          .layoutWeight(1).height(40).backgroundColor('#F0F2F5').borderRadius(20)
          .padding({ left: 16, right: 16 })
          .onChange((zhy_v: string) => {
            this.zhy_answerText = zhy_v;
          })
        Text('发送')
          .fontSize(14).fontColor('#FFFFFF').backgroundColor('#0084FF')
          .borderRadius(20).padding({ left: 16, right: 16, top: 10, bottom: 10 })
          .onClick(() => { this.zhy_postAnswer(); })
      }.width('100%').padding({ left: 12, right: 12, top: 10, bottom: 12 })
        .backgroundColor(Color.White).border({ width: { top: 1 }, color: '#EDEDED' })
    }
    .width('100%').height('100%').backgroundColor('#F6F6F6')
  }
}
