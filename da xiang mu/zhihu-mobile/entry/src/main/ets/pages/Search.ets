// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-09 10:50:00  模型：MiMo-V2.6-Pro  功能：移动端搜索页（关键词搜索 + 结果列表 + 离线降级）
import { promptAction } from '@kit.ArkUI';
import { zhy_ListData, zhy_Question, zhy_Resp, zhy_normList, zhy_request } from '../model/zhy_Api';
import { zhy_demoSearch } from '../model/zhy_DemoData';
import { zhy_BottomBar, zhy_PageHeader, zhy_QuestionCard } from '../components/zhy_ui';

@Entry
@Component
struct zhy_Search {
  @State zhy_keyword: string = '';
  @State zhy_results: zhy_Question[] = [];
  @State zhy_mode: string = '';
  @State zhy_searched: boolean = false;

  zhy_doSearch(): void {
    const zhy_kw: string = this.zhy_keyword.trim();
    if (zhy_kw === '') {
      promptAction.showToast({ message: '请输入搜索关键词' });
      return;
    }
    this.zhy_searched = true;
    zhy_request('/api/zhy/search?keyword=' + encodeURIComponent(zhy_kw), 'GET').then((zhy_j: zhy_Resp) => {
      if (zhy_j.code === 0 && zhy_j.data) {
        this.zhy_results = zhy_normList((zhy_j.data as zhy_ListData).zhy_list ?? []);
        this.zhy_mode = '在线数据';
      } else {
        this.zhy_results = zhy_demoSearch(zhy_kw);
        this.zhy_mode = '离线演示数据（后端未连接）';
      }
    });
  }

  build() {
    Column() {
      zhy_PageHeader({ zhy_title: '搜索' })

      // 搜索框
      Row({ space: 10 }) {
        TextInput({ text: this.zhy_keyword, placeholder: '搜索你感兴趣的问题' })
          .layoutWeight(1).height(40).backgroundColor('#F0F2F5').borderRadius(20)
          .padding({ left: 16, right: 16 })
          .onChange((zhy_v: string) => {
            this.zhy_keyword = zhy_v;
          })
          .onSubmit(() => {
            this.zhy_doSearch();
          })
        Text('搜索')
          .fontSize(14).fontColor('#FFFFFF').backgroundColor('#0084FF')
          .borderRadius(20).padding({ left: 18, right: 18, top: 10, bottom: 10 })
          .onClick(() => {
            this.zhy_doSearch();
          })
      }.width('100%').padding({ left: 12, right: 12, top: 12, bottom: 12 })

      if (!this.zhy_searched) {
        Column() {
          Text('输入关键词，搜索问题').fontSize(13).fontColor('#B0B6C0').margin({ top: 60 })
        }.width('100%')
      } else if (this.zhy_results.length === 0) {
        Column() {
          Text('没有找到相关内容').fontSize(13).fontColor('#B0B6C0').margin({ top: 60 })
          Text(this.zhy_mode).fontSize(11).fontColor('#B0B6C0').margin({ top: 8 })
        }.width('100%')
      } else {
        List({ space: 10 }) {
          ForEach(this.zhy_results, (zhy_q: zhy_Question) => {
            ListItem() {
              zhy_QuestionCard({ zhy_item: zhy_q })
            }
          }, (zhy_q: zhy_Question) => String(zhy_q.id))
        }
        .layoutWeight(1).width('100%').padding({ left: 12, right: 12 })
      }

      zhy_BottomBar({ zhy_page: 'Search' })
    }
    .width('100%').height('100%').backgroundColor('#F6F6F6')
  }
}
