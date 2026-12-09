// 姓名：张浩扬  学号：24001010302  建立时间：2026-12-09 10:30:00  模型：MiMo-V2.6-Pro  功能：接口请求封装（对接 8303 后端，token 鉴权，失败返回 code=-1 由页面切换离线演示数据）
import { http } from '@kit.NetworkKit';

// 后端地址：模拟器用 10.0.2.2 访问电脑 localhost；真机预览请改成电脑的局域网 IP（如 http://192.168.1.5:8303）
export const zhy_API_BASE: string = 'http://10.0.2.2:8303';

// ===== 数据模型（zhy_ 前缀） =====
export interface zhy_Question {
  id: number;
  title: string;
  content: string;
  votes: number;
  views: number;
  answer_count: number;
  author_name: string;
  author_avatar: string;
  topic_id: number;
  topic_name: string;
  created_at: string;
}

export interface zhy_Answer {
  id: number;
  question_id: number;
  content: string;
  votes: number;
  author_name: string;
  author_avatar: string;
  created_at: string;
}

export interface zhy_Topic {
  id: number;
  name: string;
}

export interface zhy_ListData {
  zhy_list: zhy_Question[];
  zhy_total: number;
}

export interface zhy_TopicListData {
  zhy_list: zhy_Topic[];
}

export interface zhy_AnswerListData {
  zhy_list: zhy_Answer[];
}

// ===== 请求体模型 =====
export interface zhy_TargetBody {
  zhy_target_type: string;
  zhy_target_id: number;
}

export interface zhy_AnswerBody {
  zhy_question_id: number;
  zhy_content: string;
}

export interface zhy_SummaryBody {
  zhy_text: string;
}

export interface zhy_QuestionBody {
  zhy_title: string;
  zhy_content: string;
  zhy_topic_id: number;
}

export interface zhy_LoginBody {
  zhy_username: string;
  zhy_password: string;
  zhy_captchaId: string;
  zhy_captchaCode: string;
}

export interface zhy_RegisterBody {
  zhy_username: string;
  zhy_nickname: string;
  zhy_password: string;
  zhy_captchaId: string;
  zhy_captchaCode: string;
}

export interface zhy_UserData {
  zhy_id: number;
  zhy_username: string;
  zhy_nickname: string;
  zhy_avatar: string;
  zhy_role: string;
}

export interface zhy_Resp {
  code: number;
  msg: string;
  data?: object;
}

// ===== 全局登录态 =====
export function zhy_getToken(): string {
  return AppStorage.get<string>('zhy_token') ?? '';
}

export function zhy_isLogin(): boolean {
  return zhy_getToken() !== '';
}

// ===== 统一请求 =====
export function zhy_request(zhy_path: string, zhy_method: string, zhy_body?: Object): Promise<zhy_Resp> {
  const zhy_req: http.HttpRequest = http.createHttp();
  const zhy_headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const zhy_tk: string = zhy_getToken();
  if (zhy_tk !== '') {
    zhy_headers['Authorization'] = 'Bearer ' + zhy_tk;
  }
  const zhy_opts: http.HttpRequestOptions = {
    method: zhy_method === 'POST' ? http.RequestMethod.POST : http.RequestMethod.GET,
    header: zhy_headers,
    expectDataType: http.HttpDataType.STRING,
    connectTimeout: 6000,
    readTimeout: 6000
  };
  if (zhy_body) {
    zhy_opts.extraData = JSON.stringify(zhy_body);
  }
  return zhy_req.request(zhy_API_BASE + zhy_path, zhy_opts)
    .then((zhy_res: http.HttpResponse): zhy_Resp => {
      zhy_req.destroy();
      return JSON.parse(String(zhy_res.result)) as zhy_Resp;
    })
    .catch((): zhy_Resp => {
      zhy_req.destroy();
      return { code: -1, msg: '网络请求失败' } as zhy_Resp;
    });
}

// ===== 工具：时间格式化 =====
export function zhy_fmtTime(zhy_v: string): string {
  return String(zhy_v ?? '').replace('T', ' ').slice(0, 16);
}

// ===== 工具：列表字段补默认值（后端各接口返回字段不全） =====
export function zhy_normList(zhy_arr: zhy_Question[]): zhy_Question[] {
  return zhy_arr.map((zhy_q: zhy_Question): zhy_Question => {
    return {
      id: zhy_q.id ?? 0,
      title: zhy_q.title ?? '',
      content: zhy_q.content ?? '',
      votes: zhy_q.votes ?? 0,
      views: zhy_q.views ?? 0,
      answer_count: zhy_q.answer_count ?? 0,
      author_name: zhy_q.author_name ?? '匿名用户',
      author_avatar: zhy_q.author_avatar ?? 'avatar_01.jpg',
      topic_id: zhy_q.topic_id ?? 0,
      topic_name: zhy_q.topic_name ?? '',
      created_at: zhy_q.created_at ?? ''
    };
  });
}

// ===== 工具：头像资源映射 =====
const zhy_AVATAR_MAP: Record<string, Resource> = {
  'avatar_01.jpg': $r('app.media.avatar_01'),
  'avatar_02.jpg': $r('app.media.avatar_02'),
  'avatar_03.jpg': $r('app.media.avatar_03'),
  'avatar_04.jpg': $r('app.media.avatar_04'),
  'avatar_05.jpg': $r('app.media.avatar_05')
};

export function zhy_avatarRes(zhy_name: string): Resource {
  return zhy_AVATAR_MAP[zhy_name] ?? $r('app.media.avatar_01');
}
