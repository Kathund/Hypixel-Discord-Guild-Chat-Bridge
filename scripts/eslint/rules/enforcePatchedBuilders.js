import { AST_NODE_TYPES, ESLintUtils } from '@typescript-eslint/utils';

const createRule = ESLintUtils.RuleCreator((name) => name);
const replacers = {
  ButtonBuilder: 'PatchedButtonBuilder',
  ChannelSelectMenuBuilder: 'PatchedChannelSelectMenuBuilder',
  ContainerBuilder: 'PatchedContainerBuilder',
  EmbedBuilder: 'PatchedEmbedBuilder',
  LabelBuilder: 'PatchedLabelBuilder',
  ModalBuilder: 'PatchedModalBuilder',
  TextDisplayBuilder: 'PatchedTextDisplayBuilder',
  TextInputBuilder: 'PatchedTextInputBuilder',
  UserSelectMenuBuilder: 'PatchedUserSelectMenuBuilder'
};

export default createRule({
  name: 'eslint-enforce-patched-builders',
  defaultOptions: [{ always: true }],
  meta: {
    docs: { description: 'enforce using helper classes for Discord builders' },
    messages: { usingNormalBuilder: 'Use the configured patcher class instead of this Discord.js builder.' },
    schema: [],
    type: 'problem',
    fixable: 'code'
  },

  create(context) {
    return {
      /**
       * @param {import("@typescript-eslint/utils").TSESTree.NewExpression} node
       */
      NewExpression(node) {
        if (node.callee.type !== AST_NODE_TYPES.Identifier) return;
        const replacement = replacers[node.callee.name];
        if (!replacement) return;
        return context.report({
          node,
          messageId: 'usingNormalBuilder',
          fix: (fixer) => fixer.replaceText(node.callee, replacement)
        });
      }
    };
  }
});
