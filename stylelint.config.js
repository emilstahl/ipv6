export default {
  extends: ['stylelint-config-standard'],
  rules: {
    // CSS Modules class names are BEM or camelCase.
    'selector-class-pattern': null,
    // Selectors are split and ordered on purpose; reordering would change the cascade.
    'no-descending-specificity': null,
    'no-duplicate-selectors': null,
    // Keep max-width queries, which older browsers understand.
    'media-feature-range-notation': 'prefix',
  },
};
