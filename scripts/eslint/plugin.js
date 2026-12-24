/* eslint-disable import/no-anonymous-default-export */
import enforceNoPluginAPIImports from './rules/enforceNoPluginAPIImports.js';
import enforceNoPluginSrcImports from './rules/enforceNoPluginSrcImports.js';
import enforceNoRelativePackageImports from './rules/enforceNoRelativePackageImports.js';
import enforcePatchedBuilders from './rules/enforcePatchedBuilders.js';

export default {
  rules: {
    'enforce-patched-builders': enforcePatchedBuilders,
    'enforce-no-plugin-api-imports': enforceNoPluginAPIImports,
    'enforce-no-plugin-src-imports': enforceNoPluginSrcImports,
    'enforce-no-relative-package-imports': enforceNoRelativePackageImports
  }
};
