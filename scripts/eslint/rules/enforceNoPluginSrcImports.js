import { ESLintUtils } from '@typescript-eslint/utils';
import { dirname, relative, resolve, sep } from 'node:path';

const createRule = ESLintUtils.RuleCreator((name) => name);

export default createRule({
  name: 'eslint-enforce-no-plugin-src-imports',
  defaultOptions: [{ always: true }],
  meta: {
    docs: { description: 'Block plugins from importing directly from the source directory' },
    messages: { usingSrc: 'Plugins must import from the plugin API instead of the source directory.' },
    schema: [],
    type: 'problem'
  },

  create(context) {
    const sourceDirectory = resolve(context.cwd, 'src');
    const pluginDirectories = [
      resolve(context.cwd, 'src/plugins/inBuilt'),
      resolve(context.cwd, 'examples/plugins'),
      resolve(context.cwd, 'plugins')
    ];
    const pluginDirectory = pluginDirectories
      .map((directory) => {
        const relativeFilename = relative(directory, context.filename);
        if (relativeFilename === '..' || relativeFilename.startsWith(`..${sep}`)) return undefined;
        const [pluginName] = relativeFilename.split(sep);
        return pluginName ? resolve(directory, pluginName) : undefined;
      })
      .find((directory) => directory !== undefined);

    return {
      /**
       * @param {import("@typescript-eslint/utils").TSESTree.ImportDeclaration} node
       */
      ImportDeclaration(node) {
        if (typeof node.source.value !== 'string') return;

        const importPath = node.source.value;
        const importTarget = importPath.startsWith('.')
          ? resolve(dirname(context.filename), importPath)
          : resolve(context.cwd, importPath);

        if (importTarget === sourceDirectory || importTarget.startsWith(`${sourceDirectory}${sep}`)) {
          if (
            pluginDirectory &&
            (importTarget === pluginDirectory || importTarget.startsWith(`${pluginDirectory}${sep}`))
          ) {
            return;
          }
          return context.report({ node, messageId: 'usingSrc' });
        }
      }
    };
  }
});
