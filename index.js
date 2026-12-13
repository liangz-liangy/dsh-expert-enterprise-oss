/**
 * dsh-expert-enterprise-oss — the enterprise open-source governance expert as a
 * callable Harness tool.
 *
 * One tool, `oss_governance_brief`. It takes the stage a company is at and
 * returns a scoped briefing: the deliverables with file paths, the compliance
 * additions for the stated industry, the sign-offs each decision needs, and the
 * constraints the expert will not break. The heavy lifting is deterministic and
 * lives in `brief.js`, which is a pure module and can be reviewed with plain node.
 */
import { defineTool } from '@deepseek-ai/dsh-tools';
import { buildBrief, STAGES } from './brief.js';

export const inject = ['tools'];

export function apply(ctx) {
    ctx.effect(() => ctx.tools.register(defineTool({
        name: 'oss_governance_brief',
        description: 'Scope an enterprise open-source task into deliverables, sign-offs and constraints. ' +
            'Use when a company needs to adopt open source safely, publish a project, or grow an existing one.',
        parameters: {
            stage: {
                type: 'string',
                required: true,
                enum: STAGES,
                description: 'use = adopting open source internally; publish = releasing a project of its own; scale = growing an existing project.',
            },
            industry: {
                type: 'string',
                description: 'Regulated industry or regime, for example finance, healthcare, government, GDPR. Free text; unknown values add nothing.',
            },
            teamSize: {
                type: 'integer',
                description: 'Engineers who will touch the policy. Used only to state an assumption when omitted.',
            },
            goal: {
                type: 'string',
                description: 'The concrete outcome wanted, in the caller’s words. Carried into the brief verbatim.',
            },
        },
        output: {
            schema: {
                type: 'object',
                additionalProperties: false,
                properties: {
                    brief: { type: 'string', required: true },
                    deliverables: {
                        type: 'array',
                        required: true,
                        items: {
                            type: 'object',
                            additionalProperties: false,
                            properties: {
                                file: { type: 'string', required: true },
                                why: { type: 'string', required: true },
                            },
                        },
                    },
                    gates: {
                        type: 'array',
                        required: true,
                        items: {
                            type: 'object',
                            additionalProperties: false,
                            properties: {
                                who: { type: 'string', required: true },
                                what: { type: 'string', required: true },
                            },
                        },
                    },
                    constraints: { type: 'array', required: true, items: { type: 'string' } },
                },
            },
            render: (_args, value) => {
                const lines = [
                    `Open-source briefing: ${value.deliverables.length} deliverables, ${value.gates.length} sign-off owners, ${value.constraints.length} constraints.`,
                    '',
                    value.brief,
                ];
                return [{ type: 'text', text: lines.join('\n') }];
            },
        },
        async execute(args) {
            return buildBrief(args);
        },
    })));
}
