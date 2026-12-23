import { ESLintUtils } from '@typescript-eslint/utils';
import { dirname, resolve, sep } from 'node:path';

const createRule = ESLintUtils.RuleCreator((name) => name);

export default createRule({
  name: 'eslint-enforce-no-relative-package-imports',
  defaultOptions: [{ always: true }],
  meta: {
    docs: { description: 'Require public package imports for project types and utilities' },
    messages: {
      usingRelativeTypes:
        'Types must be imported from Hypixel-Discord-Guild-Chat-Bridge/Types instead of a relative src/types path.',
      usingRelativeUtils:
        'Utilities must be imported from Hypixel-Discord-Guild-Chat-Bridge/Utils instead of a relative src/utils path.'
    },
    schema: [],
    type: 'problem',
    fixable: 'code'
  },

  create(context) {
    const importTargets = [
      {
        directory: resolve(context.cwd, 'src/types'),
        packagePath: 'Hypixel-Discord-Guild-Chat-Bridge/Types',
        messageId: 'usingRelativeTypes'
      },
      {
        directory: resolve(context.cwd, 'src/utils'),
        packagePath: 'Hypixel-Discord-Guild-Chat-Bridge/Utils',
        messageId: 'usingRelativeUtils'
      }
    ];

    return {
      /**
       * @param {import("@typescript-eslint/utils").TSESTree.ImportDeclaration} node
       */
      ImportDeclaration(node) {
        if (typeof node.source.value !== 'string') return;
        const importPath = node.source.value;
        if (!importPath.startsWith('.')) return;
        const importTarget = resolve(dirname(context.filename), importPath);
        const target = importTargets.find(
          ({ directory }) => importTarget === directory || importTarget.startsWith(`${directory}${sep}`)
        );
        if (!target) return;
        context.report({
          node,
          messageId: target.messageId,
          fix: (fixer) => fixer.replaceText(node.source, `'${target.packagePath}'`)
        });
      }
    };
  }
});
