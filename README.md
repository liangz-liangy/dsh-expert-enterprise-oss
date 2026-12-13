# 企业开源治理 / Enterprise open-source governance

一个 DSH 插件，把「企业开源治理专家」的判断方式变成可调用的工具 `oss_governance_brief`。仓库里同时保留 `prompt.md`，可以手动粘进专家编辑器当角色用——两条路不冲突。

## 它做什么

输入企业所处的阶段（用开源 / 对外开源 / 已开源要放大）和行业约束，返回一份**有边界的任务简报**：

- **交付物清单**：每条带建议文件路径与「为什么需要它」；
- **合规补充**：按行业（金融、医疗、政企、GDPR）追加的具体要求；
- **签字人**：每个决策该找谁签、签什么；
- **约束**：这个专家不会越过的线（不给法律意见、不编造数字、拒绝灰产）；
- **验证方法**：怎么确认做完了。

它不写业务代码、不下法律结论，只负责把「企业开源该做什么」拆到能派活的程度。

## 安装

```sh
dsh plugin add dsh-expert-enterprise-oss
```

或本地目录：**Plugins → Add plugin**，选这个文件夹。

## 用法

工具名 `oss_governance_brief`：

| 参数 | 必填 | 说明 |
|---|---|---|
| `stage` | 是 | `use`（用开源）/ `publish`（对外开源）/ `scale`（放大生态） |
| `industry` | 否 | 自由文本，如 `finance`、`healthcare`、`government`、`GDPR`；不认识的取值不追加内容 |
| `teamSize` | 否 | 会碰这套政策的工程师人数；省略时在简报里写明假设 |
| `goal` | 否 | 想达成的具体结果，原样带进简报 |

输出字段：`brief`（Markdown 全文）、`deliverables`、`gates`、`constraints`。

## 三个阶段的默认交付物

| 阶段 | 目标 | 典型交付物 |
|---|---|---|
| `use` | 每个依赖都有已知许可、已知负责人、高危漏洞的修复路径 | 使用政策、许可审查表、NOTICE、SBOM 工作流、漏洞 SLA |
| `publish` | 外部贡献者能开 PR、签对协议、在承诺窗口内拿到评审 | 发布评审清单、CLA/DCO、GOVERNANCE、行为准则、SECURITY、商标规范 |
| `scale` | 第一位维护者离开后项目仍能存活，商业边界写在纸上 | 维护者梯队、漏斗指标、Open Core 边界、商业条款、发布节奏 |

## 设计取舍

- **确定性优先**：简报由 `brief.js` 里的表生成，不调用模型，同样的输入永远得到同样的输出，评审可以对着代码核。
- **假设要写明**：没给团队规模、没给行业，简报会显式写出假设，而不是默默猜一个。
- **合规是追加而不是替换**：选了行业，只往基础清单上加条目，不会改变阶段本身的交付物。
- **不越界**：法律意见、金额承诺、灰产做法，一律拒绝并给替代路径。

## 自测

```sh
node --input-type=module -e "import('./brief.js').then(m => console.log(m.buildBrief({stage:'publish', industry:'finance'}).brief))"
```

## License

MIT
