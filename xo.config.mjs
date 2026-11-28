/**
	@type {import('xo').FlatXoConfig}
*/
const config = [
  {
    space: 2,
    prettier: 'compat',
  },
  {
    ignores: ['dist'],
  },
  {
    rules: {
      '@stylistic/object-curly-spacing': ['error', 'always'],
      '@stylistic/arrow-parens': ['error', 'always'],
      '@typescript-eslint/strict-boolean-expressions': 'off'
    },
  },
];

export default config;