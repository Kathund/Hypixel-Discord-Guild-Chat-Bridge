/* eslint-disable import/no-anonymous-default-export */
import enforceEmbedHelper from './rules/enforceEmbedHelper.js';
import enforceNoPluginAPIImports from './rules/enforceNoPluginAPIImports.js';
import enforceNoPluginSrcImports from './rules/enforceNoPluginSrcImports.js';

export default {
  rules: {
    'enforce-embed-helper': enforceEmbedHelper,
    'enforce-no-plugin-api-imports': enforceNoPluginAPIImports,
    'enforce-no-plugin-src-imports': enforceNoPluginSrcImports
  }
};
