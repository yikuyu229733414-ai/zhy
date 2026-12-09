// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-09 10:38:00  模型：MiMo-V2.6-Pro  功能：公共组件（底部导航条/问题卡片/页面标题栏）
import { router } from '@kit.ArkUI';
import { zhy_Question, zhy_avatarRes, zhy_fmtTime } from '../model/zhy_Api';

// ===== 底部导航条 =====
@Component
export struct zhy_BottomBar {
  zhy_page: string = 'Index';

  build() {
    Row() {
      this.zhy_item('Index', '首页');
      this.zhy_item('Discover', '发现');
      this.zhy_item('Search', '搜索');
      this.zhy_item('Profile', '我的');
    }
    .width('100%').height(56).backgroundColor(Color.White)
    .border({ width: { top: 1 }, color: '#EDEDED' })
  }

  @Builder zhy_item(zhy_target: string, zhy_text: string) {
    Column() {
      Text(zhy_text)
        .fontSize(14)
        .fontColor(this.zhy_page === zhy_target ? '#0084FF' : '#666666')
        .fontWeight(this.zhy_page === zhy_target ? FontWeight.Bold : FontWeight.Normal)
    }
    .layoutWeight(1).height('100%').justifyContent(FlexAlign.Center)
    .onClick(() => {
      if (this.zhy_page !== zhy_target) {
        router.replaceUrl({ url: 'pages/' + zhy_target }).catch(() => {});
      }
    })
  }
}

// ===== 问题卡片 =====
@Component
export struct zhy_QuestionCard {
  zhy_item: zhy_Question = {
    id: 0, title: '', content: '', votes: 0, views: 0, answer_count: 0,
    author_name: '', author_avatar: 'avatar_01.jpg', topic_id: 0, topic_name: '', created_at: ''
  };

  build() {
    Column() {
      Text(this.zhy_item.title)
        .fontSize(17).fontWeight(FontWeight.Bold).fontColor('#1A1A1A')
        .maxLines(2).textOverflow({ overflow: TextOverflow.Ellipsis })
      Text(this.zhy_item.content)
        .fontSize(13).fontColor('#8590A6').maxLines(2)
        .textOverflow({ overflow: TextOverflow.Ellipsis }).margin({ top: 6 })
      Row() {
        Image(zhy_avatarRes(this.zhy_item.author_avatar))
          .width(20).height(20).borderRadius(10)
        Text(this.zhy_item.author_name).fontSize(12).fontColor('#8590A6').margin({ left: 6 })
        Text('赞同 ' + String(this.zhy_item.votes)).fontSize(12).fontColor('#8590A6').margin({ left: 12 })
        Text('回答 ' + String(this.zhy_item.answer_count)).fontSize(12).fontColor('#8590A6').margin({ left: 12 })
        Text('浏览 ' + String(this.zhy_item.views)).fontSize(12).fontColor('#8590A6').margin({ left: 12 })
      }.margin({ top: 10 }).width('100%')
      Row() {
        if (this.zhy_item.topic_name !== '') {
          Text(this.zhy_item.topic_name).fontSize(11).fontColor('#0084FF')
            .backgroundColor('#E8F3FF').borderRadius(12)
            .padding({ left: 10, right: 10, top: 3, bottom: 3 })
        }
        Text(zhy_fmtTime(this.zhy_item.created_at))
          .fontSize(11).fontColor('#B0B6C0').margin({ left: 'auto' })
      }.margin({ top: 8 }).width('100%')
    }
    .width('100%').padding(14).backgroundColor(Color.White).borderRadius(12)
    .onClick(() => {
      router.pushUrl({ url: 'pages/Detail', params: this.zhy_item }).catch(() => {});
    })
  }
}

// ===== 页面标题栏 =====
@Component
export struct zhy_PageHeader {
  zhy_title: string = '';
  zhy_back: boolean = false;

  build() {
    Row() {
      if (this.zhy_back) {
        Text('‹ 返回').fontSize(15).fontColor('#0084FF')
          .onClick(() => { router.back().catch(() => {}); })
      }
      Text(this.zhy_title)
        .fontSize(18).fontWeight(FontWeight.Bold).fontColor('#1A1A1A')
        .margin({ left: this.zhy_back ? 10 : 0 })
    }
    .width('100%').height(50).padding({ left: 16, right: 16 }).backgroundColor(Color.White)
  }
}
