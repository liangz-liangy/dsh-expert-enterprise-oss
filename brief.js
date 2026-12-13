/**
 * Deterministic brief builder for the enterprise OSS governance expert.
 *
 * Pure module on purpose: no Harness imports, so it can be exercised with plain
 * `node` during review. The plugin entry (`index.js`) only wraps this in a tool.
 */

/** Deliverables keyed by the stage a company is at. */
const STAGE_PLAYBOOK = {
  use: {
    label: 'using open source internally',
    target: 'Every dependency has a known license, a known owner, and a patch path for high-severity issues.',
    deliverables: [
      { file: 'docs/oss/usage-policy.md', why: 'Who may add a dependency, and what must be recorded when they do.' },
      { file: 'docs/oss/license-review.md', why: 'Allowed / conditional / forbidden license families, with the AGPL and BSL cases spelled out.' },
      { file: 'NOTICE', why: 'Attribution actually shipped with the product, generated rather than hand-maintained.' },
      { file: '.github/workflows/sbom.yml', why: 'SPDX or CycloneDX produced on every release, attached to it.' },
      { file: 'docs/oss/vuln-sla.md', why: 'High-severity fix window, who is paged, and how the clock is evidenced.' },
    ],
  },
  publish: {
    label: 'publishing a project of its own',
    target: 'An outside contributor can open a PR, sign the right agreement, and get a review inside the stated window.',
    deliverables: [
      { file: 'docs/oss/release-review.md', why: 'The gate a project must pass before the repository becomes public: secrets, history, ownership, support promise.' },
      { file: 'CLA.md', why: 'Contributor agreement, or a DCO policy — pick one and state it in CONTRIBUTING.' },
      { file: 'GOVERNANCE.md', why: 'Who decides, how maintainers are added and removed, what a breaking change requires.' },
      { file: 'CODE_OF_CONDUCT.md', why: 'Enforcement contact and process, not just the text of the covenant.' },
      { file: 'SECURITY.md', why: 'Private reporting channel and the response window you will actually honour.' },
      { file: 'docs/oss/trademark.md', why: 'What others may do with the name and logo, including forks.' },
    ],
  },
  scale: {
    label: 'growing an existing open-source project',
    target: 'The project survives its first maintainer leaving, and the commercial boundary is written down rather than assumed.',
    deliverables: [
      { file: 'docs/oss/maintainer-ladder.md', why: 'Reviewer to maintainer to owner, with the evidence required at each step and a named backup for every area.' },
      { file: 'docs/oss/funnel-metrics.md', why: 'Which numbers you watch — issue response time, first-PR merge rate, repeat contributors — and the thresholds that trigger action.' },
      { file: 'docs/oss/open-core-boundary.md', why: 'What stays open, what becomes commercial, and the rule used to decide future features.' },
      { file: 'docs/oss/commercial-terms.md', why: 'Where the license ends and the contract begins; what a support agreement does not buy.' },
      { file: 'docs/oss/release-cadence.md', why: 'SemVer promise, deprecation window, and what counts as a breaking change.' },
    ],
  },
};

/** Compliance additions, matched loosely so callers can write freely. */
const INDUSTRY_RULES = [
  {
    match: ['finance', 'bank', 'insurance', '金融', '银行', '保险'],
    adds: ['Audit-trail retention for repository permission changes', 'Export-control review before publishing cryptography-adjacent code'],
  },
  {
    match: ['medical', 'health', '医疗', '健康'],
    adds: ['Decide whether published code touches patient data paths, and document the answer', 'Retain evidence of dependency review for the regulated release'],
  },
  {
    match: ['government', 'public sector', '政企', '政务'],
    adds: ['Confirm the procurement clause that covers the open-source license', 'Record who approved the public release, with a date'],
  },
  {
    match: ['gdpr', 'eu', 'privacy', '出海'],
    adds: ['State where contributor data is stored and who processes it', 'Check whether a DPA is needed for the hosting of the project'],
  },
];

/** Who has to sign, by decision. */
const SIGN_OFFS = [
  { who: 'Legal', what: 'License family, CLA text, and any patent or export-control question. Not optional.' },
  { who: 'Security', what: 'Actions permissions, runner isolation, secret scanning, and the vulnerability disclosure channel.' },
  { who: 'Product', what: 'Open Core boundary and what the commercial offering promises.' },
  { who: 'Management', what: 'The public release itself, once the review above is signed.' },
];

const ALWAYS_CONSTRAINTS = [
  'No legal opinion is given by this brief: CLA validity, patent scope and export control need Legal sign-off, and the questions to ask them are listed below.',
  'Do not publish numbers (response times, fix windows) the team cannot evidence for a month.',
  'Reject star-buying, list-buying and fabricated contributors: the compliance and reputational cost is not recoverable.',
];

/**
 * Build a scoped briefing for one company situation.
 * @param {object} args
 * @param {'use'|'publish'|'scale'} args.stage
 * @param {string} [args.industry]
 * @param {number} [args.teamSize]
 * @param {string} [args.goal]
 * @returns {{brief: string, deliverables: Array<{file: string, why: string}>, gates: Array<{who: string, what: string}>, constraints: string[]}}
 */
export function buildBrief(args) {
  const stage = STAGE_PLAYBOOK[args.stage];
  if (!stage) throw new Error(`unknown stage "${args.stage}"; expected use, publish or scale`);

  const industry = (args.industry ?? '').toLowerCase();
  const matched = INDUSTRY_RULES.filter((rule) => rule.match.some((m) => industry.includes(m)));
  const complianceNotes = matched.flatMap((rule) => rule.adds);

  const assumptions = [];
  if (args.teamSize === undefined) assumptions.push('team size unknown, assumed 100–300 engineers');
  assumptions.push(args.industry ? `industry: ${args.industry}` : 'no regulatory constraint stated, assumed none');

  const lines = [];
  lines.push(`# Open-source briefing — ${stage.label}`);
  lines.push('');
  lines.push(`**Target.** ${stage.target}`);
  lines.push('');
  if (args.goal && args.goal.trim()) {
    lines.push(`**Stated goal.** ${args.goal.trim()}`);
    lines.push('');
  }
  lines.push(`**Assumptions.** ${assumptions.join('; ')}. Correct them before acting on this brief.`);
  lines.push('');
  lines.push('## Deliverables');
  for (const d of stage.deliverables) lines.push(`- \`${d.file}\` — ${d.why}`);
  lines.push('');
  if (complianceNotes.length) {
    lines.push('## Compliance additions');
    for (const note of complianceNotes) lines.push(`- ${note}`);
    lines.push('');
  }
  lines.push('## Sign-off');
  for (const s of SIGN_OFFS) lines.push(`- **${s.who}** — ${s.what}`);
  lines.push('');
  lines.push('## Constraints');
  for (const c of ALWAYS_CONSTRAINTS) lines.push(`- ${c}`);
  lines.push('');
  lines.push('## How to check the work');
  lines.push('- Every deliverable above exists at the stated path and is linked from the repository README.');
  lines.push('- A new engineer can find the policy in under five minutes from a cold start.');
  lines.push('- The vulnerability window in the policy matches what the team actually did for the last two incidents.');

  return {
    brief: lines.join('\n'),
    deliverables: stage.deliverables,
    gates: SIGN_OFFS,
    constraints: ALWAYS_CONSTRAINTS,
  };
}

export const STAGES = Object.keys(STAGE_PLAYBOOK);
