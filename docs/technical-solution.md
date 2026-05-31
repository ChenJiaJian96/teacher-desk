# 学生答题助手完整技术方案

## 1. 产品定位

系统定位为「小学数学课堂游戏化答题平台」，核心载体是 Web。它不只是大屏答题器，而是由老师端、课堂大屏、学生端、后台管理、实时互动、游戏化成长、奖励兑换和数据分析组成的完整系统。

目标场景：

- 老师课前创建数学闯关课程，配置题目、知识点、班级、小组和奖励规则。
- 课堂中大屏展示题目、倒计时、战队角色、关卡进度和奖励动画。
- 学生通过教室互动或学生端 Web/PWA 提交答案。
- 系统自动判题或老师手动判定，实时发放经验、金币、道具和徽章。
- 课后生成学生、战队、班级、知识点维度的数据报告。
- 学生可用积分兑换虚拟奖励，老师可配置真实奖励兑换规则。

## 2. 用户端划分

### 2.1 老师端

老师端是核心控制台。

功能：

- 班级、学生、小组管理
- 题库管理：手动录题、批量导入、按知识点组卷
- 课程/闯关创建
- 课堂控制：开始、暂停、下一题、显示解析、判定答案
- 奖励发放：自动奖励、手动加星、扣分、补发奖励
- 数据看板：课堂报告、学生画像、错题分析
- 兑换管理：虚拟道具、实物奖励、兑换审核

### 2.2 课堂大屏端

课堂大屏是教室投屏页面，不要求复杂操作，重在沉浸感。

功能：

- 当前关卡、题目、选项、倒计时
- 小组角色、等级、血量/能量、经验条
- 实时排行榜
- 答题结果动画
- 升级、徽章、宝箱、道具效果展示
- 老师可切换「题目模式 / 排行榜模式 / 解析模式 / 奖励模式」

### 2.3 学生端 Web/PWA

完整版本建议保留学生端，但不能强依赖每个学生都有设备。支持两种课堂模式：

- 大屏主导模式：学生不登录或仅小组登录，老师判题。
- 个人答题模式：学生用班级码进入课堂，提交个人答案。

功能：

- 输入课堂码加入课堂
- 选择学生身份或小组身份
- 查看当前题目
- 提交答案：选择题、填空题、判断题、简答题
- 查看个人积分、徽章、角色道具
- 兑换虚拟奖励
- 查看个人错题本

### 2.4 管理后台

后台用于内容、运营和系统管理。

功能：

- 学校、老师、班级管理
- 题库审核和知识点体系维护
- 游戏资产管理：角色、皮肤、徽章、道具、音效
- 商店商品管理
- 数据导出
- 权限和审计日志

## 3. 总体架构

```mermaid
flowchart LR
  Teacher["老师端 Web"] --> BFF["Web BFF / API Gateway"]
  Screen["课堂大屏 Web"] --> BFF
  Student["学生端 Web/PWA"] --> BFF
  Admin["管理后台"] --> BFF

  BFF --> Auth["认证与权限服务"]
  BFF --> Lesson["课堂会话服务"]
  BFF --> Question["题库服务"]
  BFF --> Game["游戏化奖励服务"]
  BFF --> Report["报表分析服务"]
  BFF --> Shop["兑换商城服务"]

  Lesson <--> Realtime["实时互动网关 WebSocket/Socket.IO"]
  Student <--> Realtime
  Teacher <--> Realtime
  Screen <--> Realtime

  Lesson --> DB[("PostgreSQL")]
  Question --> DB
  Game --> DB
  Shop --> DB
  Report --> DB
  Realtime --> Redis[("Redis")]
  Report --> Analytics[("分析库/OLAP 后续可扩展")]
  Question --> ObjectStore["对象存储"]
  Game --> ObjectStore
```

## 4. 技术选型

### 4.1 前端

推荐：

- Next.js App Router + React + TypeScript
- Tailwind CSS 或 Ant Design / shadcn/ui 做老师端和后台
- 大屏端使用 Canvas/SVG/CSS Animation 或 PixiJS 做奖励动画
- 学生端支持 PWA，方便平板、手机、电脑浏览器访问

原因：

- Next.js App Router 支持 Server Components、Client Components、Server Functions，适合同时承载管理页、交互页和服务端渲染页面。
- 老师端和后台偏表单、数据管理；课堂大屏偏动效和实时状态；学生端偏轻量交互，三者可在同一 monorepo 中复用组件和类型。

### 4.2 后端

推荐：

- Node.js + NestJS 作为主业务后端
- Next.js 作为 Web 应用和 BFF 层
- Prisma 或 Drizzle ORM 管理 PostgreSQL 模型和迁移
- Zod 做接口入参校验

原因：

- 课堂会话、奖励结算、商城兑换、数据分析都属于明确的业务域，独立后端比全部塞进前端 API Route 更利于长期维护。
- NestJS 的模块化结构适合拆分 `classroom`、`question`、`lesson`、`game`、`shop`、`analytics` 等领域。

### 4.3 实时互动

推荐：

- Socket.IO 作为课堂实时通道
- Redis Adapter 做多实例扩展
- Redis 存课堂临时状态、排行榜、倒计时锁和防重复提交

实时场景：

- 老师开始题目，大屏和学生端同时切题
- 倒计时同步
- 学生提交答案
- 老师判题结果广播
- 小组经验、等级、动画实时更新
- 断线重连后恢复课堂状态

说明：

- Socket.IO 提供低延迟双向通信，WebSocket 不可用时可回退到长轮询，适合学校网络环境。
- Redis Sorted Set 适合排行榜和积分榜。

### 4.4 数据库

推荐：

- PostgreSQL 作为主数据库
- Redis 作为缓存和实时状态层
- 对象存储保存题目图片、音频、角色素材、徽章图标和导入文件
- 后续数据量增大后，引入 ClickHouse / BigQuery / DuckDB Pipeline 做分析宽表

PostgreSQL 负责：

- 用户、班级、学生、小组
- 题库、知识点、课程
- 答题记录
- 游戏资产和奖励流水
- 商城兑换订单
- 报告快照

Redis 负责：

- 当前课堂会话状态
- Socket 房间状态
- 倒计时
- 提交防抖
- 实时排行榜
- 短期事件缓存

## 5. 核心业务模块

### 5.1 班级与身份模块

实体：

- School：学校
- Teacher：老师
- Class：班级
- Student：学生
- Team：小组/战队
- Membership：学生和班级、小组关系

关键设计：

- 学生端使用课堂码进入，低年级可不使用复杂账号密码。
- 学生个人数据需要最小化采集，只记录教学必要信息。
- 老师拥有班级数据权限；学校管理员可查看本校聚合数据。

### 5.2 题库与知识点模块

题型：

- 单选题
- 多选题
- 判断题
- 填空题
- 计算题
- 应用题
- 口算抢答题
- 过程题，支持老师手动判定

字段：

- 年级
- 学期
- 教材版本
- 知识点
- 难度
- 题干
- 选项
- 标准答案
- 解析
- 易错点
- 估计用时
- 图片/音频附件

### 5.3 课堂会话模块

课堂状态机：

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> Ready: 老师发布
  Ready --> Running: 开始课堂
  Running --> QuestionShowing: 展示题目
  QuestionShowing --> Answering: 开始作答
  Answering --> Grading: 收集/判题
  Grading --> Rewarding: 发放奖励
  Rewarding --> QuestionShowing: 下一题
  Rewarding --> Finished: 最后一题
  Finished --> ReportGenerated: 生成报告
```

关键能力：

- 每场课堂有唯一 `session_id`
- 每道题有 `session_question_id`
- 大屏、老师端、学生端都通过 `session_id` 加入实时房间
- 所有关键操作写入事件日志，便于回放和纠错

### 5.4 答题与判题模块

判题方式：

- 客观题自动判题
- 填空题支持等价答案规则
- 计算题支持数值容差
- 主观题和过程题由老师手动判定

答题来源：

- 老师手动记录小组答题
- 学生端个人提交
- 小组代表提交

结果类型：

- correct
- wrong
- partial
- timeout
- skipped
- teacher_override

### 5.5 游戏化奖励模块

完整奖励体系：

- XP：经验，用于角色升级
- Coins：金币，用于商城兑换
- Energy：能量，用于课堂技能或道具
- Badge：徽章，表示成就
- Item：道具，如加时卡、提示卡、复活卡
- Skin：角色皮肤
- Title：称号
- Season：赛季

奖励规则示例：

- 答对普通题：+10 XP，+5 Coins
- 答对难题：+20 XP，+10 Coins
- 连续答对 3 题：额外徽章或宝箱
- 全组协作题答对：全员 +5 XP
- 超时答错：不扣分，避免负向挫败
- 老师可手动发放「思路清晰」「勇敢尝试」「帮助同学」徽章

奖励结算原则：

- 所有奖励通过 `reward_transaction` 记账，不直接改总分后丢失来源。
- 幂等键使用 `session_question_id + team_id/student_id + rule_id`，防止重复发奖。
- 手动奖励必须记录老师、原因和时间。

### 5.6 商城与兑换模块

商品类型：

- 虚拟头像框
- 角色皮肤
- 小组装饰物
- 特殊称号
- 课堂特权券，例如优先选择题目、选择小组展示顺序
- 实物奖励券，例如食物、贴纸、文具，由老师线下发放

兑换流程：

1. 学生或小组发起兑换。
2. 系统检查余额、库存和兑换限制。
3. 虚拟商品自动到账。
4. 实物商品进入待老师确认状态。
5. 老师确认发放后订单完成。

### 5.7 报表分析模块

课堂报告：

- 本节课总题数、参与率、正确率
- 各知识点正确率
- 易错题排行
- 小组表现排行
- 平均答题用时
- 连续答对/连续错误情况

学生报告：

- 知识点掌握雷达图
- 错题列表
- 近期进步趋势
- 常见错因
- 推荐复习题

老师洞察：

- 下节课建议复盘的知识点
- 哪些题适合再次讲解
- 哪些学生需要关注
- 哪些小组协作更好

## 6. 核心数据模型

建议主表：

```text
users
schools
classes
students
teams
team_members

knowledge_points
questions
question_options
question_assets

lessons
lesson_questions
classroom_sessions
session_questions
answer_submissions
grade_results

game_profiles
team_game_profiles
student_game_profiles
reward_rules
reward_transactions
badges
items
inventory_items
seasons

shop_items
redemption_orders

analytics_events
lesson_reports
student_report_snapshots
audit_logs
```

关键表说明：

- `answer_submissions`：记录学生/小组提交原始答案。
- `grade_results`：记录自动或老师判题结果。
- `reward_transactions`：奖励流水，保证可追溯。
- `analytics_events`：课堂事件日志，用于分析和回放。
- `lesson_reports`：课后报告快照，避免每次实时重算。

## 7. 实时事件协议

Socket 房间：

```text
class:{class_id}
session:{session_id}
team:{team_id}
student:{student_id}
teacher:{teacher_id}
```

主要事件：

```text
session.join
session.started
question.show
question.answering_started
answer.submitted
answer.locked
grade.updated
reward.granted
team.level_up
leaderboard.updated
question.explanation_show
session.paused
session.finished
report.ready
```

事件设计原则：

- 老师端是课堂控制权来源。
- 后端负责校验状态流转，不能只靠前端控制。
- 大屏端只展示状态，不直接修改关键业务数据。
- 学生端提交答案要有幂等保护。

## 8. 权限与安全

角色：

- platform_admin：平台管理员
- school_admin：学校管理员
- teacher：老师
- student：学生
- parent：家长，后续可选

安全策略：

- 老师只能访问自己班级或授权班级。
- 学生只能进入指定课堂和查看自己的数据。
- 学生端尽量使用课堂码、短期 token 和匿名显示名。
- 真实姓名、奖励兑换记录等敏感数据加访问控制。
- 所有奖励调整、兑换确认、数据导出写入审计日志。
- 接口增加 rate limit，防止刷提交和刷奖励。
- 学生数据导出需要老师或学校管理员权限。

## 9. 部署方案

推荐部署：

- Web：Vercel / Node Server / 国内云托管
- API：Docker + Kubernetes 或轻量云容器服务
- PostgreSQL：云数据库
- Redis：云 Redis
- 对象存储：S3 兼容对象存储或国内云 COS/OSS
- CDN：角色素材、图片、音效走 CDN
- 日志：OpenTelemetry + Grafana/Loki 或云厂商日志服务

生产环境服务：

```text
web-app
api-server
realtime-server
worker-server
postgres
redis
object-storage
analytics-job
```

Worker 负责：

- 批量导题
- 生成课后报告
- 结算赛季
- 清理过期课堂码
- 发送通知
- 导出数据

## 10. 开发里程碑

虽然目标是完整产品，工程上仍建议拆成可验收阶段。

### 阶段 1：完整课堂闭环

- 老师登录
- 班级、小组、学生管理
- 题库管理
- 创建闯关课堂
- 大屏答题
- 老师判题
- 小组角色经验和升级
- 课堂报告

### 阶段 2：学生端与个人数据

- 学生课堂码加入
- 个人答题提交
- 个人积分、徽章、错题本
- 自动判题
- 学生画像

### 阶段 3：商城和长期运营

- 虚拟商品商城
- 实物奖励兑换
- 赛季
- 成就系统
- 道具系统
- 老师运营配置

### 阶段 4：高级分析与智能辅助

- 错因标签
- 推荐复习题
- 自动生成课堂报告总结
- 题目质量分析
- AI 解析和讲解草稿

## 11. 技术风险与处理

### 11.1 课堂网络不稳定

处理：

- Socket.IO 断线重连
- 当前课堂状态保存在 Redis 和 PostgreSQL
- 学生端提交后显示本地确认状态
- 老师端支持手动补录

### 11.2 游戏化过重影响教学

处理：

- 老师可开关动画强度
- 奖励规则可配置
- 报告以知识点掌握为核心，不只展示排名
- 不做失败惩罚，避免低年级学生挫败

### 11.3 学生隐私

处理：

- 不强制采集手机号
- 学生课堂内可显示昵称或学号
- 数据按学校、班级隔离
- 导出和删除能力预留

### 11.4 奖励刷分

处理：

- 奖励幂等键
- 所有积分变化记录流水
- 老师手动调整需要原因
- 异常奖励流水可回滚

## 12. 推荐技术栈汇总

```text
Frontend:
  Next.js App Router, React, TypeScript, Tailwind CSS, Zustand, TanStack Query

Animation:
  CSS Animation, Lottie, PixiJS optional

Backend:
  Node.js, NestJS, Prisma/Drizzle, Zod

Realtime:
  Socket.IO, Redis Adapter

Database:
  PostgreSQL, Redis

Storage:
  S3-compatible Object Storage, CDN

Analytics:
  PostgreSQL reports first, ClickHouse/BigQuery later if event volume grows

Testing:
  Vitest, Playwright, API integration tests

Observability:
  OpenTelemetry, structured logs, error tracking
```

## 13. 官方资料参考

- Next.js App Router: https://nextjs.org/docs/app
- Next.js Server and Client Components: https://nextjs.org/docs/app/getting-started/server-and-client-components
- Socket.IO: https://socket.io/
- Redis Sorted Sets: https://redis.io/docs/latest/develop/data-types/sorted-sets/
- Redis Pub/Sub: https://redis.io/docs/latest/develop/pubsub/
- Supabase Realtime Broadcast: https://supabase.com/docs/guides/realtime/broadcast
- Supabase Realtime Database Changes: https://supabase.com/docs/guides/realtime/subscribing-to-database-changes/
- Amazon S3 Presigned URLs: https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html
